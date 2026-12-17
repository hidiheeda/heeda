from pydantic import BaseModel


# 서울시 자치구 API 응답 모델입니다. 컨트롤러에서 사용합니다.


class DistrictCctv(BaseModel):
    district: str
    cctv_count: int


class CctvResponse(BaseModel):
    year: int
    districts: list[DistrictCctv]


class DistrictCrime(BaseModel):
    district: str
    crime_count: int
    arrest_count: int


class CrimeResponse(BaseModel):
    year: int
    districts: list[DistrictCrime]


class DistrictPopulation(BaseModel):
    district: str
    population: int


class PopulationResponse(BaseModel):
    year: int
    districts: list[DistrictPopulation]
