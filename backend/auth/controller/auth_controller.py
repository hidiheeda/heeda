from typing import Annotated
from urllib.parse import quote

from fastapi import APIRouter, Cookie, HTTPException, Query, Response
from fastapi.responses import RedirectResponse

from auth.model.auth_model import LoginRequest, LoginResponse, LogoutResponse, MeResponse
from auth.service.auth_service import AuthService
from user.service.user_service import UserService

router = APIRouter(prefix="/auth")
# 관리자 로그인·로그아웃은 예전 주소(/login, /logout)를 그대로 쓰도록 /auth 없이 따로 둡니다.
login_router = APIRouter()


# 자바스크립트가 읽을 수 없는 쿠키에 담습니다. 배포(HTTPS)에서는 secure를 켭니다.
def set_auth_cookie(response: Response, name: str, value: str, max_age: int) -> None:
    response.set_cookie(
        name,
        value,
        max_age=max_age,
        httponly=True,
        samesite="lax",
        secure=AuthService.is_deployed(),
    )


# 구글 로그인 화면으로 보냅니다. next_path는 로그인한 뒤 돌아올 페이지이고,
# signup이 true면 등록되지 않은 사람의 가입 신청을 받습니다.
@router.get("/google")
def google_login(
    next_path: Annotated[str, Query(max_length=200)] = "/",
    signup: bool = False,
):
    login_url, code_verifier = AuthService.start_google_login()
    response = RedirectResponse(login_url, status_code=303)
    set_auth_cookie(response, "code_verifier", code_verifier, 600)
    set_auth_cookie(response, "next_path", quote(next_path, safe="/"), 600)
    set_auth_cookie(response, "signup", str(signup).lower(), 600)
    return response


# 구글 로그인을 마치면 Supabase가 이 주소로 돌려보냅니다.
@router.get("/callback")
def google_callback(
    code: str | None = None,
    error: str | None = None,
    code_verifier: Annotated[str | None, Cookie()] = None,
    next_path: Annotated[str | None, Cookie()] = None,
    signup: Annotated[str | None, Cookie()] = None,
):
    site_url = AuthService.get_site_url()
    try:
        result = UserService.finish_google_login(
            code, code_verifier, next_path, signup == "true"
        )
    except HTTPException:
        reason = "cancelled" if error == "access_denied" else "failed"
        response = RedirectResponse(f"{site_url}/login?result={reason}", status_code=303)
    else:
        response = RedirectResponse(f"{site_url}{result['next_path']}", status_code=303)
        if result["access_token"]:
            set_auth_cookie(response, "access_token", result["access_token"], result["expires_in"])
        else:
            response.delete_cookie("access_token")
    response.delete_cookie("code_verifier")
    response.delete_cookie("next_path")
    response.delete_cookie("signup")
    return response


@router.get("/me", response_model=MeResponse)
def me(response: Response, access_token: Annotated[str | None, Cookie()] = None):
    response.headers["Cache-Control"] = "no-store"
    return UserService.get_me(access_token)


@login_router.post("/login", response_model=LoginResponse)
def login(data: LoginRequest, response: Response):
    result = UserService.login(data.email, data.password)
    set_auth_cookie(response, "access_token", result["access_token"], result["expires_in"])
    return LoginResponse(ok=result["ok"], email=result["email"], is_admin=result["is_admin"])


@login_router.post("/logout", response_model=LogoutResponse)
def logout(response: Response):
    response.delete_cookie("access_token")
    return {"ok": True}
