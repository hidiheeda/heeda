import json
import time
from typing import Any

import httpx
from fastapi import HTTPException

from service.auth_service import AuthService
from model.epub_studio_model import BookRequest

DRAFT_TABLE = "epub_studio_drafts"
COVER_TABLE = "epub_studio_covers"
BOOK_TABLE = "epub_studio_books"
FILE_TABLE = "epub_studio_book_files"

# 크기 제한(바이트)
MAX_DRAFT_BYTES = 20_000_000
MAX_COVER_BYTES = 10_000_000
MAX_FILE_BYTES = 50_000_000
MAX_BOOK_BYTES = 200_000_000

# Supabase는 한 번에 최대 1000행까지 돌려줍니다.
PAGE_SIZE = 1000
# 한 번에 지울 파일 수. 파일 ID가 주소에 들어가므로 너무 길어지지 않게 나눕니다.
DELETE_SIZE = 100

# 표지로 받는 그림 형식과 파일 앞부분
IMAGE_SIGNATURES = {
    "image/jpeg": b"\xff\xd8",
    "image/png": b"\x89PNG",
    "image/gif": b"GIF8",
    "image/webp": b"RIFF",
}

# 로그인한 사용자의 행만 보이도록 DB 정책(RLS)이 걸러 주므로, "내 행 전체"라는 뜻입니다.
MY_ROWS = {"user_id": "not.is.null"}


class EpubStudioService():

    @staticmethod
    def get_draft(access_token: str | None) -> dict[str, Any]:
        row = EpubStudioService._get_row(
            access_token, DRAFT_TABLE, "data,updated_at", "저장된 원고가 없습니다."
        )
        return {"data": json.loads(row["data"]), "updated_at": row["updated_at"]}

    @staticmethod
    def save_draft(access_token: str | None, data: dict[str, Any]) -> dict[str, int]:
        text = json.dumps(data, ensure_ascii=False)
        if len(text.encode("utf-8")) > MAX_DRAFT_BYTES:
            raise HTTPException(status_code=413, detail="원고가 너무 큽니다.")
        return EpubStudioService._save_row(access_token, DRAFT_TABLE, {"data": text})

    # 원고를 지우면 표지도 함께 지웁니다.
    @staticmethod
    def delete_draft(access_token: str | None) -> dict[str, bool]:
        EpubStudioService._request("DELETE", access_token, COVER_TABLE, params=MY_ROWS)
        EpubStudioService._request("DELETE", access_token, DRAFT_TABLE, params=MY_ROWS)
        return {"ok": True}

    @staticmethod
    def get_cover(access_token: str | None) -> dict[str, Any]:
        row = EpubStudioService._get_row(
            access_token, COVER_TABLE, "media_type,data", "표지가 없습니다."
        )
        return {
            "media_type": row["media_type"],
            "data": EpubStudioService._to_bytes(row["data"]),
        }

    @staticmethod
    def save_cover(
        access_token: str | None, content_type: str, data: bytes
    ) -> dict[str, int]:
        media_type = content_type.split(";")[0].strip().lower()
        if media_type not in IMAGE_SIGNATURES:
            raise HTTPException(
                status_code=415,
                detail="표지는 JPG, PNG, GIF, WebP만 넣을 수 있습니다.",
            )
        if len(data) > MAX_COVER_BYTES:
            raise HTTPException(status_code=413, detail="표지 그림이 너무 큽니다.")
        if not data.startswith(IMAGE_SIGNATURES[media_type]):
            raise HTTPException(
                status_code=422,
                detail="그림 파일 내용이 형식과 맞지 않습니다.",
            )
        return EpubStudioService._save_row(
            access_token,
            COVER_TABLE,
            {"media_type": media_type, "data": EpubStudioService._to_hex(data)},
        )

    @staticmethod
    def delete_cover(access_token: str | None) -> dict[str, bool]:
        EpubStudioService._request("DELETE", access_token, COVER_TABLE, params=MY_ROWS)
        return {"ok": True}

    @staticmethod
    def get_book(access_token: str | None) -> dict[str, Any]:
        row = EpubStudioService._get_row(
            access_token,
            BOOK_TABLE,
            "name,opf_path,sel,files,updated_at",
            "열어 둔 EPUB이 없습니다.",
        )
        sizes = EpubStudioService._get_file_sizes(access_token)
        return {
            "name": row["name"],
            "opf_path": row["opf_path"],
            "sel": row["sel"],
            "files": [
                {**file, "size": sizes.get(file["fid"], 0)}
                for file in json.loads(row["files"])
            ],
            "updated_at": row["updated_at"],
        }

    # 바뀐 파일을 먼저 올린 뒤 목록을 저장합니다. 목록에서 빠진 파일은 이때 지웁니다.
    @staticmethod
    def save_book(access_token: str | None, book: BookRequest) -> dict[str, int]:
        paths = [file.path for file in book.files]
        fids = [file.fid for file in book.files]
        if len(set(paths)) != len(paths) or len(set(fids)) != len(fids):
            raise HTTPException(
                status_code=422,
                detail="같은 경로나 같은 파일 ID가 두 번 있습니다.",
            )
        for path in paths:
            EpubStudioService._check_path(path)
        if book.opf_path not in paths:
            raise HTTPException(status_code=422, detail="목록에 content.opf가 없습니다.")

        stored_fids = EpubStudioService._get_file_sizes(access_token).keys()
        missing = [fid for fid in fids if fid not in stored_fids]
        if missing:
            raise HTTPException(
                status_code=409,
                detail={"message": "먼저 올려야 할 파일이 있습니다.", "missing": missing},
            )

        # 중간에 끊겨도 책이 깨지지 않도록 목록을 저장한 다음에 남은 파일을 지웁니다.
        saved = EpubStudioService._save_row(
            access_token,
            BOOK_TABLE,
            {
                "name": book.name,
                "opf_path": book.opf_path,
                "sel": book.sel,
                "files": json.dumps(
                    [file.model_dump() for file in book.files], ensure_ascii=False
                ),
            },
        )
        unused = sorted(stored_fids - set(fids))
        for start in range(0, len(unused), DELETE_SIZE):
            fid_list = ",".join(unused[start:start + DELETE_SIZE])
            EpubStudioService._request(
                "DELETE", access_token, FILE_TABLE, params={"fid": f"in.({fid_list})"}
            )
        return saved

    @staticmethod
    def delete_book(access_token: str | None) -> dict[str, bool]:
        EpubStudioService._request("DELETE", access_token, BOOK_TABLE, params=MY_ROWS)
        EpubStudioService._request("DELETE", access_token, FILE_TABLE, params=MY_ROWS)
        return {"ok": True}

    @staticmethod
    def get_book_file(access_token: str | None, fid: str) -> bytes:
        row = EpubStudioService._get_row(
            access_token, FILE_TABLE, "data", "파일이 없습니다.", {"fid": f"eq.{fid}"}
        )
        return EpubStudioService._to_bytes(row["data"])

    # path와 kind는 책 목록(save_book)에 저장되므로 여기서는 검사에만 씁니다.
    @staticmethod
    def save_book_file(
        access_token: str | None, fid: str, path: str, kind: str, data: bytes
    ) -> dict[str, int]:
        EpubStudioService._check_path(path)
        if len(data) > MAX_FILE_BYTES:
            raise HTTPException(status_code=413, detail="파일이 너무 큽니다.")
        if kind == "text":
            try:
                data.decode("utf-8")
            except UnicodeDecodeError:
                raise HTTPException(
                    status_code=422,
                    detail="텍스트 파일은 UTF-8이어야 합니다.",
                )

        # 같은 파일을 바꿔 올릴 때는 원래 크기를 빼고 계산합니다.
        sizes = EpubStudioService._get_file_sizes(access_token)
        sizes[fid] = len(data)
        if sum(sizes.values()) > MAX_BOOK_BYTES:
            raise HTTPException(status_code=413, detail="책 전체가 너무 큽니다.")

        return EpubStudioService._save_row(
            access_token,
            FILE_TABLE,
            {"fid": fid, "size": len(data), "data": EpubStudioService._to_hex(data)},
            "user_id,fid",
        )

    @staticmethod
    def _check_path(path: str) -> None:
        if "\\" in path or any(part in ("", ".", "..") for part in path.split("/")):
            raise HTTPException(status_code=422, detail="파일 경로가 올바르지 않습니다.")

    # DB의 bytea 컬럼은 JSON에서 "\x"로 시작하는 16진수 문자열로 주고받습니다.
    @staticmethod
    def _to_hex(data: bytes) -> str:
        return "\\x" + data.hex()

    @staticmethod
    def _to_bytes(value: str) -> bytes:
        return bytes.fromhex(value[2:])

    @staticmethod
    def _get_file_sizes(access_token: str | None) -> dict[str, int]:
        sizes: dict[str, int] = {}
        while True:
            rows = EpubStudioService._request(
                "GET",
                access_token,
                FILE_TABLE,
                params={
                    "select": "fid,size",
                    "order": "fid",
                    "limit": str(PAGE_SIZE),
                    "offset": str(len(sizes)),
                },
            ).json()
            sizes.update({row["fid"]: row["size"] for row in rows})
            if len(rows) < PAGE_SIZE:
                return sizes

    @staticmethod
    def _get_row(
        access_token: str | None,
        table: str,
        columns: str,
        missing_detail: str,
        filters: dict[str, str] | None = None,
    ) -> dict[str, Any]:
        rows = EpubStudioService._request(
            "GET",
            access_token,
            table,
            params={"select": columns, "limit": "1", **(filters or {})},
        ).json()
        if not rows:
            raise HTTPException(status_code=404, detail=missing_detail)
        return rows[0]

    # 있으면 고치고 없으면 새로 만듭니다. user_id는 DB가 로그인 토큰에서 채웁니다.
    @staticmethod
    def _save_row(
        access_token: str | None,
        table: str,
        row: dict[str, Any],
        conflict_columns: str = "user_id",
    ) -> dict[str, int]:
        updated_at = int(time.time() * 1000)
        EpubStudioService._request(
            "POST",
            access_token,
            table,
            params={"on_conflict": conflict_columns},
            json={**row, "updated_at": updated_at},
            prefer="resolution=merge-duplicates,return=minimal",
        )
        return {"updated_at": updated_at}

    # 사용자의 토큰으로 요청하므로 토큰 검증은 Supabase가 합니다.
    @staticmethod
    def _request(
        method: str,
        access_token: str | None,
        table: str,
        prefer: str = "return=minimal",
        **options,
    ) -> httpx.Response:
        if not access_token:
            raise HTTPException(status_code=401, detail="로그인이 필요합니다.")

        supabase_url, supabase_key = AuthService.get_supabase_config()
        try:
            response = httpx.request(
                method,
                f"{supabase_url}/rest/v1/{table}",
                headers={
                    "apikey": supabase_key,
                    "Authorization": f"Bearer {access_token}",
                    "Prefer": prefer,
                },
                timeout=60.0,
                **options,
            )
        except httpx.HTTPError:
            raise HTTPException(
                status_code=502,
                detail="Supabase에 연결할 수 없습니다.",
            )

        if response.is_success:
            return response
        if response.status_code == 401:
            raise HTTPException(
                status_code=401,
                detail="로그인이 만료되었습니다. 다시 로그인해 주세요.",
            )
        if response.status_code == 404:
            raise HTTPException(
                status_code=500,
                detail="EPUB 테이블이 없습니다. epub_studio.sql을 실행해 주세요.",
            )
        raise HTTPException(status_code=502, detail="EPUB 저장소 요청에 실패했습니다.")
