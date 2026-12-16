from pathlib import Path

from .service.titanic_service import TitanicService
from .strategy.knn_strategy import KNNStrategy
from .strategy.svm_strategy import SVMStrategy
from .strategy.xgboost_strategy import XGBoostStrategy

OUTPUT_DIR = Path(__file__).resolve().parent

# 제출 파일 이름과 예측에 쓸 모델입니다.
SUBMISSIONS = {
    "submission.csv": SVMStrategy(),
    "submission_1.csv": KNNStrategy(),
    "submission_2.csv": XGBoostStrategy(),
}


# 모델별로 캐글 제출 파일을 만듭니다. 업로드는 직접 합니다.
def create_submissions() -> None:
    service = TitanicService()
    service.preprocess()
    for file_name, strategy in SUBMISSIONS.items():
        service.modeling(strategy)
        service.postprocessing()
        rows = service.submit(OUTPUT_DIR / file_name)
        print(f"{file_name}: {strategy.name}, {len(rows)}행")


# 실행: backend 폴더에서 python -m titanic.submit_titanic
if __name__ == "__main__":
    create_submissions()
