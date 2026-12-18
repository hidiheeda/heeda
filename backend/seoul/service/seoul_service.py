from pathlib import Path

import pandas as pd
from fastapi import HTTPException

from ..builder.allocation_builder import AllocationBuilder
from ..handler.constraint_handler import ConstraintHandler
from ..model.allocation_request import AllocationRequest
from ..model.allocation_result import AllocationResult, DistrictAllocation
from ..model.seoul_model import SeoulModel
from ..strategy.allocation_strategy import AllocationStrategy
from ..strategy.equal_strategy import EqualStrategy
from ..strategy.genetic_strategy import GeneticStrategy
from ..strategy.greedy_strategy import GreedyStrategy
from ..strategy.integer_programming_strategy import IntegerProgrammingStrategy
from ..strategy.proportional_strategy import ProportionalStrategy
from ..strategy.weighted_strategy import WeightedStrategy
from .analysis_service import AnalysisService

MERGE_PATH = Path(__file__).resolve().parent.parent / "data" / "derived_data" / "_merge.csv"

STRATEGIES: dict[str, type[AllocationStrategy]] = {
    "equal": EqualStrategy,
    "proportional": ProportionalStrategy,
    "weighted": WeightedStrategy,
    "greedy": GreedyStrategy,
    "integer_programming": IntegerProgrammingStrategy,
    "genetic": GeneticStrategy,
}


class SeoulService:
    def __init__(self):
        pass

    # 컨트롤러가 POST로 받은 값으로, 검거율을 높이도록 신규 CCTV를 구별로 나누고 현재·예상 검거율을 붙입니다.
    @staticmethod
    def allocate(request: AllocationRequest) -> AllocationResult:
        districts = SeoulService.load_districts()
        ConstraintHandler.check(request, len(districts))
        try:
            added = STRATEGIES[request.strategy]().allocate(
                districts, request.total_count, request.min_per_district, request.max_per_district
            )
        except RuntimeError as error:
            raise HTTPException(status_code=500, detail=str(error)) from error

        slope = AnalysisService.arrest_slope(districts)
        rows = sorted(
            (
                DistrictAllocation(
                    district=model.district,
                    cctv_count=model.cctv_count,
                    added_count=count,
                    current_arrest_rate=round(AnalysisService.arrest_rate(model), 2),
                    expected_arrest_rate=round(AnalysisService.expected_arrest_rate(model, count, slope), 2),
                )
                for model, count in zip(districts, added)
            ),
            key=lambda row: row.added_count,
            reverse=True,
        )
        # 서울 전체 검거율은 구별 검거율을 범죄 건수로 가중 평균한 값(전체 검거 ÷ 전체 범죄)입니다.
        crime_total = sum(model.crime_count for model in districts)
        expected_arrests = sum(
            AnalysisService.expected_arrest_rate(model, count, slope) / 100 * model.crime_count
            for model, count in zip(districts, added)
        )
        return AllocationResult(
            year=request.year,
            strategy=request.strategy,
            total_count=sum(added),
            min_per_district=request.min_per_district,
            max_per_district=request.max_per_district,
            current_arrest_rate=round(sum(model.arrest_count for model in districts) / crime_total * 100, 2),
            expected_arrest_rate=round(expected_arrests / crime_total * 100, 2),
            districts=rows,
        )

    # _merge.csv의 25개 구를 빌더로 SeoulModel 프로퍼티 객체로 만듭니다.
    @staticmethod
    def load_districts() -> list[SeoulModel]:
        builder = AllocationBuilder()
        return [
            builder.district(row["구"])
            .cctv_count(int(row["cctv"]))
            .crime_count(int(row["범죄"]))
            .arrest_count(int(row["검거"]))
            .population(int(row["인구"]))
            .latitude(float(row["위도"]))
            .longitude(float(row["경도"]))
            .build()
            for _, row in pd.read_csv(MERGE_PATH).iterrows()
        ]
