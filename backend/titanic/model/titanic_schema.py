from typing import Literal

from pydantic import BaseModel, Field


# 타이타닉 API 요청·응답 모델입니다. 컨트롤러에서 사용합니다.


# 키는 ExtractService.extract_train_data()와 프론트 DATA_SUMMARY의 key와 같아야 합니다.
class TitanicSummary(BaseModel):
    count: int
    test_count: int
    survivor_count: int
    survival_rate: float


# 정확도와 표준편차는 %, F1은 0~1 값입니다. 프론트 titanic-models.tsx의 타입과 같아야 합니다.
class TitanicModelScore(BaseModel):
    name: str
    accuracy: float
    accuracy_std: float
    f1_score: float
    train_accuracy: float
    is_selected: bool


class TitanicModelsResponse(BaseModel):
    baseline_accuracy: float
    models: list[TitanicModelScore]


# Literal 값은 extract_service.py의 FEATURES·DERIVED_FEATURES, 프론트 titanic-feature-table.tsx의 이름표 키와 같아야 합니다.
FeatureName = Literal[
    "PassengerId", "Survived", "Pclass", "Name", "Sex", "Age", "SibSp",
    "Parch", "Ticket", "Fare", "Cabin", "Embarked",
]
DerivedFeatureName = Literal[
    "Title", "AgeBand", "FareBand", "FamilySize",
    "IsAlone", "Deck", "TicketGroupSize", "FarePerPerson",
]
DataType = Literal["int", "float", "str"]
Scale = Literal["nominal", "ordinal", "ratio"]
Method = Literal[
    "keep", "label_encoding", "one_hot_encoding", "fill_mean", "fill_median",
    "fill_mode", "drop_missing", "clip_outlier", "log_transform",
    "width_binning", "quantile_binning", "sum_family", "flag_alone",
    "extract_deck", "count_ticket", "split_fare",
]


class TitanicOutlier(BaseModel):
    count: int
    lower_bound: float
    upper_bound: float


class TitanicFeature(BaseModel):
    name: FeatureName
    data_type: DataType
    scale: Scale
    is_target: bool
    is_recommended: bool
    missing_count: int
    missing_rate: float
    outlier: TitanicOutlier | None
    methods: list[Method]


class TitanicDerivedFeature(BaseModel):
    name: DerivedFeatureName
    data_type: DataType
    scale: Scale
    methods: list[Method]


class TitanicFeaturesResponse(BaseModel):
    features: list[TitanicFeature]
    derived_features: list[TitanicDerivedFeature]


# 프론트 titanic-predictor.tsx의 타입과 같아야 합니다.
class TitanicPredictRequest(BaseModel):
    sex: Literal["male", "female"]
    age: int = Field(ge=0, le=100)
    pclass: Literal[1, 2, 3]


class TitanicPredictResponse(BaseModel):
    survived: bool


class TitanicPreprocessRequest(BaseModel):
    methods: dict[FeatureName | DerivedFeatureName, Method]


class TitanicPreprocessResponse(BaseModel):
    row_count: int
    columns: list[str]
    preview_rows: list[list[int | float | str | None]]
