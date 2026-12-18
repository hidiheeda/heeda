from typing import Annotated

from pydantic import BaseModel, StringConstraints


class PersonaRequest(BaseModel):
    content: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1)]


class PersonaResponse(BaseModel):
    ok: bool
