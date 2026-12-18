from fastapi import APIRouter

from ..model.allocation_request import AllocationRequest
from ..model.allocation_result import AllocationResult
from ..service.seoul_service import SeoulService

router = APIRouter()


@router.post("/seoul/allocation", response_model=AllocationResult)
def allocate_cctv(data: AllocationRequest):
    return SeoulService.allocate(data)
