from fastapi import APIRouter

from ..model.persona_model import PersonaRequest, PersonaResponse
from ..service.persona_service import PersonaService

router = APIRouter()


@router.post("/persona", response_model=PersonaResponse)
def create_persona(data: PersonaRequest):
    return PersonaService.create_persona(data.content)
