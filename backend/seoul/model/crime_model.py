from pathlib import Path

import pandas as pd


DATA_PATH = Path(__file__).resolve().parent.parent / "data" / "crime.csv"


class CrimeModel:

    def __init__(self, path: Path = DATA_PATH):
        self.path = path

    def extract(self) -> pd.DataFrame:
        # 1행은 한글 헤더, 2행이 영문 헤더(yr, signgu, crmn, ocrn_cnt, arst_cnt)
        frame = pd.read_csv(self.path, skiprows=[0])
        frame = frame[frame["yr"] == 2021]
        # 강간·강제추행, 강도, 살인, 절도, 폭력 5종의 발생·검거 건수를 구별로 합산
        frame = frame.groupby("signgu", as_index=False)[["ocrn_cnt", "arst_cnt"]].sum()
        frame = frame.rename(
            columns={"signgu": "district", "ocrn_cnt": "crime_count", "arst_cnt": "arrest_count"}
        )
        return frame.astype({"crime_count": int, "arrest_count": int})
