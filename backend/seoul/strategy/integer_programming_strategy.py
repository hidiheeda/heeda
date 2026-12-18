import numpy as np
from scipy.optimize import Bounds, LinearConstraint, milp

from ..model.seoul_model import SeoulModel
from .allocation_strategy import AllocationStrategy


class IntegerProgrammingStrategy(AllocationStrategy):
    # 정수계획법: 검거 개선 점수의 첫 한 대 효과(범죄 ÷ CCTV)가 큰 구에 줄수록 점수가 높다고 보고,
    # 합계·최소·최대 조건을 지키면서 점수 합이 가장 큰 정수 배분을 찾습니다.

    def __init__(self):
        pass

    def allocate(self, districts: list[SeoulModel], total_count: int, min_count: int, max_count: int) -> list[int]:
        scores = np.array([model.crime_count / max(model.cctv_count, 1) for model in districts])
        count = len(districts)
        solution = milp(
            c=-scores,  # milp는 최소화하므로 부호를 바꿔 최대화합니다.
            integrality=np.ones(count),
            bounds=Bounds(min_count, max_count),
            constraints=LinearConstraint(np.ones((1, count)), total_count, total_count),
        )
        if not solution.success:
            raise RuntimeError(f"정수계획법으로 배분하지 못했습니다: {solution.message}")
        return [int(round(value)) for value in solution.x]
