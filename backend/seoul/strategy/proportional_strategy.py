from ..model.seoul_model import SeoulModel
from .allocation_strategy import AllocationStrategy


class ProportionalStrategy(AllocationStrategy):
    # 범죄 건수에 비례해 나눕니다.

    def __init__(self):
        pass

    def allocate(self, districts: list[SeoulModel], total_count: int, min_count: int, max_count: int) -> list[int]:
        weights = [float(model.crime_count) for model in districts]
        return self.by_weights(weights, total_count, min_count, max_count)
