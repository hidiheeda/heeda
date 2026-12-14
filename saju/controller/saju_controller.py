from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter()


class HealthResponse(BaseModel):
    status: str


@router.get("/saju/health", response_model=HealthResponse)
async def saju_health():
    return {"status": "ok"}
