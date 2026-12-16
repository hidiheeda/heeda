import json

from fastapi import HTTPException

from ..model.titanic_model import TitanicModel
from .extract_service import DATA_DIR

# 학습된 계수입니다. backend 폴더에서 python -m titanic.train_predict를 실행하면 갱신됩니다.
PREDICT_MODEL_FILE = "predict_model.json"


class PredictService:

    # 모델 입력 3개로 바꿉니다. 학습(train_predict.py)과 예측이 이 함수를 함께 씁니다.
    @staticmethod
    def encode(passenger: TitanicModel) -> dict[str, int]:
        return {
            "gender": passenger.encode_gender(),
            "pclass": passenger.pclass,
            "age_group": passenger.encode_age(),
        }

    # 로지스틱 회귀: 절편과 입력별 계수의 합이 0보다 크면(생존 확률 50% 초과) 생존입니다.
    # 서버에서는 학습하지 않고 저장된 계수만 읽습니다.
    @staticmethod
    def predict(sex: str, age: int, pclass: int) -> dict[str, bool]:
        try:
            model = json.loads((DATA_DIR / PREDICT_MODEL_FILE).read_text(encoding="utf-8"))
        except FileNotFoundError as error:
            raise HTTPException(status_code=503, detail="예측 모델이 없습니다.") from error

        # 화면에서 받지 않는 값은 비워 둡니다. 예측에는 쓰지 않습니다.
        passenger = TitanicModel(
            passenger_id=0, survived=None, pclass=pclass, name="", gender=sex, age=age,
            sib_sp=0, parch=0, ticket="", fare=None, cabin=None, embarked=None,
        )
        score = model["intercept"] + sum(
            model["coefficients"][name][str(value)]
            for name, value in PredictService.encode(passenger).items()
        )
        return {"survived": score > 0}
