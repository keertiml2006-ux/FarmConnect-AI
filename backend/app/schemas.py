import re
from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field, field_validator

def is_valid_email(email_str: str) -> bool:
    pattern = r"^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$"
    return bool(re.match(pattern, email_str))

class UserRegisterRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    email: str = Field(..., min_length=5, max_length=150)
    mobile_number: str = Field(..., min_length=10, max_length=15)
    password: str = Field(..., min_length=6, max_length=100)
    village: str = Field(..., min_length=2, max_length=100)
    district: str = Field(..., min_length=2, max_length=100)
    state: str = Field(..., min_length=2, max_length=100)
    preferred_language: str = Field(default="en", min_length=2, max_length=5)
    role: str = Field(..., description="Role must be 'farmer', 'worker', or 'equipment_provider'")
    provider_business_name: Optional[str] = Field(None, min_length=2, max_length=150)
    work_categories: List[str] = Field(default_factory=list, max_length=8)
    expected_wage: float = Field(default=550, gt=0, le=100000)
    available_days: List[str] = Field(
        default_factory=lambda: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
        max_length=7,
    )

    @field_validator("preferred_language")
    @classmethod
    def validate_preferred_language(cls, v: str) -> str:
        language = v.strip().lower()
        if language not in {"en", "kn", "hi", "te"}:
            raise ValueError("Preferred language must be English, Kannada, Hindi, or Telugu.")
        return language

    @field_validator("email")
    @classmethod
    def validate_email(cls, v: str) -> str:
        cleaned = v.strip().lower()
        if not is_valid_email(cleaned):
            raise ValueError("Invalid email format. Please enter a valid email address.")
        return cleaned

    @field_validator("role")
    @classmethod
    def validate_role(cls, v: str) -> str:
        role_lower = v.strip().lower()
        if role_lower in ["admin", "administrator"]:
            raise ValueError("Admin accounts cannot be registered publicly. Use the controlled setup process.")
        if role_lower not in ["farmer", "worker", "equipment_provider"]:
            raise ValueError("Role must be farmer, worker, or equipment_provider.")
        return role_lower

    @field_validator("provider_business_name")
    @classmethod
    def validate_provider_business_name(cls, v: Optional[str]) -> Optional[str]:
        if v is not None:
            cleaned = v.strip()
            return cleaned or None
        return v

    @field_validator("work_categories")
    @classmethod
    def validate_work_categories(cls, values: List[str]) -> List[str]:
        allowed = {
            "Ploughing", "Sowing", "Transplanting", "Weeding", "Spraying",
            "Irrigation", "Harvesting", "Post-harvest processing",
        }
        cleaned = list(dict.fromkeys(value.strip() for value in values if value.strip()))
        invalid = [value for value in cleaned if value not in allowed]
        if invalid:
            raise ValueError(f"Unsupported agricultural activity: {invalid[0]}")
        return cleaned

    @field_validator("available_days")
    @classmethod
    def validate_available_days(cls, values: List[str]) -> List[str]:
        allowed = {"Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"}
        cleaned = list(dict.fromkeys(value.strip().title() for value in values if value.strip()))
        invalid = [value for value in cleaned if value not in allowed]
        if invalid:
            raise ValueError(f"Unsupported availability day: {invalid[0]}")
        return cleaned

    @field_validator("mobile_number")
    @classmethod
    def validate_mobile(cls, v: str) -> str:
        cleaned = "".join(ch for ch in v if ch.isalnum() or ch == "+")
        if len(cleaned) < 10:
            raise ValueError("Mobile number must contain at least 10 digits")
        return cleaned


class UserLoginRequest(BaseModel):
    identifier: str = Field(..., description="Email address or mobile number")
    password: str = Field(..., min_length=1)
    remember_me: bool = False


class UserResponse(BaseModel):
    id: int
    full_name: str
    email: str
    mobile_number: str
    village: str
    district: str
    state: str
    preferred_language: str = "en"
    role: str
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse
    expires_in: int  # Seconds


class UserPreferencesUpdateRequest(BaseModel):
    preferred_language: str = Field(..., min_length=2, max_length=5)

    @field_validator("preferred_language")
    @classmethod
    def validate_preferred_language(cls, v: str) -> str:
        language = v.strip().lower()
        if language not in {"en", "kn", "hi", "te"}:
            raise ValueError("Preferred language must be English, Kannada, Hindi, or Telugu.")
        return language


class ForgotPasswordRequest(BaseModel):
    identifier: str = Field(..., description="Registered email or mobile number")


class ResetPasswordRequest(BaseModel):
    token: str = Field(..., min_length=6)
    new_password: str = Field(..., min_length=6, max_length=100)


class AdminCreateRequest(BaseModel):
    admin_secret: str
    full_name: str = Field(..., min_length=2, max_length=120)
    email: str = Field(..., min_length=5, max_length=150)
    mobile_number: str = Field(..., min_length=10, max_length=15)
    password: str = Field(..., min_length=6, max_length=100)
    village: str = "Central Agri Hub"
    district: str = "HQ Administrative"
    state: str = "National"

    @field_validator("email")
    @classmethod
    def validate_email(cls, v: str) -> str:
        cleaned = v.strip().lower()
        if not is_valid_email(cleaned):
            raise ValueError("Invalid email format.")
        return cleaned
