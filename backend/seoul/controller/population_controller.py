from fastapi import APIRouter

from ..model.district_model import PopulationResponse
from ..service.population_service import PopulationService

router = APIRouter()


@router.get("/population", response_model=PopulationResponse)
def get_population():
    return PopulationService.get_population()
