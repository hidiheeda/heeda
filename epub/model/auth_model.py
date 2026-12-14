from pydantic import BaseModel


class LoginRequest(BaseModel):
    email: str
    password: str


class LoginResponse(BaseModel):
    ok: bool
    email: str


class LogoutResponse(BaseModel):
    ok: bool


class SessionResponse(BaseModel):
    logged_in: bool
