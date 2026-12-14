from typing import Annotated

from fastapi import APIRouter, Cookie, Depends, Header, Query, Request, Response

from model.epub_studio_model import (
    BookRequest,
    BookResponse,
    DeleteResponse,
    DraftRequest,
    DraftResponse,
    FileId,
    FileKind,
    FilePath,
    HealthResponse,
    SaveResponse,
)
from service.epub_studio_service import EpubStudioService

router = APIRouter(prefix="/epub-studio")


# 표지와 책 파일은 JSON이 아니라 요청 본문에 파일 그대로 들어옵니다.
async def read_body(request: Request) -> bytes:
    return await request.body()


AccessToken = Annotated[str | None, Cookie()]
FileBody = Annotated[bytes, Depends(read_body)]


@router.get("/health", response_model=HealthResponse)
async def epub_studio_health():
    return {"status": "ok"}


@router.get("/draft", response_model=DraftResponse)
def get_draft(access_token: AccessToken = None):
    return EpubStudioService.get_draft(access_token)


@router.put("/draft", response_model=SaveResponse)
def save_draft(data: DraftRequest, access_token: AccessToken = None):
    return EpubStudioService.save_draft(access_token, data.data)


@router.delete("/draft", response_model=DeleteResponse)
def delete_draft(access_token: AccessToken = None):
    return EpubStudioService.delete_draft(access_token)


@router.get("/draft/cover", response_class=Response)
def get_cover(access_token: AccessToken = None):
    cover = EpubStudioService.get_cover(access_token)
    return Response(
        content=cover["data"],
        media_type=cover["media_type"],
        headers={"Cache-Control": "no-store"},
    )


@router.put("/draft/cover", response_model=SaveResponse)
def save_cover(
    data: FileBody,
    content_type: Annotated[str, Header()] = "",
    access_token: AccessToken = None,
):
    return EpubStudioService.save_cover(access_token, content_type, data)


@router.delete("/draft/cover", response_model=DeleteResponse)
def delete_cover(access_token: AccessToken = None):
    return EpubStudioService.delete_cover(access_token)


@router.get("/book", response_model=BookResponse)
def get_book(access_token: AccessToken = None):
    return EpubStudioService.get_book(access_token)


@router.put("/book", response_model=SaveResponse)
def save_book(data: BookRequest, access_token: AccessToken = None):
    return EpubStudioService.save_book(access_token, data)


@router.delete("/book", response_model=DeleteResponse)
def delete_book(access_token: AccessToken = None):
    return EpubStudioService.delete_book(access_token)


@router.get("/book/files/{fid}", response_class=Response)
def get_book_file(fid: FileId, access_token: AccessToken = None):
    return Response(
        content=EpubStudioService.get_book_file(access_token, fid),
        media_type="application/octet-stream",
        headers={"Cache-Control": "no-store"},
    )


@router.put("/book/files/{fid}", response_model=SaveResponse)
def save_book_file(
    fid: FileId,
    path: Annotated[FilePath, Query()],
    kind: Annotated[FileKind, Query()],
    data: FileBody,
    access_token: AccessToken = None,
):
    return EpubStudioService.save_book_file(access_token, fid, path, kind, data)
