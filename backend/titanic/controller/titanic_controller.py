from fastapi import APIRouter

from titanic.service.titanic_service import TitanicService

router = APIRouter()

@router.get("/titanic")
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
