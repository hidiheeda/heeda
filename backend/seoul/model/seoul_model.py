class SeoulModel:
    # data/derived_data/_merge.csv 한 행(자치구 하나)의 스키마입니다.
    # CSV 열 → 속성: 구 → district, cctv → cctv_count, 범죄 → crime_count,
    # 검거 → arrest_count, 인구 → population, 위도 → latitude, 경도 → longitude

    def __init__(self):
        self._district: str = ""
        self._cctv_count: int = 0
        self._crime_count: int = 0
        self._arrest_count: int = 0
        self._population: int = 0
        self._latitude: float = 0.0
        self._longitude: float = 0.0

    @property
    def district(self) -> str:
        return self._district

    @district.setter
    def district(self, district: str) -> None:
        self._district = district

    @property
    def cctv_count(self) -> int:
        return self._cctv_count

    @cctv_count.setter
    def cctv_count(self, cctv_count: int) -> None:
        self._cctv_count = cctv_count

    @property
    def crime_count(self) -> int:
        return self._crime_count

    @crime_count.setter
    def crime_count(self, crime_count: int) -> None:
        self._crime_count = crime_count

    @property
    def arrest_count(self) -> int:
        return self._arrest_count

    @arrest_count.setter
    def arrest_count(self, arrest_count: int) -> None:
        self._arrest_count = arrest_count

    @property
    def population(self) -> int:
        return self._population

    @population.setter
    def population(self, population: int) -> None:
        self._population = population

    @property
    def latitude(self) -> float:
        return self._latitude

    @latitude.setter
    def latitude(self, latitude: float) -> None:
        self._latitude = latitude

    @property
    def longitude(self) -> float:
        return self._longitude

    @longitude.setter
    def longitude(self, longitude: float) -> None:
        self._longitude = longitude
