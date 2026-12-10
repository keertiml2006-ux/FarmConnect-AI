from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field, field_validator

VALID_CROPS = [
    "Paddy", "Sugarcane", "Cotton", "Maize", "Coconut", 
    "Vegetables", "Arecanut", "Coffee", "Millets / Ragi", "Pulses", "Other Crops"
]

VALID_ACTIVITIES = [
    "Ploughing", "Sowing", "Transplanting", "Weeding", 
    "Spraying", "Irrigation", "Harvesting", "Post-harvest processing",
    "Packing", "Livestock Care"
]

VALID_WAGE_TYPES = ["Daily", "Hourly", "Fixed"]
VALID_EQUIPMENT_ARRANGEMENTS = ["Farmer provides", "Worker provides", "Rental required"]
VALID_JOB_STATUSES = ["Active", "In Progress", "Completed", "Cancelled"]

class JobCreateRequest(BaseModel):
    title: str = Field(..., min_length=3, max_length=150)
    crop_type: str = Field(...)
    activity: str = Field(...)
    description: str = Field(..., min_length=10)
    field_condition: Optional[str] = None
    scope_of_work: Optional[str] = None
    expected_age: Optional[str] = Field(None, max_length=50)
    expected_deliverables: Optional[str] = None
    amenities_provisions: Optional[str] = None
    required_skills: List[str] = []
    required_experience_years: float = Field(default=0.0, ge=0)
    workers_required: int = Field(..., ge=1, le=500)
    work_location: str = Field(..., min_length=3, max_length=255)
    work_date: str = Field(..., min_length=4)
    start_time: str = Field(..., min_length=2)
    duration: str = Field(..., min_length=2)
    wage_per_worker: float = Field(..., gt=0)
    wage_type: str = Field(default="Daily")
    required_equipment: List[str] = []
    equipment_arrangement: str = Field(default="Farmer provides")
    special_requirements: Optional[str] = None
    safety_requirements: Optional[str] = None

    @field_validator("wage_type")
    @classmethod
    def validate_wage_type(cls, v: str) -> str:
        v_title = v.strip().title()
        if v_title not in VALID_WAGE_TYPES:
            raise ValueError(f"Wage type must be one of: {', '.join(VALID_WAGE_TYPES)}")
        return v_title

    @field_validator("equipment_arrangement")
    @classmethod
    def validate_arrangement(cls, v: str) -> str:
        for opt in VALID_EQUIPMENT_ARRANGEMENTS:
            if v.strip().lower() == opt.lower():
                return opt
        return v.strip()


class JobUpdateRequest(BaseModel):
    title: Optional[str] = Field(None, min_length=3, max_length=150)
    crop_type: Optional[str] = None
    activity: Optional[str] = None
    description: Optional[str] = None
    field_condition: Optional[str] = None
    scope_of_work: Optional[str] = None
    expected_age: Optional[str] = Field(None, max_length=50)
    expected_deliverables: Optional[str] = None
    amenities_provisions: Optional[str] = None
    required_skills: Optional[List[str]] = None
    required_experience_years: Optional[float] = None
    workers_required: Optional[int] = Field(None, ge=1)
    workers_hired: Optional[int] = Field(None, ge=0)
    work_location: Optional[str] = None
    work_date: Optional[str] = None
    start_time: Optional[str] = None
    duration: Optional[str] = None
    wage_per_worker: Optional[float] = Field(None, gt=0)
    wage_type: Optional[str] = None
    required_equipment: Optional[List[str]] = None
    equipment_arrangement: Optional[str] = None
    special_requirements: Optional[str] = None
    safety_requirements: Optional[str] = None
    status: Optional[str] = None

    @field_validator("status")
    @classmethod
    def validate_status(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        v_title = v.strip().title()
        if v_title not in VALID_JOB_STATUSES:
            raise ValueError(f"Status must be one of: {', '.join(VALID_JOB_STATUSES)}")
        return v_title


class JobResponse(BaseModel):
    id: int
    farmer_id: int
    farmer_name: str
    farmer_village: str
    farmer_district: str
    title: str
    crop_type: str
    activity: str
    description: str
    field_condition: Optional[str] = None
    scope_of_work: Optional[str] = None
    expected_age: Optional[str] = None
    expected_deliverables: Optional[str] = None
    amenities_provisions: Optional[str] = None
    required_skills: List[str]
    required_experience_years: float
    workers_required: int
    workers_hired: int
    vacancies: int
    work_location: str
    work_date: str
    start_time: str
    duration: str
    wage_per_worker: float
    wage_type: str
    required_equipment: List[str]
    equipment_arrangement: str
    special_requirements: Optional[str] = None
    safety_requirements: Optional[str] = None
    status: str
    applications_count: int = 0
    posting_date: datetime
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class FarmerActivityResponse(BaseModel):
    id: int
    action: str
    details: str
    created_at: datetime

    class Config:
        from_attributes = True


class FarmerDashboardSummaryResponse(BaseModel):
    welcome_message: str
    farmer_name: str
    village: str
    district: str
    total_jobs_posted: int = 0
    active_jobs: int = 0
    completed_jobs: int = 0
    workers_hired: int = 0
    pending_applications: int = 0
    upcoming_bookings: int = 0
    workers_present_today: int = 0
    total_wages_payable: float = 0.0
    total_wages_paid: float = 0.0
    total_wages_pending: float = 0.0
    recent_activities: List[FarmerActivityResponse]
    jobs: List[JobResponse]
