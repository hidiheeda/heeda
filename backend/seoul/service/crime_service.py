from ..model.crime_model import CrimeModel


class CrimeService():

    def __init__(self):
        pass

    # 2021년 자치구별 5대 범죄 발생·검거 건수를 돌려줍니다.
    @staticmethod
    def get_crime() -> dict[str, int | list[dict]]:
        return {"year": 2021, "districts": CrimeModel().extract().to_dict("records")}
