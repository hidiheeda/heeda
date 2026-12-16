import json

import numpy as np
import pandas as pd
from sklearn.model_selection import StratifiedKFold, cross_val_score
from sklearn.pipeline import Pipeline, make_pipeline
from sklearn.preprocessing import OneHotEncoder

from .model.titanic_model import TitanicModel
from .service.extract_service import DATA_DIR, read_train
from .service.predict_service import PREDICT_MODEL_FILE, PredictService
from .strategy.logistic_regression_strategy import LogisticRegressionStrategy

SEEDS = range(10)


def create_pipeline() -> Pipeline:
    return make_pipeline(
        OneHotEncoder(handle_unknown="ignore"), LogisticRegressionStrategy().create_model()
    )


# 실행: backend 폴더에서 python -m titanic.train_predict
# 화면의 생존 예측에 쓰는 모델을 채점하고, 전체 학습 데이터로 학습한 계수를 저장합니다.
if __name__ == "__main__":
    passengers = [TitanicModel.from_row(row) for row in read_train()]
    train = pd.DataFrame([PredictService.encode(passenger) for passenger in passengers])
    label = pd.Series([passenger.survived for passenger in passengers])

    for metric in ("accuracy", "f1"):
        scores = [
            cross_val_score(
                create_pipeline(), train, label, scoring=metric, error_score="raise",
                cv=StratifiedKFold(n_splits=5, shuffle=True, random_state=seed),
            ).mean()
            for seed in SEEDS
        ]
        print(f"{metric}: {np.mean(scores):.4f} ± {np.std(scores, ddof=1):.4f}")
    print(f"기준(모두 사망) accuracy: {1 - label.mean():.4f}")
    print(f"기준(여성만 생존) accuracy: {((train['gender'] == 2) == label).mean():.4f}")

    encoder, classifier = (step for _, step in create_pipeline().fit(train, label).steps)
    weights = iter(classifier.coef_[0])
    model = {
        "intercept": float(classifier.intercept_[0]),
        "coefficients": {
            name: {str(value): float(next(weights)) for value in values}
            for name, values in zip(train.columns, encoder.categories_)
        },
    }
    (DATA_DIR / PREDICT_MODEL_FILE).write_text(
        json.dumps(model, indent=2) + "\n", encoding="utf-8"
    )
