import math

from ..model.seoul_model import SeoulModel


class AllocationStrategy:
    # 모든 배분 전략의 공통 틀입니다. allocate는 구마다 새로 설치할 CCTV 대수를 돌려줍니다.
    # 목표는 검거율 극대화입니다. 범죄 건수는 그대로 두고 검거를 늘리는 것이므로, 검거 건수를 늘리는 배분이
    # 곧 검거율을 높이는 배분입니다.

    def __init__(self):
        pass

    def allocate(self, districts: list[SeoulModel], total_count: int, min_count: int, max_count: int) -> list[int]:
        raise NotImplementedError

    @staticmethod
    def arrest_gain(model: SeoulModel, added_count: int) -> float:
        # 검거 개선 점수: 범죄 건수 × ln((현재 CCTV + 신규) ÷ 현재 CCTV).
        # 검거율이 ln(CCTV 밀도)에 비례해 오른다는 로그 회귀(AnalysisService)를 따르면, 구의 늘어난 검거 건수는
        # '기울기 × 이 점수'입니다. 기울기는 모든 구에 같으므로 이 점수 합이 가장 큰 배분이 서울 검거율을 가장 높입니다.
        if model.cctv_count == 0:
            return 0.0
        return model.crime_count * math.log((model.cctv_count + added_count) / model.cctv_count)

    @staticmethod
    def by_weights(weights: list[float], total_count: int, min_count: int, max_count: int) -> list[int]:
        # 모든 구에 최소 대수를 주고, 남은 대수를 가중치 비율로 나눕니다. 최대 대수를 넘는 구는 거기서 멈추고
        # 남은 몫을 다른 구에 다시 나눕니다. 소수점은 버린 뒤 버린 몫이 큰 구부터 한 대씩 더 줍니다.
        count = len(weights)
        targets = [float(min_count)] * count
        active = set(range(count))
        remain = float(total_count - min_count * count)
        while remain > 1e-9 and active:
            weight_sum = sum(weights[i] for i in active)
            shares = {i: (weights[i] / weight_sum if weight_sum > 0 else 1 / len(active)) for i in active}
            capped = [i for i in active if targets[i] + remain * shares[i] >= max_count]
            if not capped:
                for i in active:
                    targets[i] += remain * shares[i]
                break
            for i in capped:
                remain -= max_count - targets[i]
                targets[i] = float(max_count)
                active.remove(i)

        result = [int(target) for target in targets]
        left = total_count - sum(result)
        for i in sorted(range(count), key=lambda i: targets[i] - result[i], reverse=True):
            if left == 0:
                break
            if result[i] < max_count:
                result[i] += 1
                left -= 1
        return result
