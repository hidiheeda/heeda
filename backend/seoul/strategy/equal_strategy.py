from ..model.seoul_model import SeoulModel
from .allocation_strategy import AllocationStrategy


class EqualStrategy(AllocationStrategy):
    # 모든 구에 똑같이 나눕니다.

    def __init__(self):
        pass

    def allocate(self, districts: list[SeoulModel], total_count: int, min_count: int, max_count: int) -> list[int]:
        return self.by_weights([1.0] * len(districts), total_count, min_count, max_count)
