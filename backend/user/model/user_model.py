from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel


class UserItem(BaseModel):
    user_id: UUID
    email: str
    name: str
    status: Literal["pending", "approved", "rejected"]
    created_at: datetime


class UserListResponse(BaseModel):
    users: list[UserItem]


class UserStatusRequest(BaseModel):
    status: Literal["approved", "rejected"]


class UserStatusResponse(BaseModel):
    ok: bool
