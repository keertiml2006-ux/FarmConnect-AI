from typing import List, Optional
from datetime import datetime
from pydantic import BaseModel, Field, field_validator


class AttendanceMarkRequest(BaseModel):
    booking_id: int = Field(..., description="ID of the worker booking")
    attendance_date: str = Field(..., description="Attendance date in YYYY-MM-DD or standard date format")
    status: str = Field(..., description="Attendance status: 'Present', 'Absent', or 'Pending'")
    remarks: Optional[str] = Field(None, max_length=500, description="Optional remarks (e.g. arrived on time, half-day, sick leave)")

    @field_validator("status")
    def validate_status(cls, v: str) -> str:
        clean_status = v.strip().capitalize() if v else ""
        allowed = {"Present", "Absent", "Pending"}
        if clean_status not in allowed:
            raise ValueError(f"Status must be one of {allowed}. Received '{v}'")
        return clean_status


class AttendanceBatchMarkItem(BaseModel):
    booking_id: int
    attendance_date: str
    status: str
    remarks: Optional[str] = None

    @field_validator("status")
    def validate_status(cls, v: str) -> str:
        clean_status = v.strip().capitalize() if v else ""
        allowed = {"Present", "Absent", "Pending"}
        if clean_status not in allowed:
            raise ValueError(f"Status must be one of {allowed}. Received '{v}'")
        return clean_status


class AttendanceBatchMarkRequest(BaseModel):
    records: List[AttendanceBatchMarkItem] = Field(..., min_length=1)


class AttendanceUpdateRequest(BaseModel):
    status: Optional[str] = Field(None, description="Updated status: 'Present', 'Absent', or 'Pending'")
    remarks: Optional[str] = Field(None, max_length=500, description="Updated remarks or explanation")

    @field_validator("status")
    def validate_status(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        clean_status = v.strip().capitalize()
        allowed = {"Present", "Absent", "Pending"}
        if clean_status not in allowed:
            raise ValueError(f"Status must be one of {allowed}. Received '{v}'")
        return clean_status


class AttendanceResponse(BaseModel):
    id: int
    booking_id: int
    job_id: int
    job_title: str
    crop_type: str
    activity: str
    worker_id: int
    worker_name: str
    worker_village: Optional[str] = None
    worker_district: Optional[str] = None
    worker_mobile: Optional[str] = None
    farmer_id: int
    farmer_name: str
    attendance_date: str
    status: str
    marked_at: Optional[datetime] = None
    updated_at: datetime
    remarks: Optional[str] = None
    agreed_wage: Optional[float] = None
    wage_type: Optional[str] = None
    work_location: Optional[str] = None

    class Config:
        from_attributes = True


class AttendanceSummaryResponse(BaseModel):
    total_booked_workers: int
    present_workers: int
    absent_workers: int
    pending_attendance: int
    attendance_percentage: float


class BookedWorkerAttendanceItem(BaseModel):
    booking_id: int
    worker_id: int
    worker_name: str
    worker_mobile: str
    worker_village: str
    worker_district: str
    job_id: int
    job_title: str
    work_date: str
    start_time: str
    duration: str
    work_location: str
    agreed_wage: float
    wage_type: str
    attendance_id: Optional[int] = None
    status: str = "Pending"
    remarks: Optional[str] = None
    marked_at: Optional[datetime] = None


class JobAttendanceRosterResponse(BaseModel):
    job_id: int
    job_title: str
    crop_type: str
    activity: str
    work_date: str
    start_time: str
    duration: str
    work_location: str
    workers_required: int
    workers_hired: int
    attendance_date: str
    roster: List[BookedWorkerAttendanceItem]
    summary: AttendanceSummaryResponse
