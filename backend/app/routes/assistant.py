from typing import Optional

from fastapi import APIRouter, Depends
from fastapi.security import HTTPAuthorizationCredentials
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User
from app.schemas_assistant import AssistantChatRequest, AssistantChatResponse
from app.security import get_current_user, security_scheme
from app.services.assistant_service import respond

router = APIRouter(prefix="/api/assistant", tags=["Voice Assistant"])


@router.post("/chat", response_model=AssistantChatResponse)
async def chat_with_assistant(
    payload: AssistantChatRequest,
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security_scheme),
    db: Session = Depends(get_db),
):
    user: Optional[User] = None
    if credentials:
        user = get_current_user(credentials, db)
    return await respond(payload, user, db)
