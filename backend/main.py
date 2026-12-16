import logging
import os
from pathlib import Path

from dotenv import load_dotenv
from fastapi import APIRouter, FastAPI, Response
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from auth.service.auth_service import AuthService
from cctv.controller.cctv_controller import router as cctv_router
from chat.service.chat_service import ChatService
from launcher.feature.controller.feature_controller import router as feature_router
from mail.service.mail_service import MailService
from message.controller.message_controller import router as message_router
# 사주는 최상위 saju/ 폴더로 옮기는 중이라 잠시 막아 둡니다.
# from saju.controller.saju_controller import router as saju_router
from titanic.controller.titanic_controller import router as titanic_router

# 타이타닉 로그(INFO)를 서버 터미널에 출력합니다.
logging.basicConfig()
logging.getLogger("titanic").setLevel(logging.INFO)

load_dotenv(Path(__file__).with_name(".env"))
# .env는 Git에 포함되므로 메일 비밀번호는 Git에서 제외된 .env.local에 둡니다.
load_dotenv(Path(__file__).with_name(".env.local"))

allow_origins = ["http://127.0.0.1:5173", "http://localhost:5173"]
extra_origins = [
    origin.strip()
    for origin in os.getenv("CORS_ALLOW_ORIGINS", "").split(",")
    if origin.strip()
]
vercel_url = os.getenv("VERCEL_URL", "").strip()
if vercel_url:
    extra_origins.append(f"https://{vercel_url}")

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=[*allow_origins, *extra_origins],
    allow_methods=["POST"],
    allow_headers=["Content-Type"],
)
router = APIRouter()


class Question(BaseModel):
    question: str


class ChatResponse(BaseModel):
    answer: str


class LoginRequest(BaseModel):
    email: str
    password: str


class LoginResponse(BaseModel):
    ok: bool
    email: str


class LogoutResponse(BaseModel):
    ok: bool


class MailRequest(BaseModel):
    email: str
    subject: str
    message: str


class MailResponse(BaseModel):
    ok: bool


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
        secure=bool(vercel_url),
    )
    return LoginResponse(ok=result["ok"], email=result["email"])


@router.post("/logout", response_model=LogoutResponse)
def logout(response: Response):
    response.delete_cookie("access_token")
    return {"ok": True}


@router.post("/mail", response_model=MailResponse)
def send_mail(data: MailRequest):
    return MailService.send(data.email, data.subject, data.message)


@router.post("/chat", response_model=ChatResponse)
def chat(data: Question):
    return ChatService.answer(data.question)


router.include_router(cctv_router)
router.include_router(feature_router)
router.include_router(message_router)
# router.include_router(saju_router)
router.include_router(titanic_router)
app.include_router(router)
app.include_router(router, prefix="/api")
