from typing import Annotated, Any, Literal

from pydantic import BaseModel, Field, StringConstraints

FileId = Annotated[str, StringConstraints(pattern=r"^[a-z0-9]{4,32}$")]
FilePath = Annotated[str, StringConstraints(min_length=1, max_length=1000)]
FileKind = Literal["text", "bin"]


class HealthResponse(BaseModel):
    status: str


class DeleteResponse(BaseModel):
    ok: bool


# updated_at은 브라우저의 Date.now()와 바로 비교할 수 있는 밀리초 숫자입니다.
class SaveResponse(BaseModel):
    updated_at: int


# data에는 편집기 상태(html, css, title, author, toc, meta)를 그대로 보관합니다.
class DraftRequest(BaseModel):
    data: dict[str, Any]


class DraftResponse(BaseModel):
    data: dict[str, Any]
    updated_at: int


class BookFileRequest(BaseModel):
    path: FilePath
    fid: FileId
    kind: FileKind


class BookFileResponse(BaseModel):
    path: str
    fid: str
    kind: FileKind
    size: int


class BookRequest(BaseModel):
    name: str = Field(min_length=1, max_length=300)
    opf_path: FilePath
    sel: str = Field(default="", max_length=1000)
    files: list[BookFileRequest] = Field(max_length=20_000)


class BookResponse(BaseModel):
    name: str
    opf_path: str
    sel: str
    files: list[BookFileResponse]
    updated_at: int
