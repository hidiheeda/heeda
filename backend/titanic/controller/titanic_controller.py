from fastapi import APIRouter

from ..model import titanic_model
from ..model.titanic_schema import (
    TitanicFeaturesResponse,
    TitanicModelsResponse,
    TitanicPredictRequest,
    TitanicPredictResponse,
    TitanicPreprocessRequest,
    TitanicPreprocessResponse,
    TitanicSummary,
)
from ..service.extract_service import ExtractService
from ..service.predict_service import PredictService

router = APIRouter()


@router.get("/titanic", response_model=TitanicSummary)
async def get_titanic():
    return ExtractService.extract_train_data()


@router.get("/titanic/features", response_model=TitanicFeaturesResponse)
def get_titanic_features():
    return ExtractService.extract_features()


@router.get("/titanic/models", response_model=TitanicModelsResponse)
def get_titanic_models():
    return ExtractService.extract_model_scores()


@router.post("/titanic/preprocess", response_model=TitanicPreprocessResponse)
def preprocess_titanic(data: TitanicPreprocessRequest):
    return ExtractService.preprocess(data.methods)


@router.post("/titanic/predict", response_model=TitanicPredictResponse)
def predict_titanic(data: TitanicPredictRequest):
    return PredictService.predict(data.sex, data.age, data.pclass)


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
    return ExtractService().extract_train_data()
    
@router.get("/titanic/train")
def get_train_passengers():
    return None

@router.get("/titanic/test")
def get_test_passengers():
    return None

@router.get("/titanic/survivors")
def get_survivors():
    return None


@router.post("/predict")
def predict(): 
    pass
