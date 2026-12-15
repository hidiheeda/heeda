from datetime import datetime
from typing import Annotated

from pydantic import BaseModel, StringConstraints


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
