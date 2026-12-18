from typing import Literal

from pydantic import BaseModel, Field

StrategyName = Literal["equal", "proportional", "weighted", "greedy", "integer_programming", "genetic"]


class AllocationRequest(BaseModel):
    # 지도 화면의 시뮬레이션 설정에서 전송한 값입니다. 범위는 화면의 입력 범위와 같습니다.
    year: int = Field(ge=1, le=9999)
    total_count: int = Field(ge=1, le=5_000)
    min_per_district: int = Field(ge=1, le=200)
    max_per_district: int = Field(ge=1, le=200)
    strategy: StrategyName
