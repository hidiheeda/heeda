from pydantic import BaseModel


class FeatureModel:
    def __init__(self):
        pass


# 저장하기 전에 보여 줄 파일 내용입니다. 첫 줄은 열 이름(columns)이고 row_count에서 빠집니다.
class FeaturePreviewResponse(BaseModel):
    row_count: int
    column_count: int
    columns: list[str]
    preview_rows: list[list[str]]


class FeatureUploadResponse(BaseModel):
    file_name: str
    size: int
    # 엑셀을 올렸을 때 함께 만든 CSV 이름. CSV를 올렸으면 없습니다.
    csv_file_name: str | None
