import csv
from pathlib import Path

TRAIN_CSV = Path(__file__).parent.parent / "data" / "train.csv"


class TitanicService():

    def __init__(self):
        pass

    def extract_train_data(self):
        with TRAIN_CSV.open(encoding="utf-8", newline="") as file:
            reader = csv.reader(file)
            next(reader)  # 제목 줄은 건너뜁니다.
            train_data = list(reader)
        print(f"[TITANIC] train_data 길이={len(train_data)}", flush=True)
        return train_data

if __name__ == "__main__":
    data = TitanicService().extract_train_data()
