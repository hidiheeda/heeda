from fastapi import HTTPException


class PersonaService():

    # 구현 전에는 성공으로 처리되지 않도록 501을 돌려줍니다.
    @staticmethod
    def create_persona(content: str) -> dict[str, bool]:
        raise HTTPException(status_code=501, detail="아직 구현되지 않은 기능입니다.")
