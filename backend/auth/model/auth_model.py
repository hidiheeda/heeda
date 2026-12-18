from pydantic import BaseModel


# 지금 로그인한 사용자입니다. 로그인하지 않았으면 email이 없습니다.
class MeResponse(BaseModel):
    logged_in: bool
    email: str | None
    is_admin: bool


# 관리자 로그인 요청과 응답입니다.
class LoginRequest(BaseModel):
    email: str
    password: str


class LoginResponse(BaseModel):
    ok: bool
    email: str
    is_admin: bool


class LogoutResponse(BaseModel):
    ok: bool
