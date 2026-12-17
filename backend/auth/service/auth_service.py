import base64
from datetime import datetime
import hashlib
import os
import re
import secrets
from urllib.parse import urlencode

import httpx
from fastapi import HTTPException

# 이 이메일로 로그인한 사람만 관리자입니다.
ADMIN_EMAIL = "hidiheeda@gmail.com"


class AuthService():

    @staticmethod
    def get_supabase_config() -> tuple[str, str]:
        supabase_url = os.getenv("SUPABASE_URL", "").rstrip("/")
        supabase_key = (
            os.getenv("SUPABASE_KEY")
            or os.getenv("SUPABASE_PUBLISHABLE_KEY")
            or os.getenv("SUPABASE_ANON_KEY")
            or os.getenv("SUPABASE_PUBLISHABLE_KYE")
            or ""
        )
        if not supabase_url or not supabase_key:
            raise HTTPException(
                status_code=500,
                detail="Supabase 환경 변수가 설정되지 않았습니다.",
            )
        return supabase_url, supabase_key

    @staticmethod
    def login(email: str, password: str) -> dict[str, bool | int | str]:
        email = email.strip()
        if not email or not password:
            raise HTTPException(
                status_code=400,
                detail="이메일과 비밀번호를 입력해 주세요.",
            )

        #프론트에서 넘어온 이메일과 진입시간을 작성하는 로그
        print(f"[LOGIN] email={email}, entered_at={datetime.now().isoformat(timespec='seconds')}", flush=True)

        supabase_url, supabase_key = AuthService.get_supabase_config()

        try:
            response = httpx.post(
                f"{supabase_url}/auth/v1/token?grant_type=password",
                headers={
                    "apikey": supabase_key,
                    "Content-Type": "application/json",
                },
                json={"email": email, "password": password},
                timeout=10.0,
            )
        except httpx.HTTPError:
            raise HTTPException(
                status_code=502,
                detail="Supabase 인증 서버에 연결할 수 없습니다.",
            )

        # 토큰은 라우터가 쿠키에 담고, 응답 본문에는 ok와 email만 나갑니다.
        if response.status_code == 200:
            payload = response.json()
            if payload.get("access_token"):
                user = payload.get("user") or {}
                return {
                    "ok": True,
                    "user_id": user.get("id"),
                    "email": user.get("email", email),
                    "is_admin": AuthService._is_admin(user.get("email")),
                    "access_token": payload["access_token"],
                    "expires_in": payload.get("expires_in", 3600),
                }

        error_body = {}
        try:
            error_body = response.json()
        except ValueError:
            pass

        error_code = error_body.get("error_code", "")
        if error_code == "email_not_confirmed":
            detail = "이메일 인증이 완료되지 않았습니다."
        elif response.status_code in (400, 401, 403, 422):
            detail = "이메일 또는 비밀번호가 올바르지 않습니다."
        else:
            detail = "로그인 승인에 실패했습니다."

        raise HTTPException(status_code=401, detail=detail)

    @staticmethod
    def is_deployed() -> bool:
        return bool(os.getenv("VERCEL_URL", "").strip())

    @staticmethod
    def get_site_url() -> str:
        return "https://www.hidiheeda.com" if AuthService.is_deployed() else "http://127.0.0.1:5173"

    # 구글 로그인 주소와, 로그인을 시작한 브라우저인지 확인할 값(code_verifier)을 만듭니다.
    @staticmethod
    def start_google_login() -> tuple[str, str]:
        supabase_url, _ = AuthService.get_supabase_config()
        code_verifier = secrets.token_urlsafe(48)
        digest = hashlib.sha256(code_verifier.encode()).digest()
        # Supabase의 Redirect URLs에 등록한 주소와 똑같아야 합니다.
        callback_url = (
            "https://api.hidiheeda.com/auth/callback"
            if AuthService.is_deployed()
            else "http://127.0.0.1:5173/api/auth/callback"
        )
        query = urlencode({
            "provider": "google",
            "redirect_to": callback_url,
            "code_challenge": base64.urlsafe_b64encode(digest).rstrip(b"=").decode(),
            "code_challenge_method": "s256",
            "prompt": "select_account",
        })
        return f"{supabase_url}/auth/v1/authorize?{query}", code_verifier

    # 구글에서 돌아온 code를 로그인 토큰으로 바꿉니다.
    # 관리자는 관리자 페이지로, 일반 사용자는 로그인 전에 보던 페이지로 보냅니다.
    @staticmethod
    def finish_google_login(
        code: str | None, code_verifier: str | None, next_path: str | None
    ) -> dict[str, bool | int | str]:
        if not code or not code_verifier:
            raise HTTPException(status_code=400, detail="구글 로그인 정보가 없습니다.")

        supabase_url, supabase_key = AuthService.get_supabase_config()
        try:
            response = httpx.post(
                f"{supabase_url}/auth/v1/token?grant_type=pkce",
                headers={"apikey": supabase_key},
                json={"auth_code": code, "code_verifier": code_verifier},
                timeout=10.0,
            )
        except httpx.HTTPError:
            raise HTTPException(status_code=502, detail="Supabase 인증 서버에 연결할 수 없습니다.")
        if response.status_code != 200:
            raise HTTPException(status_code=401, detail="구글 로그인 승인에 실패했습니다.")

        payload = response.json()
        user = payload.get("user") or {}
        is_admin = AuthService._is_admin(user.get("email"))
        return {
            "user_id": user.get("id"),
            "is_admin": is_admin,
            "next_path": "/admin" if is_admin else AuthService._safe_path(next_path),
            "access_token": payload["access_token"],
            "expires_in": payload.get("expires_in", 3600),
        }

    # 쿠키의 토큰이 아직 유효한지 Supabase에 확인합니다.
    @staticmethod
    def get_me(access_token: str | None) -> dict[str, bool | str | None]:
        logged_out = {"logged_in": False, "email": None, "is_admin": False}
        if not access_token:
            return logged_out

        supabase_url, supabase_key = AuthService.get_supabase_config()
        try:
            response = httpx.get(
                f"{supabase_url}/auth/v1/user",
                headers={"apikey": supabase_key, "Authorization": f"Bearer {access_token}"},
                timeout=10.0,
            )
        except httpx.HTTPError:
            raise HTTPException(status_code=502, detail="Supabase 인증 서버에 연결할 수 없습니다.")
        if response.status_code in (401, 403):
            return logged_out
        if response.status_code != 200:
            raise HTTPException(status_code=502, detail="로그인 상태를 확인하지 못했습니다.")
        user = response.json()
        return {
            "logged_in": True,
            "user_id": user.get("id"),
            "email": user.get("email"),
            "is_admin": AuthService._is_admin(user.get("email")),
        }

    # 로그인 방법과 상관없이 이메일로만 관리자를 구분합니다.
    @staticmethod
    def _is_admin(email: str | None) -> bool:
        return (email or "").strip().lower() == ADMIN_EMAIL

    # 사이트 안의 주소만 허용합니다. 로그인 뒤 다른 사이트로 보내는 것을 막습니다.
    @staticmethod
    def _safe_path(path: str | None) -> str:
        if path and re.fullmatch(r"/(?:[\w-]+(?:/[\w-]+)*)?", path, re.ASCII):
            return path
        return "/"
