from typing import Annotated

from pydantic import BaseModel, StringConstraints


class CctvRequest(BaseModel):
    content: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1)]


class CctvResponse(BaseModel):
    ok: bool
