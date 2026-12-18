from ..model.seoul_model import SeoulModel
from .allocation_strategy import AllocationStrategy


def _normalize(values: list[float]) -> list[float]:
    # 최솟값을 0, 최댓값을 1로 맞춥니다.
    low, high = min(values), max(values)
    return [0.0 if high == low else (value - low) / (high - low) for value in values]


class WeightedStrategy(AllocationStrategy):
    # 05의 치안 수요 점수: 인구 대비 발생률 40%, CCTV 부족도 30%, 인구수 20%, 검거율 보완 필요도 10%.
    # CCTV 밀도와 검거율은 낮을수록 점수가 높도록 1에서 뺍니다.
    CRIME_RATE_WEIGHT = 0.4
    SHORTAGE_WEIGHT = 0.3
    POPULATION_WEIGHT = 0.2
    ARREST_WEIGHT = 0.1

    def __init__(self):
        pass

    def allocate(self, districts: list[SeoulModel], total_count: int, min_count: int, max_count: int) -> list[int]:
        crime_rates = _normalize([model.crime_count / model.population for model in districts])
        densities = _normalize([model.cctv_count / model.population for model in districts])
        populations = _normalize([float(model.population) for model in districts])
        arrest_rates = _normalize([model.arrest_count / max(model.crime_count, 1) for model in districts])
        weights = [
            self.CRIME_RATE_WEIGHT * crime_rate
            + self.SHORTAGE_WEIGHT * (1 - density)
            + self.POPULATION_WEIGHT * population
            + self.ARREST_WEIGHT * (1 - arrest_rate)
            for crime_rate, density, population, arrest_rate in zip(crime_rates, densities, populations, arrest_rates)
        ]
        return self.by_weights(weights, total_count, min_count, max_count)
