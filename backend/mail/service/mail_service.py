import hashlib
import hmac
import os
import re

import httpx
from fastapi import HTTPException, Request

from auth.service.auth_service import AuthService
from user.service.user_service import UserService

# Resend로 hidiheeda.com 도메인 주소에서 같은 주소로 문의 메일을 보냅니다.
MAIL_ADDRESS = "hi@hidiheeda.com"
RESEND_URL = "https://api.resend.com/emails"
INQUIRY_PAGE_SIZE = 20
EMAIL_PATTERN = re.compile(
    r"[A-Za-z0-9_%+-]+(?:\.[A-Za-z0-9_%+-]+)*@(?:[A-Za-z0-9-]+\.)+[A-Za-z]{2,}"
)


class MailService():

    @staticmethod
    def send(email: str, subject: str, message: str, request: Request) -> dict[str, bool]:
        email, subject, message = MailService._clean(email, subject, message)
        MailService._check_limit(request)
        MailService._send_resend({
            # 보내는 주소는 인증한 도메인만 쓸 수 있으므로, 받은편지함에 보이는 이름 자리에 문의한 사람의 이메일을 넣습니다.
            "from": f'"{email}" <{MAIL_ADDRESS}>',
            "to": [MAIL_ADDRESS],
            "reply_to": email,
            "subject": f"[희다홈페이지] {subject}",
            "text": f"보낸 사람: {email}\n\n{message}",
        })
        MailService._save_inquiry(email, subject, message)
        return {"ok": True}

    # 관리자가 메일 관리 페이지의 [메일 쓰기]로 hi@hidiheeda.com에서 메일을 보냅니다.
    @staticmethod
    def send_as_admin(access_token: str | None, to_email: str, subject: str, message: str) -> dict[str, bool]:
        UserService._require_admin(access_token)
        to_email, subject, message = MailService._clean(to_email, subject, message)
        MailService._send_resend({
            "from": f"희다 <{MAIL_ADDRESS}>",
            "to": [to_email],
            "reply_to": MAIL_ADDRESS,
            "subject": subject,
            "text": message,
        })
        return {"ok": True}

    # 이메일 형식과 제목·내용 길이를 확인하고 앞뒤 공백을 정리합니다.
    @staticmethod
    def _clean(email: str, subject: str, message: str) -> tuple[str, str, str]:
        email = email.strip()
        subject = " ".join(subject.split())
        message = message.strip()
        if len(email) > 254 or not EMAIL_PATTERN.fullmatch(email):
            raise HTTPException(status_code=400, detail="이메일 주소를 확인해 주세요.")
        if not subject or not message:
            raise HTTPException(status_code=400, detail="제목과 내용을 입력해 주세요.")
        if len(subject) > 100 or len(message) > 5000:
            raise HTTPException(status_code=400, detail="제목 또는 내용이 너무 깁니다.")
        return email, subject, message

    @staticmethod
    def _send_resend(mail: dict) -> None:
        resend_api_key = os.getenv("RESEND_API_KEY", "").strip()
        if not resend_api_key:
            raise HTTPException(
                status_code=500,
                detail="메일 발송 설정이 아직 완료되지 않았습니다.",
            )
        try:
            response = httpx.post(
                RESEND_URL,
                headers={"Authorization": f"Bearer {resend_api_key}"},
                json=mail,
                timeout=10,
            )
        except httpx.HTTPError as error:
            print(f"[MAIL] 발송 실패: {type(error).__name__}", flush=True)
            raise HTTPException(
                status_code=502,
                detail="메일을 보내지 못했습니다. 잠시 후 다시 시도해 주세요.",
            )
        if response.status_code >= 400:
            print(f"[MAIL] 발송 실패: Resend {response.status_code} {response.text[:200]}", flush=True)
            raise HTTPException(
                status_code=502,
                detail="메일을 보내지 못했습니다. 잠시 후 다시 시도해 주세요.",
            )

    # 같은 IP에서 10분에 3통, 하루 10통까지만 보내게 합니다. 횟수는 Supabase mail_logs에 셉니다.
    @staticmethod
    def _check_limit(request: Request) -> None:
        supabase_url, supabase_key = AuthService.get_supabase_config()
        try:
            response = httpx.post(
                f"{supabase_url}/rest/v1/rpc/check_mail_limit",
                headers={"apikey": supabase_key, "Authorization": f"Bearer {supabase_key}"},
                json={"p_ip_hash": MailService._ip_hash(request, supabase_key)},
                timeout=10,
            )
        except httpx.HTTPError:
            raise HTTPException(status_code=502, detail="Supabase에 연결할 수 없습니다.")
        if response.status_code == 404:
            raise HTTPException(
                status_code=500,
                detail="메일 발송 기록 설정이 없습니다. mail_logs.sql을 실행해 주세요.",
            )
        if not response.is_success:
            raise HTTPException(status_code=502, detail="메일 발송 횟수를 확인하지 못했습니다.")
        if response.json() is not True:
            raise HTTPException(
                status_code=429,
                detail="메일은 10분에 3통, 하루 10통까지 보낼 수 있어요. 잠시 후 다시 보내 주세요.",
            )

    # IP는 그대로 저장하지 않고 키를 섞은 해시로 바꿉니다.
    # Vercel과 Next.js 프록시가 실제 접속 IP를 x-real-ip, x-forwarded-for에 넣어 줍니다.
    @staticmethod
    def _ip_hash(request: Request, secret: str) -> str:
        forwarded = request.headers.get("x-forwarded-for", "").split(",")[0].strip()
        ip = request.headers.get("x-real-ip") or forwarded or (request.client.host if request.client else "unknown")
        return hmac.new(secret.encode(), ip.encode(), hashlib.sha256).hexdigest()

    # 보낸 문의를 Supabase inquiries에 남깁니다. 메일은 이미 갔으므로 저장에 실패해도 기록만 합니다.
    @staticmethod
    def _save_inquiry(email: str, subject: str, message: str) -> None:
        supabase_url, supabase_key = AuthService.get_supabase_config()
        try:
            response = httpx.post(
                f"{supabase_url}/rest/v1/rpc/save_inquiry",
                headers={"apikey": supabase_key, "Authorization": f"Bearer {supabase_key}"},
                json={"p_email": email, "p_subject": subject, "p_message": message},
                timeout=10,
            )
        except httpx.HTTPError as error:
            print(f"[MAIL] 문의 저장 실패: {type(error).__name__}", flush=True)
            return
        if not response.is_success:
            print(f"[MAIL] 문의 저장 실패: {response.status_code}", flush=True)

    # 문의를 최신순으로 한 페이지(20개)씩 돌려주고, 전체 개수도 함께 돌려줍니다.
    # 관리자 토큰으로 읽으므로 DB도 한 번 더 막습니다.
    @staticmethod
    def get_inquiries(access_token: str | None, page: int) -> dict:
        UserService._require_admin(access_token)
        supabase_url, supabase_key = AuthService.get_supabase_config()
        try:
            response = httpx.get(
                f"{supabase_url}/rest/v1/inquiries",
                headers={
                    "apikey": supabase_key,
                    "Authorization": f"Bearer {access_token}",
                    "Prefer": "count=exact",
                },
                params={
                    "select": "id,email,subject,message,created_at",
                    "order": "created_at.desc",
                    "limit": INQUIRY_PAGE_SIZE,
                    "offset": (page - 1) * INQUIRY_PAGE_SIZE,
                },
                timeout=10,
            )
        except httpx.HTTPError:
            raise HTTPException(status_code=502, detail="Supabase에 연결할 수 없습니다.")
        if response.status_code == 404:
            raise HTTPException(
                status_code=500,
                detail="inquiries 테이블이 없습니다. inquiries.sql을 실행해 주세요.",
            )
        if response.status_code == 416:
            # 마지막 페이지를 넘어서면 빈 목록입니다.
            return {"inquiries": [], "total": 0, "page": page, "page_size": INQUIRY_PAGE_SIZE}
        if not response.is_success:
            raise HTTPException(status_code=502, detail="문의 목록을 불러오지 못했습니다.")
        # Content-Range 예: "0-19/57" → 전체 57개
        total = int(response.headers.get("content-range", "*/0").split("/")[-1] or 0)
        return {"inquiries": response.json(), "total": total, "page": page, "page_size": INQUIRY_PAGE_SIZE}
