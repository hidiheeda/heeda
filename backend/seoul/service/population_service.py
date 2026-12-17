from ..model.population_model import PopulationModel


class PopulationService():

    def __init__(self):
        pass

    # 2025년 자치구별 인구수를 돌려줍니다.
    @staticmethod
    def get_population() -> dict[str, int | list[dict]]:
        return {"year": 2025, "districts": PopulationModel().extract().to_dict("records")}
