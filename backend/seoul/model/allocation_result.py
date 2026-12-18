from pydantic import BaseModel

from .allocation_request import StrategyName


class DistrictAllocation(BaseModel):
    # 구 하나의 현재 CCTV, 신규 배분, 현재·예상 검거율(%)입니다.
    district: str
    cctv_count: int
    added_count: int
    current_arrest_rate: float
    expected_arrest_rate: float


class AllocationResult(BaseModel):
    # 검거율을 높이도록 나눈 구별 배분 결과입니다. 많이 받은 구부터 정렬합니다.
    year: int
    strategy: StrategyName
    total_count: int
    min_per_district: int
    max_per_district: int
    current_arrest_rate: float
    expected_arrest_rate: float
    districts: list[DistrictAllocation]
