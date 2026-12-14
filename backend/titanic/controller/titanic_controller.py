from typing import Literal

from fastapi import APIRouter
from pydantic import BaseModel

from titanic.model import passenger
from titanic.service.titanic_service import TitanicService

router = APIRouter()


# 키는 TitanicService.extract_train_data()와 프론트 DATA_SUMMARY의 key와 같아야 합니다.
class TitanicSummary(BaseModel):
    count: int
    test_count: int
    survivor_count: int
    survival_rate: float


# Literal 값은 titanic_service.py의 FEATURES·DERIVED_FEATURES, 프론트 titanic-feature-table.tsx의 이름표 키와 같아야 합니다.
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


class TitanicPreprocessRequest(BaseModel):
    methods: dict[FeatureName | DerivedFeatureName, Method]


class TitanicPreprocessResponse(BaseModel):
    row_count: int
    columns: list[str]
    preview_rows: list[list[int | float | str | None]]


@router.get("/titanic", response_model=TitanicSummary)
async def get_titanic():
    return TitanicService.extract_train_data()


@router.get("/titanic/features", response_model=TitanicFeaturesResponse)
def get_titanic_features():
    return TitanicService.extract_features()


@router.post("/titanic/preprocess", response_model=TitanicPreprocessResponse)
def preprocess_titanic(data: TitanicPreprocessRequest):
    return TitanicService.preprocess(data.methods)


if __name__ == "__main__":
    import logging

    import uvicorn
    from fastapi import FastAPI

    logging.basicConfig(level=logging.INFO)
    app = FastAPI()
    app.include_router(router)
    uvicorn.run(app)
    
@router.get("/titanic/")
def get_titanic_summary() -> dict[str, int | float]:
    return TitanicService().extract_train_data()
    
@router.get("/titanic/train")
def get_train_passengers():
    return None

@router.get("/titanic/test")
def get_test_passengers():
    return None

@router.get("/titanic/survivors")
def get_survivors():
    return None