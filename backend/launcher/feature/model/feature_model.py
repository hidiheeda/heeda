from pydantic import BaseModel


class FeatureModel:
    def __init__(self):
        pass


class FeatureUploadResponse(BaseModel):
    file_name: str
    size: int
    # 엑셀을 올렸을 때 함께 만든 CSV 이름. CSV를 올렸으면 없습니다.
    csv_file_name: str | None
