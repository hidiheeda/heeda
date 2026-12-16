from typing import Annotated

from fastapi import APIRouter, Depends, Query, Request

from ..model.feature_model import FeaturePreviewResponse, FeatureUploadResponse
from ..service.feature_service import FeatureService

router = APIRouter(prefix="/feature")


# CSV와 엑셀은 JSON이 아니라 요청 본문에 파일 그대로 들어옵니다.
async def read_file(request: Request) -> bytes:
    return await FeatureService.read_limited(request.stream())


@router.get("")
def feature():
    return {"message": "Feature engineering is working"}


@router.post("/preview", response_model=FeaturePreviewResponse)
def preview_feature_file(
    file_name: Annotated[str, Query(min_length=1, max_length=150)],
    data: Annotated[bytes, Depends(read_file)],
):
    return FeatureService.preview_file(file_name, data)


@router.post("/upload", response_model=FeatureUploadResponse)
def upload_feature_file(
    file_name: Annotated[str, Query(min_length=1, max_length=150)],
    data: Annotated[bytes, Depends(read_file)],
):
    return FeatureService.save_file(file_name, data)
