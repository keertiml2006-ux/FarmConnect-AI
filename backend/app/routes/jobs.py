from typing import List, Optional
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database import get_db
from app.models import User, JobPosting, JobApplication, FarmerActivity, WorkerBooking, Attendance, WagePayment
from app.security import get_current_user, require_roles
from app.schemas_job import (
    JobCreateRequest,
    JobUpdateRequest,
    JobResponse,
    FarmerActivityResponse,
    FarmerDashboardSummaryResponse
)

router = APIRouter(prefix="/api/jobs", tags=["Agricultural Job Postings"])


def serialize_job(job: JobPosting) -> JobResponse:
    farmer_name = job.farmer.full_name if job.farmer else "Farmer"
    farmer_village = job.farmer.village if job.farmer else ""
    farmer_district = job.farmer.district if job.farmer else ""
    vacancies = max(0, (job.workers_required or 0) - (job.workers_hired or 0))
    apps_count = len(job.applications) if job.applications else 0

    return JobResponse(
        id=job.id,
        farmer_id=job.farmer_id,
        farmer_name=farmer_name,
        farmer_village=farmer_village,
        farmer_district=farmer_district,
        title=job.title,
        crop_type=job.crop_type,
        activity=job.activity,
        description=job.description,
        field_condition=job.field_condition,
        scope_of_work=job.scope_of_work,
        expected_age=job.expected_age,
        expected_deliverables=job.expected_deliverables,
        amenities_provisions=job.amenities_provisions,
        required_skills=job.required_skills or [],
        required_experience_years=float(job.required_experience_years or 0.0),
        workers_required=job.workers_required,
        workers_hired=job.workers_hired or 0,
        vacancies=vacancies,
        work_location=job.work_location,
        work_date=job.work_date,
        start_time=job.start_time,
        duration=job.duration,
        wage_per_worker=float(job.wage_per_worker),
        wage_type=job.wage_type,
        required_equipment=job.required_equipment or [],
        equipment_arrangement=job.equipment_arrangement,
        special_requirements=job.special_requirements,
        safety_requirements=job.safety_requirements,
        status=job.status,
        applications_count=apps_count,
        posting_date=job.created_at,
        created_at=job.created_at,
        updated_at=job.updated_at
    )


@router.post("", response_model=JobResponse, status_code=status.HTTP_201_CREATED)
def create_job(
    job_in: JobCreateRequest,
    current_user: User = Depends(require_roles(["farmer", "admin"])),
    db: Session = Depends(get_db)
):
    """
    Create a new agricultural job posting for the authenticated farmer.
    Saves record to PostgreSQL/database and logs a farmer activity.
    """
    new_job = JobPosting(
        farmer_id=current_user.id,
        title=job_in.title,
        crop_type=job_in.crop_type,
        activity=job_in.activity,
        description=job_in.description,
        field_condition=job_in.field_condition,
        scope_of_work=job_in.scope_of_work,
        expected_age=job_in.expected_age,
        expected_deliverables=job_in.expected_deliverables,
        amenities_provisions=job_in.amenities_provisions,
        required_skills=job_in.required_skills,
        required_experience_years=job_in.required_experience_years,
        workers_required=job_in.workers_required,
        workers_hired=0,
        work_location=job_in.work_location,
        work_date=job_in.work_date,
        start_time=job_in.start_time,
        duration=job_in.duration,
        wage_per_worker=job_in.wage_per_worker,
        wage_type=job_in.wage_type,
        required_equipment=job_in.required_equipment,
        equipment_arrangement=job_in.equipment_arrangement,
        special_requirements=job_in.special_requirements,
        safety_requirements=job_in.safety_requirements,
        status="Active",
        created_at=datetime.now(timezone.utc),
        updated_at=datetime.now(timezone.utc)
    )
    db.add(new_job)
    db.flush()

    # Log farmer activity
    activity = FarmerActivity(
        farmer_id=current_user.id,
        action="Created Job Posting",
        details=f"Posted '{new_job.title}' for {new_job.workers_required} workers ({new_job.crop_type} - {new_job.activity})",
        created_at=datetime.now(timezone.utc)
    )
    db.add(activity)
    db.commit()
    db.refresh(new_job)

    return serialize_job(new_job)


@router.get("", response_model=List[JobResponse])
def get_jobs(
    status: Optional[str] = None,
    crop_type: Optional[str] = None,
    activity: Optional[str] = None,
    district: Optional[str] = None,
    village: Optional[str] = None,
    min_wage: Optional[float] = None,
    max_experience: Optional[float] = None,
    work_date: Optional[str] = None,
    search: Optional[str] = None,
    my_jobs_only: Optional[bool] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Retrieve agricultural job postings with rich filtering for workers and farmers.
    Farmers default to seeing their own jobs unless my_jobs_only=False is explicitly passed.
    Workers see all active agricultural jobs.
    """
    query = db.query(JobPosting).join(JobPosting.farmer)

    if current_user.role == "worker":
        query = query.filter(
            JobPosting.status == "Active",
            JobPosting.workers_required > JobPosting.workers_hired,
            User.role == "farmer",
            User.is_active.is_(True)
        )
    elif my_jobs_only is True or (my_jobs_only is None and current_user.role == "farmer"):
        query = query.filter(JobPosting.farmer_id == current_user.id)

    if isinstance(status, str) and status.strip():
        query = query.filter(JobPosting.status == status.strip())

    if isinstance(crop_type, str) and crop_type.strip():
        query = query.filter(JobPosting.crop_type == crop_type.strip())

    if isinstance(activity, str) and activity.strip():
        query = query.filter(JobPosting.activity == activity.strip())

    if isinstance(district, str) and district.strip():
        dist = district.strip()
        query = query.filter(
            (User.district.ilike(f"%{dist}%")) | (JobPosting.work_location.ilike(f"%{dist}%"))
        )

    if isinstance(village, str) and village.strip():
        vil = village.strip()
        query = query.filter(JobPosting.work_location.ilike(f"%{vil}%"))

    if min_wage is not None and not hasattr(min_wage, 'default') and min_wage > 0:
        query = query.filter(JobPosting.wage_per_worker >= min_wage)

    if max_experience is not None and not hasattr(max_experience, 'default'):
        query = query.filter(JobPosting.required_experience_years <= max_experience)

    if isinstance(work_date, str) and work_date.strip():
        query = query.filter(JobPosting.work_date.ilike(f"%{work_date.strip()}%"))

    if isinstance(search, str) and search.strip():
        s = f"%{search.strip()}%"
        query = query.filter(
            (JobPosting.title.ilike(s)) |
            (JobPosting.description.ilike(s)) |
            (JobPosting.crop_type.ilike(s)) |
            (JobPosting.activity.ilike(s)) |
            (JobPosting.work_location.ilike(s))
        )

    jobs = query.order_by(JobPosting.created_at.desc()).all()
    return [serialize_job(j) for j in jobs]


@router.get("/summary/farmer", response_model=FarmerDashboardSummaryResponse)
def get_farmer_summary(
    current_user: User = Depends(require_roles(["farmer", "admin"])),
    db: Session = Depends(get_db)
):
    """
    Provides real-time dynamic statistics, active jobs, vacancy tracking,
    and recent activity stream for the Farmer Dashboard.
    """
    farmer_id = current_user.id
    jobs = db.query(JobPosting).filter(JobPosting.farmer_id == farmer_id).order_by(JobPosting.created_at.desc()).all()

    total_jobs = len(jobs)
    active_jobs = sum(1 for j in jobs if j.status == "Active")
    completed_jobs = sum(1 for j in jobs if j.status == "Completed")
    workers_hired = sum((j.workers_hired or 0) for j in jobs)

    # Count pending applications across farmer's jobs
    job_ids = [j.id for j in jobs]
    pending_apps = 0
    if job_ids:
        pending_apps = db.query(JobApplication).filter(
            JobApplication.job_id.in_(job_ids),
            JobApplication.status == "Pending"
        ).count()

    # Count upcoming bookings
    upcoming_bookings = db.query(WorkerBooking).filter(
        WorkerBooking.farmer_id == farmer_id,
        WorkerBooking.status.in_(["Confirmed", "In Progress", "Pending"])
    ).count()

    # Count workers present today (or overall present records)
    today_str = datetime.now().strftime("%Y-%m-%d")
    present_today = db.query(Attendance).filter(
        Attendance.farmer_id == farmer_id,
        Attendance.attendance_date == today_str,
        Attendance.status == "Present"
    ).count()
    if present_today == 0:
        present_today = db.query(Attendance).filter(
            Attendance.farmer_id == farmer_id,
            Attendance.status == "Present"
        ).count()

    # Calculate wages payable and disbursed from actual database records
    payments = db.query(WagePayment).filter(WagePayment.farmer_id == farmer_id).all()
    total_payable = sum(p.payable_amount for p in payments)
    total_paid = sum(p.paid_amount for p in payments)
    total_pending = sum(p.pending_amount for p in payments)

    # Retrieve recent activities
    activities = db.query(FarmerActivity).filter(
        FarmerActivity.farmer_id == farmer_id
    ).order_by(FarmerActivity.created_at.desc()).limit(10).all()

    # If the farmer has no activities yet, add a welcome activity
    activity_responses = [
        FarmerActivityResponse(
            id=a.id,
            action=a.action,
            details=a.details,
            created_at=a.created_at
        ) for a in activities
    ]

    serialized_jobs = [serialize_job(j) for j in jobs]

    return FarmerDashboardSummaryResponse(
        welcome_message=f"Namaskara, {current_user.full_name}! Welcome to your Agricultural Workforce Hub.",
        farmer_name=current_user.full_name,
        village=current_user.village,
        district=current_user.district,
        total_jobs_posted=total_jobs,
        active_jobs=active_jobs,
        completed_jobs=completed_jobs,
        workers_hired=workers_hired,
        pending_applications=pending_apps,
        upcoming_bookings=upcoming_bookings,
        workers_present_today=present_today,
        total_wages_payable=round(total_payable, 2),
        total_wages_paid=round(total_paid, 2),
        total_wages_pending=round(total_pending, 2),
        recent_activities=activity_responses,
        jobs=serialized_jobs
    )


@router.get("/{job_id}", response_model=JobResponse)
def get_job_by_id(
    job_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get complete details of a specific job posting."""
    job = db.query(JobPosting).join(JobPosting.farmer).filter(JobPosting.id == job_id).first()
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Job posting with ID {job_id} not found."
        )
    if current_user.role == "worker" and (
        job.farmer.role != "farmer"
        or not job.farmer.is_active
        or job.status != "Active"
        or job.workers_required <= job.workers_hired
    ):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Job posting with ID {job_id} is not available."
        )
    if current_user.role == "farmer" and job.farmer_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Job posting with ID {job_id} not found."
        )
    return serialize_job(job)


@router.put("/{job_id}", response_model=JobResponse)
def update_job(
    job_id: int,
    job_in: JobUpdateRequest,
    current_user: User = Depends(require_roles(["farmer", "admin"])),
    db: Session = Depends(get_db)
):
    """
    Update an existing agricultural job posting.
    Only the owning farmer or an admin can update.
    """
    job = db.query(JobPosting).filter(JobPosting.id == job_id).first()
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Job posting with ID {job_id} not found."
        )

    # Permission check
    if job.farmer_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to edit this job posting."
        )

    update_data = job_in.model_dump(exclude_unset=True)
    for field, val in update_data.items():
        if val is not None:
            setattr(job, field, val)

    job.updated_at = datetime.now(timezone.utc)

    # Log farmer activity
    activity = FarmerActivity(
        farmer_id=current_user.id,
        action="Updated Job",
        details=f"Updated details for job '{job.title}'",
        created_at=datetime.now(timezone.utc)
    )
    db.add(activity)
    db.commit()
    db.refresh(job)

    return serialize_job(job)


@router.patch("/{job_id}/cancel", response_model=JobResponse)
def cancel_job(
    job_id: int,
    current_user: User = Depends(require_roles(["farmer", "admin"])),
    db: Session = Depends(get_db)
):
    """
    Cancel an agricultural job posting. Sets status to 'Cancelled'.
    """
    job = db.query(JobPosting).filter(JobPosting.id == job_id).first()
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Job posting with ID {job_id} not found."
        )

    if job.farmer_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to cancel this job posting."
        )

    job.status = "Cancelled"
    job.updated_at = datetime.now(timezone.utc)

    activity = FarmerActivity(
        farmer_id=current_user.id,
        action="Cancelled Job",
        details=f"Marked '{job.title}' as Cancelled",
        created_at=datetime.now(timezone.utc)
    )
    db.add(activity)
    db.commit()
    db.refresh(job)

    return serialize_job(job)


@router.delete("/{job_id}")
def delete_job(
    job_id: int,
    current_user: User = Depends(require_roles(["farmer", "admin"])),
    db: Session = Depends(get_db)
):
    """
    Permanently delete a job posting.
    """
    job = db.query(JobPosting).filter(JobPosting.id == job_id).first()
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Job posting with ID {job_id} not found."
        )

    if job.farmer_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to delete this job posting."
        )

    job_title = job.title
    db.delete(job)

    activity = FarmerActivity(
        farmer_id=current_user.id,
        action="Deleted Job",
        details=f"Permanently removed job posting '{job_title}'",
        created_at=datetime.now(timezone.utc)
    )
    db.add(activity)
    db.commit()

    return {"message": f"Job posting '{job_title}' deleted successfully", "id": job_id}
