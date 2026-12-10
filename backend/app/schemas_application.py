from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field, field_validator

VALID_APPLICATION_STATUSES = ["Pending", "Accepted", "Rejected", "Withdrawn"]
VALID_BOOKING_STATUSES = ["Confirmed", "In Progress", "Completed", "Cancelled"]


class ApplicationCreateRequest(BaseModel):
    job_id: int = Field(..., description="ID of the job posting to apply for")
    expected_wage: float = Field(..., gt=0, description="Expected daily or task wage in INR")
    experience_summary: Optional[str] = Field(None, max_length=1000)
    cover_note: Optional[str] = Field(None, max_length=1000)


class ApplicationResponse(BaseModel):
    id: int
    job_id: int
    worker_id: int
    worker_name: str
    worker_mobile: str
    worker_village: str
    worker_district: str
    worker_experience_years: float = 0.0
    worker_skills: List[str] = []
    worker_equipment_abilities: List[str] = []
    job_title: str
    crop_type: str
    activity: str
    work_location: str
    work_date: str
    wage_per_worker: float
    wage_type: str
    farmer_id: int
    farmer_name: str
    farmer_village: str
    farmer_district: str
    farmer_mobile: str
    experience_summary: Optional[str] = None
    expected_wage: float
    cover_note: Optional[str] = None
    status: str
    applied_at: datetime
    updated_at: datetime
    booking_id: Optional[int] = None

    class Config:
        from_attributes = True


class BookingResponse(BaseModel):
    id: int
    job_id: int
    application_id: int
    worker_id: int
    farmer_id: int
    worker_name: str
    worker_mobile: str
    farmer_name: str
    farmer_mobile: str
    job_title: str
    crop_type: str
    activity: str
    agreed_wage: float
    wage_type: str
    work_date: str
    duration: str
    work_location: str
    status: str
    notes: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class NotificationResponse(BaseModel):
    id: int
    title: str
    message: str
    notification_type: str
    is_read: bool
    related_job_id: Optional[int] = None
    related_application_id: Optional[int] = None
    created_at: datetime

    class Config:
        from_attributes = True


class WorkerDashboardSummaryResponse(BaseModel):
    welcome_message: str
    worker_name: str
    village: str
    district: str
    total_available_jobs: int
    applied_jobs: int
    accepted_jobs: int
    pending_applications: int
    upcoming_bookings_count: int = 0
    completed_jobs: int
    days_present: int = 0
    days_absent: int = 0
    attendance_percentage: float = 100.0
    total_earnings: float
    paid_amount: float = 0.0
    pending_payments: float = 0.0
    recent_activities: List[NotificationResponse]
    my_applications: List[ApplicationResponse]
    upcoming_bookings: List[BookingResponse]
