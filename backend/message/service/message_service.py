import base64
import json

import httpx
from fastapi import HTTPException

from auth.service.auth_service import AuthService

MESSAGE_LIMIT = 50


class MessageService():

    # after_id보다 새로운 메시지 중 최근 50개를 오래된 순서로 돌려줍니다.
    @staticmethod
    def get_messages(access_token: str | None, after_id: int) -> dict[str, list[dict]]:
        response = MessageService._request(
            "GET",
            access_token,
            params={
                "select": "id,user_id,nickname,content,created_at",
                "id": f"gt.{after_id}",
                "order": "id.desc",
                "limit": str(MESSAGE_LIMIT),
            },
        )
        my_user_id = MessageService._get_user_id(access_token)
        return {
            "messages": [
                {
                    "id": row["id"],
                    "nickname": row["nickname"],
                    "content": row["content"],
                    "created_at": row["created_at"],
                    "is_mine": row["user_id"] == my_user_id,
                }
                for row in reversed(response.json())
            ]
        }

    # 작성자(user_id, nickname)는 DB가 로그인 토큰에서 채웁니다.
    @staticmethod
    def send_message(access_token: str | None, content: str) -> dict[str, bool]:
        MessageService._request("POST", access_token, json={"content": content})
        return {"ok": True}

    # 사용자의 토큰으로 요청하므로 토큰 검증은 Supabase가 합니다.
    @staticmethod
    def _request(method: str, access_token: str | None, **options) -> httpx.Response:
        if not access_token:
            raise HTTPException(status_code=401, detail="로그인이 필요합니다.")

        supabase_url, supabase_key = AuthService.get_supabase_config()
        try:
            response = httpx.request(
                method,
                f"{supabase_url}/rest/v1/messages",
                headers={
                    "apikey": supabase_key,
                    "Authorization": f"Bearer {access_token}",
                },
                timeout=10.0,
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
                detail="messages 테이블이 없습니다. messages.sql을 실행해 주세요.",
            )
        raise HTTPException(status_code=502, detail="메시지 요청에 실패했습니다.")

    # Supabase가 이미 승인한 토큰에서 사용자 id(sub)만 꺼냅니다.
    @staticmethod
    def _get_user_id(access_token: str) -> str:
        payload = access_token.split(".")[1]
        payload += "=" * (-len(payload) % 4)
        return json.loads(base64.urlsafe_b64decode(payload))["sub"]
