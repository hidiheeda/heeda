import os
from typing import Annotated

from fastapi import APIRouter, Cookie, Response

from model.auth_model import (
    LoginRequest,
    LoginResponse,
    LogoutResponse,
    SessionResponse,
)
from service.auth_service import AuthService

router = APIRouter()


@router.post("/login", response_model=LoginResponse)
def login(data: LoginRequest, response: Response):
    result = AuthService.login(data.email, data.password)
    # 자바스크립트가 읽을 수 없는 쿠키에 담습니다. 배포(HTTPS)에서는 secure를 켭니다.
    response.set_cookie(
        "access_token",
        result["access_token"],
        max_age=result["expires_in"],
        httponly=True,
        samesite="lax",
        secure=bool(os.getenv("VERCEL_URL")),
    )
    return LoginResponse(ok=result["ok"], email=result["email"])


@router.post("/logout", response_model=LogoutResponse)
def logout(response: Response):
    response.delete_cookie("access_token")
    return {"ok": True}


# 쿠키는 토큰과 함께 만료되므로, 쿠키가 있으면 로그인한 것으로 화면에 표시합니다.
# 실제 권한은 원고를 읽고 쓸 때마다 Supabase가 토큰으로 확인합니다.
@router.get("/session", response_model=SessionResponse)
def get_session(access_token: Annotated[str | None, Cookie()] = None):
    return {"logged_in": bool(access_token)}
