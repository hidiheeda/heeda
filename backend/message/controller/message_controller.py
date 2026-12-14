from datetime import datetime
from typing import Annotated

from fastapi import APIRouter, Cookie, Query
from pydantic import BaseModel, StringConstraints

from message.service.message_service import MessageService

router = APIRouter()


class MessageRequest(BaseModel):
    content: Annotated[
        str, StringConstraints(strip_whitespace=True, min_length=1, max_length=500)
    ]


class MessageSendResponse(BaseModel):
    ok: bool


class MessageItem(BaseModel):
    id: int
    nickname: str
    content: str
    created_at: datetime
    is_mine: bool


class MessageListResponse(BaseModel):
    messages: list[MessageItem]


@router.get("/messages", response_model=MessageListResponse)
def get_messages(
    after_id: Annotated[int, Query(ge=0)] = 0,
    access_token: Annotated[str | None, Cookie()] = None,
):
    return MessageService.get_messages(access_token, after_id)


@router.post("/messages", response_model=MessageSendResponse)
def send_message(
    data: MessageRequest,
    access_token: Annotated[str | None, Cookie()] = None,
):
    return MessageService.send_message(access_token, data.content)
