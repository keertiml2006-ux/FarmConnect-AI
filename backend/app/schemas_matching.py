from typing import List, Optional, Dict
from pydantic import BaseModel, Field


class ScoreBreakdown(BaseModel):
    skills: float = Field(..., description="Skills matching score 0-100")
    location: float = Field(..., description="Location proximity score 0-100")
    experience: float = Field(..., description="Experience score 0-100")
    availability: float = Field(..., description="Availability score 0-100")
    wage: float = Field(..., description="Wage compatibility score 0-100")
    equipment: float = Field(..., description="Equipment operation score 0-100")
    crop_activity: float = Field(..., description="Crop and task experience score 0-100")


class WorkerMatchResponse(BaseModel):
    worker_id: int
    name: str
    profile_photo: Optional[str] = None
    village: str
    district: str
    mobile_number: str
    skills: List[str] = []
    years_of_experience: float = 0.0
    availability_status: str = "Available"
    available_days: List[str] = []
    expected_wage: str = "₹550 / day"
    equipment_operating_skills: List[str] = []
    crop_experience: List[str] = []
    matching_percentage: int
    score_breakdown: ScoreBreakdown
    reasons: List[str] = []
    has_applied: bool = False
    application_status: Optional[str] = None
    has_been_invited: bool = False


class JobMatchResponse(BaseModel):
    job_id: int
    title: str
    crop_type: str
    activity: str
    description: str
    farmer_name: str
    farmer_village: str
    farmer_district: str
    work_location: str
    work_date: str
    start_time: str
    duration: str
    wage_per_worker: float
    wage_type: str
    workers_required: int
    workers_hired: int
    vacancies: int
    required_skills: List[str] = []
    required_equipment: List[str] = []
    matching_percentage: int
    score_breakdown: ScoreBreakdown
    reasons: List[str] = []
    has_applied: bool = False
    application_status: Optional[str] = None


class MatchingSummaryResponse(BaseModel):
    job_id: int
    job_title: str
    total_candidates_analyzed: int
    eligible_candidates_count: int
    top_match_percentage: int
    average_match_percentage: int
    weights_used: Dict[str, float]
