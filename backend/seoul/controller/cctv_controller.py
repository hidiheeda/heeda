from fastapi import APIRouter

from ..model.district_model import CctvResponse
from ..service.cctv_service import CctvService

router = APIRouter()


@router.get("/cctv", response_model=CctvResponse)
def get_cctv():
    return CctvService.get_cctv()
