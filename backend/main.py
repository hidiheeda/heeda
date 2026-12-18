import logging
import os
from pathlib import Path

import resend

from dotenv import load_dotenv

from fastapi import APIRouter, FastAPI
from fastapi.middleware.cors import CORSMiddleware

from auth.controller.auth_controller import login_router, router as auth_router
from launcher.feature.controller.feature_controller import router as feature_router
from mail.controller.mail_controller import router as mail_router
from message.controller.message_controller import router as message_router
# 사주는 최상위 saju/ 폴더로 옮기는 중이라 잠시 막아 둡니다.
# from saju.controller.saju_controller import router as saju_router
from seoul.controller.cctv_controller import router as cctv_router
from seoul.controller.crime_controller import router as crime_router
from seoul.controller.population_controller import router as population_router
from seoul.controller.seoul_controller import router as seoul_router
from titanic.controller.titanic_controller import router as titanic_router
from user.controller.user_controller import router as user_router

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
    # 배포에서는 사이트와 백엔드 주소가 달라서, 로그인 쿠키를 주고받으려면 필요합니다.
    allow_credentials=True,
)
router = APIRouter()


router.include_router(auth_router)
router.include_router(login_router)
router.include_router(mail_router)
router.include_router(cctv_router)
router.include_router(crime_router)
router.include_router(population_router)
router.include_router(seoul_router)
router.include_router(feature_router)
router.include_router(message_router)
# router.include_router(saju_router)
router.include_router(titanic_router)
router.include_router(user_router)
app.include_router(router)
app.include_router(router, prefix="/api")
