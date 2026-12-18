from pydantic import BaseModel


class MailModel:
    def __init__(self):
        pass


# 홈페이지 메일 봉투로 방문자가 보내는 문의입니다.
class MailRequest(BaseModel):
    email: str
    subject: str
    message: str


class MailResponse(BaseModel):
    ok: bool


# 관리자 메일 목록의 문의 한 통입니다.
class InquiryItem(BaseModel):
    id: int
    email: str
    subject: str
    message: str
    created_at: str


# 문의 목록 한 페이지와 전체 개수입니다.
class InquiryListResponse(BaseModel):
    inquiries: list[InquiryItem]
    total: int
    page: int
    page_size: int


# 관리자가 메일 관리 페이지의 [메일 쓰기]로 보내는 메일입니다.
class AdminMailRequest(BaseModel):
    to_email: str
    subject: str
    message: str
