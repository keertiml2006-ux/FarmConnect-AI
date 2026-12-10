from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field

# Reference Catalog Schemas
class SkillSchema(BaseModel):
    id: int
    name: str
    category: str
    kannada_name: Optional[str] = None
    description: Optional[str] = None

    class Config:
        from_attributes = True


class AgriculturalTaskSchema(BaseModel):
    id: int
    name: str
    category: str
    kannada_name: Optional[str] = None
    season: Optional[str] = None

    class Config:
        from_attributes = True


class CropSchema(BaseModel):
    id: int
    name: str
    category: str
    local_kannada_name: Optional[str] = None
    major_districts_in_karnataka: Optional[str] = None

    class Config:
        from_attributes = True


class EquipmentSchema(BaseModel):
    id: int
    name: str
    category: str
    requires_license: bool
    description: Optional[str] = None

    class Config:
        from_attributes = True


# Equipment Operation (Ability to operate)
class EquipmentOperationCreate(BaseModel):
    equipment_id: int
    proficiency_level: str = "Skilled"  # Beginner, Skilled, Expert
    has_license: bool = False
    license_number: Optional[str] = None
    years_operating: float = 1.0


class EquipmentOperationResponse(BaseModel):
    id: int
    equipment_id: int
    equipment_name: str
    equipment_category: str
    proficiency_level: str
    has_license: bool
    license_number: Optional[str] = None
    years_operating: float

    class Config:
        from_attributes = True


# Equipment Ownership / Access (Possession or rental access - distinct from operation ability)
class EquipmentOwnershipCreate(BaseModel):
    equipment_id: int
    ownership_type: str = "Sole Owner"  # Sole Owner, Family Owned, Cooperative Access, Rental Access
    make_model: Optional[str] = None
    year_of_manufacture: Optional[int] = None
    available_for_hire: bool = True


class EquipmentOwnershipResponse(BaseModel):
    id: int
    equipment_id: int
    equipment_name: str
    equipment_category: str
    ownership_type: str
    make_model: Optional[str] = None
    year_of_manufacture: Optional[int] = None
    available_for_hire: bool

    class Config:
        from_attributes = True


# Worker Availability
class WorkerAvailabilitySchema(BaseModel):
    available_days: List[str] = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
    shift_preference: str = "Full Day (8 hrs)"
    is_available_now: bool = True
    max_travel_distance_km: int = 15

    class Config:
        from_attributes = True


# Worker Experience
class WorkerExperienceCreate(BaseModel):
    farm_name: str
    crop_name: str
    task_performed: str
    location: str
    duration_description: str
    supervisor_contact: Optional[str] = None


class WorkerExperienceResponse(BaseModel):
    id: int
    farm_name: str
    crop_name: str
    task_performed: str
    location: str
    duration_description: str
    supervisor_contact: Optional[str] = None

    class Config:
        from_attributes = True


# ================= FARMER PROFILE =================

class FarmerProfileUpdate(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    profile_photo: Optional[str] = None
    mobile_number: str = Field(..., min_length=10, max_length=15)
    village: str = Field(..., min_length=2, max_length=100)
    district: str = Field(..., min_length=2, max_length=100)
    state: str = Field(default="Karnataka", min_length=2, max_length=100)
    farm_location: Optional[str] = None
    farm_details: Optional[Dict[str, Any]] = None
    bio: Optional[str] = None


class FarmerProfileResponse(BaseModel):
    id: int
    user_id: int
    name: str
    profile_photo: Optional[str] = None
    mobile_number: str
    village: str
    district: str
    state: str
    farm_location: Optional[str] = None
    farm_details: Optional[Dict[str, Any]] = None
    bio: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# ================= WORKER PROFILE =================

class WorkerProfileUpdate(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    profile_photo: Optional[str] = None
    mobile_number: str = Field(..., min_length=10, max_length=15)
    village: str = Field(..., min_length=2, max_length=100)
    district: str = Field(..., min_length=2, max_length=100)
    state: str = Field(default="Karnataka", min_length=2, max_length=100)
    years_of_experience: float = Field(default=0.0, ge=0)
    expected_wage: str = Field(default="₹550 / day")
    preferred_working_distance: int = Field(default=15, ge=1, le=200)
    qualifications_certifications: List[str] = []
    work_categories: Optional[List[str]] = None
    bio: Optional[str] = None
    is_crew_leader: bool = False
    crew_size: int = 1
    
    # IDs for relational updates
    skill_ids: List[int] = []
    task_ids: List[int] = []
    crop_ids: List[int] = []
    
    # Explicit separation of equipment operation and ownership
    equipment_operations: List[EquipmentOperationCreate] = []
    equipment_ownerships: List[EquipmentOwnershipCreate] = []
    
    availability: Optional[WorkerAvailabilitySchema] = None
    experiences: List[WorkerExperienceCreate] = []


class WorkerProfileResponse(BaseModel):
    id: int
    user_id: int
    name: str
    profile_photo: Optional[str] = None
    mobile_number: str
    village: str
    district: str
    state: str
    years_of_experience: float
    expected_wage: str
    preferred_working_distance: int
    qualifications_certifications: List[str]
    work_categories: List[str] = []
    bio: Optional[str] = None
    is_crew_leader: bool
    crew_size: int
    
    skills: List[SkillSchema]
    agricultural_activities: List[AgriculturalTaskSchema]
    crop_experience: List[CropSchema]
    
    # Distinct equipment sections
    equipment_operating_skills: List[EquipmentOperationResponse]
    equipment_ownership_and_access: List[EquipmentOwnershipResponse]
    
    availability: Optional[WorkerAvailabilitySchema] = None
    experiences: List[WorkerExperienceResponse] = []
    
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
