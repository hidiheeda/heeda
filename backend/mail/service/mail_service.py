import os
import re

import httpx
from fastapi import HTTPException

# Resend로 hidiheeda.com 도메인 주소에서 같은 주소로 문의 메일을 보냅니다.
MAIL_ADDRESS = "hi@hidiheeda.com"
RESEND_URL = "https://api.resend.com/emails"
EMAIL_PATTERN = re.compile(
    r"[A-Za-z0-9_%+-]+(?:\.[A-Za-z0-9_%+-]+)*@(?:[A-Za-z0-9-]+\.)+[A-Za-z]{2,}"
)


class MailService():

    @staticmethod
    def send(email: str, subject: str, message: str) -> dict[str, bool]:
        email = email.strip()
        subject = " ".join(subject.split())
        message = message.strip()
        if len(email) > 254 or not EMAIL_PATTERN.fullmatch(email):
            raise HTTPException(status_code=400, detail="이메일 주소를 확인해 주세요.")
        if not subject or not message:
            raise HTTPException(status_code=400, detail="제목과 내용을 입력해 주세요.")
        if len(subject) > 100 or len(message) > 5000:
            raise HTTPException(status_code=400, detail="제목 또는 내용이 너무 깁니다.")

        resend_api_key = os.getenv("RESEND_API_KEY", "").strip()
        if not resend_api_key:
            raise HTTPException(
                status_code=500,
                detail="메일 발송 설정이 아직 완료되지 않았습니다.",
            )

        mail = {
            # 보내는 주소는 인증한 도메인만 쓸 수 있으므로, 받은편지함에 보이는 이름 자리에 문의한 사람의 이메일을 넣습니다.
            "from": f'"{email}" <{MAIL_ADDRESS}>',
            "to": [MAIL_ADDRESS],
            "reply_to": email,
            "subject": f"[희다홈페이지] {subject}",
            "text": f"보낸 사람: {email}\n\n{message}",
        }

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

        return {"ok": True}
