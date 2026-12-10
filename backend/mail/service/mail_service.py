from email.message import EmailMessage
import os
import re
import smtplib

from fastapi import HTTPException

MAIL_ADDRESS = "hidiheeda@gmail.com"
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

        # Google이 앱 비밀번호를 공백으로 나눠 보여 주므로 공백을 제거합니다.
        gmail_app_password = "".join(os.getenv("GMAIL_APP_PASSWORD", "").split())
        if not gmail_app_password:
            raise HTTPException(
                status_code=500,
                detail="메일 발송 설정이 아직 완료되지 않았습니다.",
            )

        mail = EmailMessage()
        mail["From"] = MAIL_ADDRESS
        mail["To"] = MAIL_ADDRESS
        mail["Reply-To"] = email
        mail["Subject"] = f"[홈페이지 문의] {subject}"
        mail.set_content(f"보낸 사람: {email}\n\n{message}")

        try:
            with smtplib.SMTP_SSL("smtp.gmail.com", 465, timeout=10) as smtp:
                smtp.login(MAIL_ADDRESS, gmail_app_password)
                smtp.send_message(mail)
        except (smtplib.SMTPException, OSError) as error:
            print(f"[MAIL] 발송 실패: {type(error).__name__}", flush=True)
            raise HTTPException(
                status_code=502,
                detail="메일을 보내지 못했습니다. 잠시 후 다시 시도해 주세요.",
            )

        return {"ok": True}
