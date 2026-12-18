import heapq

from ..model.seoul_model import SeoulModel
from .allocation_strategy import AllocationStrategy


class GreedyStrategy(AllocationStrategy):
    # 최소 대수를 준 뒤, 한 대씩 검거 개선 점수를 가장 많이 올리는 구에 줍니다.
    # 점수는 대수가 늘수록 오름폭이 줄어들어서, 이 방식이 조건 안에서 점수 합이 가장 큰 배분이 됩니다.

    def __init__(self):
        pass

    def allocate(self, districts: list[SeoulModel], total_count: int, min_count: int, max_count: int) -> list[int]:
        result = [min_count] * len(districts)

        def gain(i: int) -> float:
            model = districts[i]
            return self.arrest_gain(model, result[i] + 1) - self.arrest_gain(model, result[i])

        heap = [(-gain(i), i) for i in range(len(districts)) if result[i] < max_count]
        heapq.heapify(heap)
        for _ in range(total_count - sum(result)):
            _, i = heapq.heappop(heap)
            result[i] += 1
            if result[i] < max_count:
                heapq.heappush(heap, (-gain(i), i))
        return result
