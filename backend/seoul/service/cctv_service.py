from ..model.cctv_model import CCTVModel


class CctvService():

    def __init__(self):
        pass

    # 2025년 자치구별 CCTV 수를 돌려줍니다.
    @staticmethod
    def get_cctv() -> dict[str, int | list[dict]]:
        return {"year": 2025, "districts": CCTVModel().extract().to_dict("records")}
