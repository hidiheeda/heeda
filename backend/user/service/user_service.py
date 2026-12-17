import httpx
from fastapi import HTTPException

from auth.service.auth_service import AuthService

USER_COLUMNS = "user_id,email,name,status,created_at"

# 로그인할 수 없는 이유입니다. 등록되지 않은 사람은 status가 없습니다(None).
BLOCKED_DETAIL = {
    None: "가입되지 않은 계정입니다.",
    "pending": "관리자 승인을 기다리는 계정입니다.",
    "rejected": "가입이 거절된 계정입니다.",
}


class UserService():

    # 이메일 로그인입니다. 비밀번호가 맞아도 승인된 회원이 아니면 막습니다.
    @staticmethod
    def login(email: str, password: str) -> dict[str, bool | int | str]:
        result = AuthService.login(email, password)
        status = UserService._get_status(result)
        if status != "approved":
            raise HTTPException(status_code=403, detail=BLOCKED_DETAIL[status])
        return result

    # 구글 로그인을 마친 사람을 어디로 보낼지 정합니다.
    # 승인된 회원에게만 access_token을 돌려주고, 나머지는 로그인 화면에 이유를 보여 줍니다.
    @staticmethod
    def finish_google_login(
        code: str | None,
        code_verifier: str | None,
        next_path: str | None,
        is_signup: bool,
    ) -> dict[str, int | str | None]:
        result = AuthService.finish_google_login(code, code_verifier, next_path)
        status = UserService._get_status(result)
        if status == "approved":
            return {
                "next_path": result["next_path"],
                "access_token": result["access_token"],
                "expires_in": result["expires_in"],
            }
        if status is None and is_signup:
            UserService._request(
                "POST", result["access_token"], json={"user_id": result["user_id"]}
            )
            reason = "requested"
        else:
            reason = status or "not_registered"
        return {"next_path": f"/login?result={reason}", "access_token": None, "expires_in": 0}

    # 로그인한 뒤에 승인이 취소된 사람도 로그아웃 상태로 봅니다.
    @staticmethod
    def get_me(access_token: str | None) -> dict[str, bool | str | None]:
        me = AuthService.get_me(access_token)
        if me["logged_in"] and UserService._get_status({**me, "access_token": access_token}) != "approved":
            return {"logged_in": False, "email": None, "is_admin": False}
        return me

    @staticmethod
    def get_users(access_token: str | None) -> dict[str, list[dict]]:
        UserService._require_admin(access_token)
        response = UserService._request(
            "GET", access_token, params={"select": USER_COLUMNS, "order": "created_at.desc"}
        )
        return {"users": response.json()}

    @staticmethod
    def set_status(access_token: str | None, user_id: str, status: str) -> dict[str, bool]:
        UserService._require_admin(access_token)
        response = UserService._request(
            "PATCH",
            access_token,
            params={"user_id": f"eq.{user_id}", "select": "user_id"},
            json={"status": status},
            prefer="return=representation",
        )
        if not response.json():
            raise HTTPException(status_code=404, detail="회원을 찾을 수 없습니다.")
        return {"ok": True}

    @staticmethod
    def _require_admin(access_token: str | None) -> None:
        me = AuthService.get_me(access_token)
        if not me["logged_in"]:
            raise HTTPException(status_code=401, detail="로그인이 필요합니다.")
        if not me["is_admin"]:
            raise HTTPException(status_code=403, detail="관리자만 사용할 수 있습니다.")

    # 관리자는 회원 테이블에 없어도 항상 승인된 상태입니다.
    @staticmethod
    def _get_status(user: dict) -> str | None:
        if user["is_admin"]:
            return "approved"
        response = UserService._request(
            "GET",
            user["access_token"],
            params={"select": "status", "user_id": f"eq.{user['user_id']}"},
        )
        rows = response.json()
        return rows[0]["status"] if rows else None

    # 사용자의 토큰으로 요청하므로, 볼 수 있는 행과 바꿀 수 있는 행은 DB가 한 번 더 막습니다.
    @staticmethod
    def _request(
        method: str, access_token: str, prefer: str = "return=minimal", **options
    ) -> httpx.Response:
        supabase_url, supabase_key = AuthService.get_supabase_config()
        try:
            response = httpx.request(
                method,
                f"{supabase_url}/rest/v1/users",
                headers={
                    "apikey": supabase_key,
                    "Authorization": f"Bearer {access_token}",
                    "Prefer": prefer,
                },
                timeout=10.0,
                **options,
            )
        except httpx.HTTPError:
            raise HTTPException(status_code=502, detail="Supabase에 연결할 수 없습니다.")

        if response.is_success:
            return response
        if response.status_code == 404:
            raise HTTPException(
                status_code=500,
                detail="users 테이블이 없습니다. users.sql을 실행해 주세요.",
            )
        raise HTTPException(status_code=502, detail="회원 정보 요청에 실패했습니다.")
