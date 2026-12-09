import csv
import logging
from pathlib import Path

logger = logging.getLogger(__name__)

class TitanicService():

    def __init__(self):
        pass

    @staticmethod
    def extract_train_data() -> dict[str, int | float]:
        data_path = Path(__file__).resolve().parents[1] / "data"
        with (data_path / "train.csv").open(encoding="utf-8", newline="") as train_file:
            train_data = list(csv.DictReader(train_file))
        with (data_path / "test.csv").open(encoding="utf-8", newline="") as test_file:
            test_data = list(csv.DictReader(test_file))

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


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    print(TitanicService.extract_train_data())
