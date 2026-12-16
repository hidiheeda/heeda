# 타이타닉 실험 기록

`.claude/rules/machine-learning.md` 4장 양식에 따른 프로젝트 설정과 결과다. 피처나 모델을 바꾸면 다시 채점해 갱신한다.

## 설정

- **목표 / 문제 유형:** 승객의 생존 여부 예측 / 이진 분류
- **주 지표 / 보조 지표:** 정확도(캐글 채점 기준) / F1
- **성공 기준:** 기준 모델보다 높을 것. 지금 모델은 다른 모델이 변동 폭보다 크게 앞설 때만 교체한다.
- **데이터:** `data/train.csv` 891행(md5 `2309cc5f`), `data/test.csv` 418행(md5 `7533b82e`)
- **표본의 단위:** 승객 한 명. 같은 승객의 중복은 train 안에도, train과 test 사이에도 없다(이름과 티켓 기준). test 승객 418명 중 152명은 train에 일행이 있어, 검증에서도 일행을 따로 묶지 않는다.
- **입력과 변환:** Gender, Title, Embarked(원핫), Pclass, AgeGroup, FareBand(스케일링). 변환은 학습 폴드에서만 맞춘다.
- **분할 / 시드:** 정답 비율을 유지한 5겹. `learning()`은 시드 42, 모델 비교는 시드 0~9
- **변동 폭:** 시드 0~9로 분할을 바꿨을 때 정확도의 표준편차
- **환경:** python 3.14.6, pandas 3.1.2, scikit-learn 1.10.0, xgboost 3.4.1

## 결과 (2026-12-16)

| 알고리즘 | 정확도 (평균 ± 표준편차) | F1 | 훈련 정확도 |
|---|---|---|---|
| **SVM (선택)** | 82.59% ± 0.28 | 0.744 | 84.2% |
| KNN | 81.68% ± 0.70 | 0.747 | 84.4% |
| XGBoost | 81.31% ± 0.43 | 0.743 | 86.4% |
| RandomForest | 81.13% ± 0.56 | 0.743 | 86.5% |
| LogisticRegression | 81.02% ± 0.36 | 0.742 | 82.1% |
| DecisionTree | 80.89% ± 0.62 | 0.733 | 86.5% |
| NaiveBayes | 61.56% ± 1.86 | 0.648 | 62.3% |
| 기준 모델 (모두 사망) | 61.62% | - | - |

- **선택:** SVM. 2위 KNN보다 정확도가 0.9%p 높고, 변동 폭보다 크다. F1은 상위 모델끼리 거의 같다.
- **튜닝 횟수:** 0회. 하이퍼파라미터는 `strategy/`의 값 그대로다.
- **중첩 교차 검증:** 82.4% ± 1.1 (폴드 간). 1위를 고르는 과정까지 포함한 점수다.
- **캐글 점수** (2026-12-16)
  - `submission.csv` (SVM): 0.76555. 418명 중 320명 정답
  - `submission_1.csv` (KNN): 0.74641. 418명 중 312명 정답. 독립 재평가 불가(SVM 점수를 본 뒤 만든 파일)
  - `submission_2.csv` (XGBoost): 0.74880. 418명 중 313명 정답. 독립 재평가 불가

## 실행

conda `venv`를 켜고 `backend` 폴더에서 실행한다. 패키지는 `requirements-ml.txt`에 있다.

```
python -m titanic.test_titanic       # 알고리즘별 점수
python -m titanic.evaluate_titanic   # 중복 검사, 변동 폭, F1, 중첩 교차 검증. 화면에 쓰는 data/model_scores.json도 갱신
python -m titanic.submit_titanic     # submission.csv, submission_1.csv, submission_2.csv 생성
```

에이전트가 실행할 마지막 단계: 모델 비교까지. 제출 파일은 요청받았을 때만 만들고, 캐글 업로드는 사용자가 한다.
