from datetime import datetime
import os

import httpx
from fastapi import HTTPException


class AuthService():

    @staticmethod
    def login(email: str, password: str) -> dict[str, bool | str]:
        email = email.strip()
        if not email or not password:
            raise HTTPException(
                status_code=400,
                detail="이메일과 비밀번호를 입력해 주세요.",
            )

        #프론트에서 넘어온 이메일과 진입시간을 작성하는 로그
        print(f"[LOGIN] email={email}, entered_at={datetime.now().isoformat(timespec='seconds')}", flush=True)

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

        # Supabase 응답에서 프론트에 필요한 필드(ok, email)만 골라 돌려줍니다.
        if response.status_code == 200:
            payload = response.json()
            if payload.get("access_token"):
                user = payload.get("user") or {}
                return {"ok": True, "email": user.get("email", email)}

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
