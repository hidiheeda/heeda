from pathlib import Path

from dotenv import load_dotenv
from fastapi import APIRouter, FastAPI

from controller.auth_controller import router as auth_router
from controller.epub_studio_controller import router as epub_studio_router

load_dotenv(Path(__file__).with_name(".env"))

# 이펍 서비스의 백엔드입니다. 희다 백엔드(backend/)와 따로 실행하고 따로 배포합니다.
# 화면과 API가 같은 도메인(/api)을 쓰므로 CORS 설정은 두지 않습니다.
app = FastAPI(title="이펍제작")

router = APIRouter()
router.include_router(auth_router)
router.include_router(epub_studio_router)
app.include_router(router)
app.include_router(router, prefix="/api")
