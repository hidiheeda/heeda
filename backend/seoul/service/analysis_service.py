import math

import numpy as np

from ..model.seoul_model import SeoulModel


class AnalysisService:
    def __init__(self):
        pass

    # 25개 구로 '검거율(%) = 절편 + 기울기 × ln(인구 1천 명당 CCTV)' 회귀를 맞추고 기울기를 돌려줍니다.
    # 기울기는 CCTV 밀도가 e배(약 2.7배)가 될 때 검거율이 몇 %p 오르는지로 읽습니다. 실습용 추정치입니다.
    @staticmethod
    def arrest_slope(districts: list[SeoulModel]) -> float:
        densities = [math.log(model.cctv_count / model.population * 1000) for model in districts]
        rates = [model.arrest_count / model.crime_count * 100 for model in districts]
        slope, _ = np.polyfit(densities, rates, 1)
        return float(slope)

    # 현재 검거율(%)입니다.
    @staticmethod
    def arrest_rate(model: SeoulModel) -> float:
        return model.arrest_count / model.crime_count * 100

    # 신규 CCTV를 더했을 때의 예상 검거율(%)입니다. 인구는 그대로이므로 밀도의 로그 차이는 ln((현재+신규) ÷ 현재)입니다.
    @staticmethod
    def expected_arrest_rate(model: SeoulModel, added_count: int, slope: float) -> float:
        return AnalysisService.arrest_rate(model) + slope * math.log((model.cctv_count + added_count) / model.cctv_count)
