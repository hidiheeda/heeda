from fastapi import APIRouter

from ..model.cctv_model import CctvRequest, CctvResponse
from ..service.cctv_service import CctvService

router = APIRouter()


@router.post("/cctv", response_model=CctvResponse)
def create_cctv(data: CctvRequest):
    return CctvService.create_cctv(data.content)
