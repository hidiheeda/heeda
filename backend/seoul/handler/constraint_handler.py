from fastapi import HTTPException

from ..model.allocation_request import AllocationRequest


class ConstraintHandler:
    # 배분 조건끼리 맞지 않으면 계산하기 전에 400으로 돌려보냅니다.

    def __init__(self):
        pass

    @staticmethod
    def check(request: AllocationRequest, district_count: int) -> None:
        low, high = request.min_per_district, request.max_per_district
        if low > high:
            raise HTTPException(status_code=400, detail="자치구별 최소는 최대보다 클 수 없습니다.")
        if not low * district_count <= request.total_count <= high * district_count:
            raise HTTPException(
                status_code=400,
                detail=(
                    f"{district_count}개 구에 배분하려면 신규 설치 목표를 "
                    f"{low * district_count:,}~{high * district_count:,}대 범위로 설정해 주세요."
                ),
            )
