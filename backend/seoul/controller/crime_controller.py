from fastapi import APIRouter

from ..model.district_model import CrimeResponse
from ..service.crime_service import CrimeService

router = APIRouter()


@router.get("/crime", response_model=CrimeResponse)
def get_crime():
    return CrimeService.get_crime()
