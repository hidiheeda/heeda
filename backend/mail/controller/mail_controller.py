from typing import Annotated

from fastapi import APIRouter, Cookie, Query, Request, Response

from mail.model.mail_model import AdminMailRequest, InquiryListResponse, MailRequest, MailResponse
from mail.service.mail_service import MailService

router = APIRouter()


# 홈페이지 메일 봉투로 방문자가 문의를 보냅니다.
@router.post("/mail", response_model=MailResponse)
def send_mail(data: MailRequest, request: Request):
    return MailService.send(data.email, data.subject, data.message, request)


# 관리자 사무소 아래에 보여 줄 문의 목록입니다. 관리자 확인은 서비스에서 합니다.
@router.get("/inquiries", response_model=InquiryListResponse)
def get_inquiries(
    response: Response,
    page: Annotated[int, Query(ge=1)] = 1,
    access_token: Annotated[str | None, Cookie()] = None,
):
    response.headers["Cache-Control"] = "no-store"
    return MailService.get_inquiries(access_token, page)


# 관리자가 메일 관리 페이지의 [메일 쓰기]에서 [보내기]를 누르면 오는 곳입니다.
# main.py에서 /send-email 과 /api/send-email 두 주소로 받습니다. 관리자 확인과 발송은 서비스에서 합니다.
@router.post("/send-email", response_model=MailResponse)
def send_email(data: AdminMailRequest, access_token: Annotated[str | None, Cookie()] = None):
    return MailService.send_as_admin(access_token, data.to_email, data.subject, data.message)
