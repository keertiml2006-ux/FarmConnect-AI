from typing import List, Optional
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc

from app.database import get_db
from app.models import (
    User, 
    JobPosting, 
    JobApplication, 
    WorkerBooking, 
    ApplicationNotification, 
    FarmerActivity
)
from app.security import get_current_user, require_roles
from app.schemas_application import (
    ApplicationCreateRequest,
    ApplicationResponse,
    BookingResponse,
    NotificationResponse
)

router = APIRouter(prefix="/api/applications", tags=["Job Applications"])


def serialize_application(app: JobApplication) -> ApplicationResponse:
    worker = app.worker
    job = app.job

    worker_skills = []
    worker_equipment_abilities = []
    worker_experience_years = 0.0

    if worker and worker.worker_profile:
        profile = worker.worker_profile
        worker_experience_years = float(profile.years_of_experience or 0.0)
        worker_skills = [s.name for s in profile.skills] if profile.skills else []
        worker_equipment_abilities = [
            op.equipment.name for op in profile.equipment_operations if op.equipment
        ] if profile.equipment_operations else []

    farmer = job.farmer if job else None

    return ApplicationResponse(
        id=app.id,
        job_id=app.job_id,
        worker_id=app.worker_id,
        worker_name=worker.full_name if worker else "Worker",
        worker_mobile=worker.mobile_number if worker else "",
        worker_village=worker.village if worker else "",
        worker_district=worker.district if worker else "",
        worker_experience_years=worker_experience_years,
        worker_skills=worker_skills,
        worker_equipment_abilities=worker_equipment_abilities,
        job_title=job.title if job else "",
        crop_type=job.crop_type if job else "",
        activity=job.activity if job else "",
        work_location=job.work_location if job else "",
        work_date=job.work_date if job else "",
        wage_per_worker=float(job.wage_per_worker) if job else 0.0,
        wage_type=job.wage_type if job else "Daily",
        farmer_id=job.farmer_id if job else 0,
        farmer_name=farmer.full_name if farmer else "Farmer",
        farmer_village=farmer.village if farmer else "",
        farmer_district=farmer.district if farmer else "",
        farmer_mobile=farmer.mobile_number if farmer else "",
        experience_summary=app.experience_summary,
        expected_wage=float(app.expected_wage),
        cover_note=app.cover_note,
        status=app.status,
        applied_at=app.applied_at,
        updated_at=app.updated_at,
        booking_id=app.booking.id if app.booking else None
    )


@router.post("", response_model=ApplicationResponse, status_code=status.HTTP_201_CREATED)
def apply_for_job(
    app_in: ApplicationCreateRequest,
    current_user: User = Depends(require_roles(["worker", "admin"])),
    db: Session = Depends(get_db)
):
    """
    Agricultural worker applies for an active job posting.
    Validates job existence, active status, available vacancies, and prevents duplicate applications.
    """
    job = db.query(JobPosting).join(JobPosting.farmer).filter(
        JobPosting.id == app_in.job_id,
        User.role == "farmer",
        User.is_active.is_(True)
    ).first()
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Job posting with ID {app_in.job_id} not found."
        )

    if job.status not in ["Active", "In Progress"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot apply: Job posting status is '{job.status}'."
        )

    # Check remaining vacancies
    vacancies = (job.workers_required or 0) - (job.workers_hired or 0)
    if vacancies <= 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot apply: All positions for this agricultural job have already been filled."
        )

    # Check for duplicate application
    existing_app = db.query(JobApplication).filter(
        JobApplication.job_id == app_in.job_id,
        JobApplication.worker_id == current_user.id
    ).first()

    if existing_app:
        if existing_app.status == "Withdrawn":
            # Re-activate application
            existing_app.status = "Pending"
            existing_app.expected_wage = app_in.expected_wage
            existing_app.experience_summary = app_in.experience_summary
            existing_app.cover_note = app_in.cover_note
            existing_app.applied_at = datetime.now(timezone.utc)
            existing_app.updated_at = datetime.now(timezone.utc)
            db.commit()
            db.refresh(existing_app)
            return serialize_application(existing_app)
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"You have already submitted an application for this job (Current status: {existing_app.status})."
            )

    new_app = JobApplication(
        job_id=job.id,
        worker_id=current_user.id,
        expected_wage=app_in.expected_wage,
        experience_summary=app_in.experience_summary,
        cover_note=app_in.cover_note,
        status="Pending",
        applied_at=datetime.now(timezone.utc),
        updated_at=datetime.now(timezone.utc)
    )
    db.add(new_app)
    db.flush()

    # Create notification for the farmer
    farmer_notification = ApplicationNotification(
        user_id=job.farmer_id,
        title="New Application Received",
        message=f"{current_user.full_name} from {current_user.village} applied for '{job.title}' with expected wage of ₹{app_in.expected_wage:,.0f}/{job.wage_type}.",
        notification_type="new_application",
        related_job_id=job.id,
        related_application_id=new_app.id,
        created_at=datetime.now(timezone.utc)
    )
    db.add(farmer_notification)

    # Log farmer activity
    activity = FarmerActivity(
        farmer_id=job.farmer_id,
        action="Application Received",
        details=f"Received application from {current_user.full_name} for '{job.title}'",
        created_at=datetime.now(timezone.utc)
    )
    db.add(activity)

    db.commit()
    db.refresh(new_app)

    return serialize_application(new_app)


@router.get("/worker", response_model=List[ApplicationResponse])
def get_worker_applications(
    status: Optional[str] = None,
    current_user: User = Depends(require_roles(["worker", "admin"])),
    db: Session = Depends(get_db)
):
    """Retrieve all job applications submitted by the authenticated worker."""
    query = db.query(JobApplication).filter(JobApplication.worker_id == current_user.id)
    if isinstance(status, str) and status.strip():
        query = query.filter(JobApplication.status == status.strip())

    applications = query.order_by(desc(JobApplication.applied_at)).all()
    return [serialize_application(a) for a in applications]


@router.get("/farmer", response_model=List[ApplicationResponse])
def get_farmer_applications(
    job_id: Optional[int] = None,
    status: Optional[str] = None,
    current_user: User = Depends(require_roles(["farmer", "admin"])),
    db: Session = Depends(get_db)
):
    """Retrieve all job applications received by the authenticated farmer for their posted jobs."""
    query = db.query(JobApplication).join(JobPosting).filter(JobPosting.farmer_id == current_user.id)

    if job_id is not None and not hasattr(job_id, 'default'):
        query = query.filter(JobApplication.job_id == job_id)

    if isinstance(status, str) and status.strip():
        query = query.filter(JobApplication.status == status.strip())

    applications = query.order_by(desc(JobApplication.applied_at)).all()
    return [serialize_application(a) for a in applications]


@router.get("/{app_id}", response_model=ApplicationResponse)
def get_application_by_id(
    app_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Retrieve single application details with role authorization."""
    app = db.query(JobApplication).filter(JobApplication.id == app_id).first()
    if not app:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Application with ID {app_id} not found."
        )

    # Permission check: must be the applying worker or the job's farmer or admin
    is_worker = app.worker_id == current_user.id
    is_farmer = app.job and app.job.farmer_id == current_user.id
    if not (is_worker or is_farmer or current_user.role == "admin"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to view this application."
        )

    return serialize_application(app)


@router.patch("/{app_id}/accept", response_model=ApplicationResponse)
def accept_application(
    app_id: int,
    current_user: User = Depends(require_roles(["farmer", "admin"])),
    db: Session = Depends(get_db)
):
    """
    Farmer accepts an application.
    Enforces vacancy limits, creates a confirmed WorkerBooking, updates workers_hired,
    updates job status if filled, and sends worker notification.
    """
    app = db.query(JobApplication).filter(JobApplication.id == app_id).first()
    if not app:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Application with ID {app_id} not found."
        )

    job = app.job
    if not job:
        raise HTTPException(status_code=400, detail="Associated job posting not found.")

    if job.farmer_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only accept applications for your own job postings."
        )

    if app.status == "Accepted":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This application has already been accepted."
        )

    # Vacancy check
    workers_hired = job.workers_hired or 0
    if workers_hired >= job.workers_required:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot accept worker: All {job.workers_required} vacancies for '{job.title}' are already filled."
        )

    # 1. Update application status
    app.status = "Accepted"
    app.updated_at = datetime.now(timezone.utc)

    # 2. Update job hired counter
    job.workers_hired = workers_hired + 1
    if job.workers_hired >= job.workers_required and job.status == "Active":
        job.status = "In Progress"
    job.updated_at = datetime.now(timezone.utc)

    # 3. Create confirmed WorkerBooking
    booking = WorkerBooking(
        job_id=job.id,
        application_id=app.id,
        worker_id=app.worker_id,
        farmer_id=job.farmer_id,
        agreed_wage=app.expected_wage or job.wage_per_worker,
        wage_type=job.wage_type,
        work_date=job.work_date,
        duration=job.duration,
        work_location=job.work_location,
        status="Confirmed",
        notes=f"Accepted by farmer {current_user.full_name} on {datetime.now(timezone.utc).strftime('%Y-%m-%d')}",
        created_at=datetime.now(timezone.utc),
        updated_at=datetime.now(timezone.utc)
    )
    db.add(booking)

    # 4. Notify the worker
    worker_notif = ApplicationNotification(
        user_id=app.worker_id,
        title="Application Accepted! Booking Confirmed",
        message=f"Namaskara {app.worker.full_name}! Farmer {current_user.full_name} accepted your application for '{job.title}'. Work Date: {job.work_date}, Agreed Wage: ₹{booking.agreed_wage:,.0f}/{booking.wage_type}.",
        notification_type="application_accepted",
        related_job_id=job.id,
        related_application_id=app.id,
        created_at=datetime.now(timezone.utc)
    )
    db.add(worker_notif)

    # 5. Log activity
    remaining = max(0, job.workers_required - job.workers_hired)
    activity = FarmerActivity(
        farmer_id=current_user.id,
        action="Accepted Application",
        details=f"Hired {app.worker.full_name} for '{job.title}'. Remaining vacancies: {remaining}.",
        created_at=datetime.now(timezone.utc)
    )
    db.add(activity)

    db.commit()
    db.refresh(app)

    return serialize_application(app)


# ---------------------------------------------------------------------------
# Notification Endpoints
# ---------------------------------------------------------------------------
@router.get("/notifications", response_model=List[NotificationResponse])
def get_user_notifications(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Retrieve notifications for the authenticated user."""
    notifs = db.query(ApplicationNotification).filter(
        ApplicationNotification.user_id == current_user.id
    ).order_by(ApplicationNotification.created_at.desc()).limit(30).all()
    return notifs


@router.put("/notifications/{notification_id}/read", response_model=NotificationResponse)
def mark_notification_read(
    notification_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Mark a specific notification as read."""
    notif = db.query(ApplicationNotification).filter(
        ApplicationNotification.id == notification_id,
        ApplicationNotification.user_id == current_user.id
    ).first()
    if not notif:
        raise HTTPException(status_code=404, detail="Notification not found")
    notif.is_read = True
    db.commit()
    db.refresh(notif)
    return notif


@router.put("/notifications/read-all")
def mark_all_notifications_read(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Mark all notifications as read for current user."""
    db.query(ApplicationNotification).filter(
        ApplicationNotification.user_id == current_user.id,
        ApplicationNotification.is_read == False
    ).update({"is_read": True})
    db.commit()
    return {"message": "All notifications marked as read."}


@router.patch("/{app_id}/reject", response_model=ApplicationResponse)
def reject_application(
    app_id: int,
    current_user: User = Depends(require_roles(["farmer", "admin"])),
    db: Session = Depends(get_db)
):
    """
    Farmer rejects an application.
    Updates application status to 'Rejected' and notifies the worker.
    """
    app = db.query(JobApplication).filter(JobApplication.id == app_id).first()
    if not app:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Application with ID {app_id} not found."
        )

    job = app.job
    if not job or (job.farmer_id != current_user.id and current_user.role != "admin"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only manage applications for your own job postings."
        )

    if app.status == "Accepted":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot reject an already accepted application. Please cancel the booking instead."
        )

    app.status = "Rejected"
    app.updated_at = datetime.now(timezone.utc)

    # Notify worker
    worker_notif = ApplicationNotification(
        user_id=app.worker_id,
        title="Application Status Update",
        message=f"Your application for '{job.title}' was not selected by the farmer.",
        notification_type="application_rejected",
        related_job_id=job.id,
        related_application_id=app.id,
        created_at=datetime.now(timezone.utc)
    )
    db.add(worker_notif)

    activity = FarmerActivity(
        farmer_id=current_user.id,
        action="Rejected Application",
        details=f"Declined application from {app.worker.full_name} for '{job.title}'",
        created_at=datetime.now(timezone.utc)
    )
    db.add(activity)

    db.commit()
    db.refresh(app)

    return serialize_application(app)


@router.patch("/{app_id}/withdraw", response_model=ApplicationResponse)
def withdraw_application(
    app_id: int,
    current_user: User = Depends(require_roles(["worker", "admin"])),
    db: Session = Depends(get_db)
):
    """
    Worker withdraws their pending application.
    """
    app = db.query(JobApplication).filter(JobApplication.id == app_id).first()
    if not app:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Application with ID {app_id} not found."
        )

    if app.worker_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only withdraw your own applications."
        )

    if app.status == "Accepted":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot withdraw an application that has already been accepted and confirmed into a booking."
        )

    app.status = "Withdrawn"
    app.updated_at = datetime.now(timezone.utc)

    # Notify farmer
    farmer_notif = ApplicationNotification(
        user_id=app.job.farmer_id,
        title="Application Withdrawn",
        message=f"Worker {current_user.full_name} withdrew their application for '{app.job.title}'.",
        notification_type="application_withdrawn",
        related_job_id=app.job_id,
        related_application_id=app.id,
        created_at=datetime.now(timezone.utc)
    )
    db.add(farmer_notif)

    db.commit()
    db.refresh(app)

    return serialize_application(app)


# ---------------------------------------------------------------------------
# Notification Endpoints
# ---------------------------------------------------------------------------
@router.get("/notifications", response_model=List[NotificationResponse])
def get_user_notifications(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Retrieve notifications for the authenticated user."""
    notifs = db.query(ApplicationNotification).filter(
        ApplicationNotification.user_id == current_user.id
    ).order_by(ApplicationNotification.created_at.desc()).limit(30).all()
    return notifs


@router.put("/notifications/{notification_id}/read", response_model=NotificationResponse)
def mark_notification_read(
    notification_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Mark a specific notification as read."""
    notif = db.query(ApplicationNotification).filter(
        ApplicationNotification.id == notification_id,
        ApplicationNotification.user_id == current_user.id
    ).first()
    if not notif:
        raise HTTPException(status_code=404, detail="Notification not found")
    notif.is_read = True
    db.commit()
    db.refresh(notif)
    return notif


@router.put("/notifications/read-all")
def mark_all_notifications_read(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Mark all notifications as read for current user."""
    db.query(ApplicationNotification).filter(
        ApplicationNotification.user_id == current_user.id,
        ApplicationNotification.is_read == False
    ).update({"is_read": True})
    db.commit()
    return {"message": "All notifications marked as read."}
