from typing import Annotated

from fastapi import APIRouter, Cookie, Query

from ..model.message_model import (
    MessageListResponse,
    MessageRequest,
    MessageSendResponse,
)
from ..service.message_service import MessageService

router = APIRouter()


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
