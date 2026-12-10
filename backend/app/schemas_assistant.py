from typing import List, Literal, Optional
from pydantic import BaseModel, Field, field_validator
from app.schemas_matching import JobMatchResponse, WorkerMatchResponse


class AssistantMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(..., min_length=1, max_length=1000)


class AssistantChatRequest(BaseModel):
    language: str = Field(default="en", min_length=2, max_length=5)
    messages: List[AssistantMessage] = Field(..., min_length=1, max_length=12)

    @field_validator("language")
    @classmethod
    def validate_language(cls, value: str) -> str:
        language = value.strip().lower()
        if language not in {"en", "kn", "hi", "te"}:
            raise ValueError("Assistant language must be English, Kannada, Hindi, or Telugu.")
        return language

    @field_validator("messages")
    @classmethod
    def validate_last_message(cls, messages: List[AssistantMessage]) -> List[AssistantMessage]:
        if not messages or messages[-1].role != "user":
            raise ValueError("The final assistant message must be a user message.")
        return messages


class AssistantChatResponse(BaseModel):
    reply: str
    provider: Literal["configured_ai", "fallback", "database"]
    language: Literal["en", "kn", "hi", "te"] = "en"
    notice: Optional[str] = None
    suggested_action: Optional[Literal["post_job", "find_jobs"]] = None
    worker_matches: List[WorkerMatchResponse] = Field(default_factory=list)
    job_matches: List[JobMatchResponse] = Field(default_factory=list)
