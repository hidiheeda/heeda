import hashlib
import json
import platform

import numpy as np
import pandas as pd
import sklearn
import xgboost
from sklearn.model_selection import StratifiedKFold, cross_val_score, cross_validate

from .service.extract_service import DATA_DIR, MODEL_SCORES_FILE, read_csv, read_train
from .service.titanic_service import TitanicService

SEEDS = range(10)
# 제출에 쓰기로 고른 모델입니다. 선택 이유는 EXPERIMENT.md에 있습니다.
SELECTED_NAME = "SVM"


def split(seed: int) -> StratifiedKFold:
    return StratifiedKFold(n_splits=5, shuffle=True, random_state=seed)


# 실험 조건: 데이터 버전과 라이브러리 버전을 남깁니다.
def print_conditions() -> None:
    for file_name in ("train.csv", "test.csv"):
        digest = hashlib.md5((DATA_DIR / file_name).read_bytes()).hexdigest()
        print(f"{file_name}: {len(read_csv(file_name))}행, md5 {digest[:8]}")
    print(
        f"python {platform.python_version()}, pandas {pd.__version__}, "
        f"scikit-learn {sklearn.__version__}, xgboost {xgboost.__version__}"
    )


# 같은 승객(이름과 티켓이 모두 같음)이 겹치는지 셉니다.
def print_duplicates() -> None:
    train = [(row["Name"], row["Ticket"]) for row in read_train()]
    test = [(row["Name"], row["Ticket"]) for row in read_csv("test.csv")]
    train_tickets = {ticket for _, ticket in train}
    shared = sum(ticket in train_tickets for _, ticket in test)
    print(f"train 안 중복: {len(train) - len(set(train))}명")
    print(f"train·test 중복: {len(set(train) & set(test))}명")
    print(f"train에 일행(같은 티켓)이 있는 test 승객: {shared}명 / {len(test)}명")


# 분할 10종으로 모든 전략을 같은 조건에서 비교합니다. std는 분할을 바꿨을 때의 표준편차입니다.
# 결과는 화면(/api/titanic/models)에서 쓰도록 파일로도 저장합니다.
def compare_models(service: TitanicService) -> None:
    rows = []
    for strategy in service.strategies:
        runs = [
            cross_validate(
                strategy.create_pipeline(), service.train, service.label,
                cv=split(seed), scoring=["accuracy", "f1"],
                return_train_score=True, error_score="raise",
            )
            for seed in SEEDS
        ]
        accuracy = [run["test_accuracy"].mean() for run in runs]
        rows.append({
            "name": strategy.name,
            "accuracy": np.mean(accuracy),
            "std": np.std(accuracy, ddof=1),
            "f1": np.mean([run["test_f1"].mean() for run in runs]),
            "train_accuracy": np.mean([run["train_accuracy"].mean() for run in runs]),
        })
    table = pd.DataFrame(rows).sort_values("accuracy", ascending=False)
    baseline_accuracy = 1 - service.label.mean()
    print(f"기준 모델(모두 사망): {baseline_accuracy:.4f}")
    print(table.to_string(index=False, float_format="{:.4f}".format))

    scores = {
        "baseline_accuracy": float(baseline_accuracy),
        "selected_name": SELECTED_NAME,
        "models": table.to_dict("records"),
    }
    (DATA_DIR / MODEL_SCORES_FILE).write_text(
        json.dumps(scores, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )


# 중첩 교차 검증: 안쪽에서 1위를 고르고, 고르는 데 쓰지 않은 바깥쪽 데이터로 채점합니다.
def print_nested_score(service: TitanicService) -> None:
    scores, selected = [], []
    for train_index, valid_index in split(42).split(service.train, service.label):
        train, label = service.train.iloc[train_index], service.label.iloc[train_index]
        best = max(
            service.strategies,
            key=lambda strategy: cross_val_score(
                strategy.create_pipeline(), train, label, cv=split(42), error_score="raise",
            ).mean(),
        )
        model = best.create_pipeline().fit(train, label)
        scores.append(model.score(service.train.iloc[valid_index], service.label.iloc[valid_index]))
        selected.append(best.name)
    print(f"중첩 교차 검증: {np.mean(scores):.4f} ± {np.std(scores, ddof=1):.4f} (폴드 간), 선택: {selected}")


# 실행: backend 폴더에서 python -m titanic.evaluate_titanic
if __name__ == "__main__":
    titanic_service = TitanicService()
    titanic_service.preprocess()
    print_conditions()
    print_duplicates()
    compare_models(titanic_service)
    print_nested_score(titanic_service)
