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


@router.get("/titanic", response_model=TitanicSummary)
async def get_titanic():
    return TitanicService.extract_train_data()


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