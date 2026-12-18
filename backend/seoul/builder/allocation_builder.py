from ..model.seoul_model import SeoulModel


class AllocationBuilder:
    # SeoulModel을 단계별로 채워 만드는 빌더입니다.
    # 사용 예: AllocationBuilder().district("강남구").cctv_count(7364).build()

    def __init__(self):
        self._model = SeoulModel()

    def district(self, district: str) -> "AllocationBuilder":
        self._model.district = district
        return self

    def cctv_count(self, cctv_count: int) -> "AllocationBuilder":
        self._model.cctv_count = cctv_count
        return self

    def crime_count(self, crime_count: int) -> "AllocationBuilder":
        self._model.crime_count = crime_count
        return self

    def arrest_count(self, arrest_count: int) -> "AllocationBuilder":
        self._model.arrest_count = arrest_count
        return self

    def population(self, population: int) -> "AllocationBuilder":
        self._model.population = population
        return self

    def latitude(self, latitude: float) -> "AllocationBuilder":
        self._model.latitude = latitude
        return self

    def longitude(self, longitude: float) -> "AllocationBuilder":
        self._model.longitude = longitude
        return self

    def build(self) -> SeoulModel:
        # 자치구 이름이 없으면 어느 구의 데이터인지 알 수 없으므로 만들지 않습니다.
        if not self._model.district:
            raise ValueError("district는 반드시 지정해야 합니다.")
        model = self._model
        self._model = SeoulModel()
        return model
