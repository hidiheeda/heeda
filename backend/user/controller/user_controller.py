from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Cookie, Response

from ..model.user_model import UserListResponse, UserStatusRequest, UserStatusResponse
from ..service.user_service import UserService

router = APIRouter(prefix="/users")


# 관리자만 쓸 수 있습니다. 확인은 서비스에서 합니다.
@router.get("", response_model=UserListResponse)
def get_users(response: Response, access_token: Annotated[str | None, Cookie()] = None):
    response.headers["Cache-Control"] = "no-store"
    return UserService.get_users(access_token)


@router.post("/{user_id}/status", response_model=UserStatusResponse)
def set_user_status(
    user_id: UUID,
    data: UserStatusRequest,
    access_token: Annotated[str | None, Cookie()] = None,
):
    return UserService.set_status(access_token, str(user_id), data.status)
