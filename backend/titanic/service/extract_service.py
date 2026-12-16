import csv
import json
import logging
import math
import statistics
from collections import Counter
from pathlib import Path

from fastapi import HTTPException

logger = logging.getLogger(__name__)

# 피처별 (이름, 데이터 타입, 스케일, 고를 수 있는 처리 방법)입니다.
# Survived는 예측할 정답이라 처리 방법이 없고, 전처리 대상으로 고를 수 없습니다.
TARGET_NAME = "Survived"
FEATURES = [
    ("PassengerId", "int", "nominal", ["keep"]),
    (TARGET_NAME, "int", "nominal", []),
    ("Pclass", "int", "ordinal", ["keep", "one_hot_encoding"]),
    ("Name", "str", "nominal", ["keep"]),
    ("Sex", "str", "nominal", ["keep", "label_encoding", "one_hot_encoding"]),
    ("Age", "float", "ratio", ["keep", "fill_mean", "fill_median", "drop_missing"]),
    ("SibSp", "int", "ratio", ["keep"]),
    ("Parch", "int", "ratio", ["keep"]),
    ("Ticket", "str", "nominal", ["keep", "label_encoding"]),
    ("Fare", "float", "ratio", ["keep", "clip_outlier", "log_transform"]),
    ("Cabin", "str", "nominal", ["keep"]),
    ("Embarked", "str", "nominal", ["keep", "fill_mode", "drop_missing", "label_encoding", "one_hot_encoding"]),
]

# 추천 선택에서 빼는 피처입니다. 값이 승객마다 거의 다르거나 대부분 비어 있어 그대로는 학습에 쓰기 어렵습니다.
NOT_RECOMMENDED_NAMES = ["PassengerId", "Name", "Ticket", "Cabin"]

# 원본 피처로 새로 만드는 파생 피처입니다. 항목 구성은 FEATURES와 같습니다.
DERIVED_FEATURES = [
    ("Title", "str", "nominal", ["label_encoding", "one_hot_encoding"]),
    ("AgeBand", "str", "ordinal", ["label_encoding", "one_hot_encoding"]),
    ("FareBand", "str", "ordinal", ["width_binning", "quantile_binning"]),
    ("FamilySize", "int", "ratio", ["sum_family"]),
    ("IsAlone", "int", "nominal", ["flag_alone"]),
    ("Deck", "str", "nominal", ["extract_deck"]),
    ("TicketGroupSize", "int", "ratio", ["count_ticket"]),
    ("FarePerPerson", "float", "ratio", ["split_fare"]),
]

PREVIEW_ROW_COUNT = 5

# CSV 파일이 있는 폴더: backend/titanic/data
DATA_DIR = Path(__file__).resolve().parents[1] / "data"

# 모델 비교 결과입니다. backend 폴더에서 python -m titanic.evaluate_titanic을 실행하면 갱신됩니다.
MODEL_SCORES_FILE = "model_scores.json"


# data 폴더의 CSV를 읽어 행 목록으로 돌려줍니다. titanic_service.py도 이 함수를 씁니다.
def read_csv(file_name: str) -> list[dict[str, str]]:
    with (DATA_DIR / file_name).open(encoding="utf-8", newline="") as csv_file:
        return list(csv.DictReader(csv_file))


def read_train() -> list[dict[str, str]]:
    return read_csv("train.csv")


class ExtractService():

    def __init__(self):
        pass

    @staticmethod
    def extract_train_data() -> dict[str, int | float]:
        train_data = read_train()
        test_data = read_csv("test.csv")

        survivor_count = sum(row["Survived"] == "1" for row in train_data)
        survival_rate = round(survivor_count / len(train_data) * 100, 1)

        logger.info("타이타닉 학습 데이터 행 수: %d", len(train_data))
        logger.info("타이타닉 테스트 데이터 행 수: %d", len(test_data))
        logger.info("타이타닉 학습 데이터 생존자 수: %d", survivor_count)
        logger.info("타이타닉 학습 데이터 생존율: %.1f%%", survival_rate)
        return {
            "count": len(train_data),
            "test_count": len(test_data),
            "survivor_count": survivor_count,
            "survival_rate": survival_rate,
        }

    # 저장된 모델 비교 결과를 읽어 비율을 %로 바꿉니다. 서버에서는 학습하지 않습니다.
    @staticmethod
    def extract_model_scores() -> dict:
        try:
            scores = json.loads((DATA_DIR / MODEL_SCORES_FILE).read_text(encoding="utf-8"))
        except FileNotFoundError as error:
            raise HTTPException(status_code=503, detail="모델 비교 결과가 없습니다.") from error
        return {
            "baseline_accuracy": round(scores["baseline_accuracy"] * 100, 2),
            "models": [
                {
                    "name": model["name"],
                    "accuracy": round(model["accuracy"] * 100, 2),
                    "accuracy_std": round(model["std"] * 100, 2),
                    "f1_score": round(model["f1"], 3),
                    "train_accuracy": round(model["train_accuracy"] * 100, 1),
                    "is_selected": model["name"] == scores["selected_name"],
                }
                for model in scores["models"]
            ],
        }

    # 학습 데이터에서 피처별 결측치(빈 값)와 이상치 후보를 셉니다.
    # 이상치는 연속형 수치(실수) 피처에서만 봅니다.
    @staticmethod
    def extract_features() -> dict[str, list[dict]]:
        train_data = read_train()

        features = []
        for name, data_type, scale, methods in FEATURES:
            values = [row[name] for row in train_data if row[name] != ""]
            missing_count = len(train_data) - len(values)
            features.append({
                "name": name,
                "data_type": data_type,
                "scale": scale,
                "is_target": name == TARGET_NAME,
                "is_recommended": name not in [TARGET_NAME, *NOT_RECOMMENDED_NAMES],
                "missing_count": missing_count,
                "missing_rate": round(missing_count / len(train_data) * 100, 2),
                "outlier": (
                    ExtractService.find_outlier([float(value) for value in values])
                    if data_type == "float"
                    else None
                ),
                "methods": methods,
            })
        derived_features = [
            {"name": name, "data_type": data_type, "scale": scale, "methods": methods}
            for name, data_type, scale, methods in DERIVED_FEATURES
        ]
        return {"features": features, "derived_features": derived_features}

    # 사분위 범위(IQR)의 1.5배를 벗어난 값을 이상치 후보로 봅니다.
    @staticmethod
    def find_outlier(values: list[float]) -> dict[str, int | float]:
        low, high = ExtractService.get_outlier_bounds(values)
        return {
            "count": sum(value < low or value > high for value in values),
            "lower_bound": round(low, 4),
            "upper_bound": round(high, 4),
        }

    @staticmethod
    def get_outlier_bounds(values: list[float]) -> tuple[float, float]:
        q1, _, q3 = statistics.quantiles(values, n=4, method="inclusive")
        margin = (q3 - q1) * 1.5
        return q1 - margin, q3 + margin

    # 고른 피처와 처리 방법을 학습 데이터에 적용하고, 결과의 앞부분만 돌려줍니다.
    @staticmethod
    def preprocess(methods: dict[str, str]) -> dict[str, int | list]:
        allowed_methods = {name: allowed for name, _, _, allowed in FEATURES + DERIVED_FEATURES}
        for name, method in methods.items():
            if method not in allowed_methods[name]:
                raise HTTPException(
                    status_code=400,
                    detail=f"{name}에 쓸 수 없는 처리 방법입니다: {method}",
                )

        train_data = read_train()

        # 같은 티켓을 쓴 인원은 행을 삭제하기 전의 전체 데이터에서 셉니다.
        ticket_counts = Counter(row["Ticket"] for row in train_data)
        drop_names = [name for name, method in methods.items() if method == "drop_missing"]
        rows = [row for row in train_data if all(row[name] != "" for name in drop_names)]

        derived_names = [item[0] for item in DERIVED_FEATURES]
        columns: dict[str, list] = {}
        for name, method in methods.items():
            if name not in derived_names:
                columns.update(ExtractService.transform_feature(rows, name, method))
            elif method == "quantile_binning":
                columns[name] = ExtractService.band_fare_by_quantile(rows)
            else:
                values = [
                    ExtractService.derive_feature(row, name, ticket_counts) for row in rows
                ]
                if method == "one_hot_encoding":
                    derived_rows = [{name: str(value)} for value in values]
                    columns.update(ExtractService.transform_feature(derived_rows, name, method))
                else:
                    columns[name] = values
        if not columns:
            raise HTTPException(
                status_code=400,
                detail="전처리 결과에 남는 피처가 없습니다. 피처를 하나 이상 선택해 주세요.",
            )

        return {
            "row_count": len(rows),
            "columns": list(columns),
            "preview_rows": [
                list(values) for values in list(zip(*columns.values()))[:PREVIEW_ROW_COUNT]
            ],
        }

    # 피처 하나를 처리해 {컬럼 이름: 값 목록}으로 돌려줍니다. 원-핫 인코딩은 컬럼이 여러 개가 됩니다.
    @staticmethod
    def transform_feature(rows: list[dict], name: str, method: str) -> dict[str, list]:
        texts = [row[name] for row in rows]
        if method == "one_hot_encoding":
            return {
                f"{name}_{category}": [int(text == category) for text in texts]
                for category in sorted(set(texts) - {""})
            }
        if method == "label_encoding":
            if name == "Sex":
                return {name: [ExtractService.to_passenger(row).encode_gender() for row in rows]}
            if name == "Embarked":
                return {name: [ExtractService.to_passenger(row).encode_embarked() for row in rows]}
            codes = {text: code for code, text in enumerate(sorted(set(texts)), start=1)}
            return {name: [codes[text] for text in texts]}
        if method == "fill_mode":
            mode = statistics.mode(text for text in texts if text != "")
            return {name: [text or mode for text in texts]}

        data_type = next(item[1] for item in FEATURES if item[0] == name)
        if data_type == "str":
            return {name: [text or None for text in texts]}
        to_number = int if data_type == "int" else float
        numbers = [to_number(text) if text != "" else None for text in texts]
        known = [number for number in numbers if number is not None]
        if method in ("fill_mean", "fill_median"):
            average = statistics.mean if method == "fill_mean" else statistics.median
            fill_value = round(average(known), 4)
            return {name: [fill_value if number is None else number for number in numbers]}
        if method == "clip_outlier":
            low, high = ExtractService.get_outlier_bounds(known)
            return {name: [round(min(max(number, low), high), 4) for number in numbers]}
        if method == "log_transform":
            return {name: [round(math.log1p(number), 4) for number in numbers]}
        return {name: numbers}

    # 요금 사분위로 나눕니다. 가장 비싼 25%가 1, 가장 싼 25%가 4입니다.
    @staticmethod
    def band_fare_by_quantile(rows: list[dict]) -> list[int]:
        fares = [float(row["Fare"]) for row in rows]
        quartiles = statistics.quantiles(fares, n=4, method="inclusive")
        return [4 - sum(fare > quartile for quartile in quartiles) for fare in fares]

    @staticmethod
    def derive_feature(row: dict, name: str, ticket_counts: Counter) -> int | float | str:
        passenger = ExtractService.to_passenger(row)
        family_size = int(row["SibSp"]) + int(row["Parch"]) + 1
        if name == "Title":
            return passenger.encode_title()
        if name == "AgeBand":
            return passenger.encode_age()
        if name == "FareBand":
            return passenger.encode_fare()
        if name == "FamilySize":
            return family_size
        if name == "IsAlone":
            return int(family_size == 1)
        if name == "TicketGroupSize":
            return ticket_counts[row["Ticket"]]
        if name == "FarePerPerson":
            return round(float(row["Fare"]) / ticket_counts[row["Ticket"]], 4)
        if name == "Deck":
            return row["Cabin"][0] if row["Cabin"] else "U"
        raise ValueError(f"알 수 없는 파생 피처입니다: {name}")

    # CSV 한 행을 TitanicModel로 바꿉니다. 변환 규칙은 TitanicModel.from_row()를 따릅니다.
    @staticmethod
    def to_passenger(row: dict):
        # 이 파일을 직접 실행할 때도 동작하도록 여기서 불러옵니다.
        from ..model.titanic_model import TitanicModel

        return TitanicModel.from_row(row)


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    print(ExtractService.extract_train_data())
