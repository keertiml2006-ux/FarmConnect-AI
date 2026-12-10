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
from app.schemas_application import BookingResponse

router = APIRouter(prefix="/api/bookings", tags=["Worker Bookings"])


def serialize_booking(b: WorkerBooking) -> BookingResponse:
    return BookingResponse(
        id=b.id,
        job_id=b.job_id,
        application_id=b.application_id,
        worker_id=b.worker_id,
        farmer_id=b.farmer_id,
        worker_name=b.worker.full_name if b.worker else "Worker",
        worker_mobile=b.worker.mobile_number if b.worker else "",
        farmer_name=b.farmer.full_name if b.farmer else "Farmer",
        farmer_mobile=b.farmer.mobile_number if b.farmer else "",
        job_title=b.job.title if b.job else "Agricultural Task",
        crop_type=b.job.crop_type if b.job else "",
        activity=b.job.activity if b.job else "",
        agreed_wage=float(b.agreed_wage),
        wage_type=b.wage_type,
        work_date=b.work_date,
        duration=b.duration,
        work_location=b.work_location,
        status=b.status,
        notes=b.notes,
        created_at=b.created_at,
        updated_at=b.updated_at
    )


@router.get("", response_model=List[BookingResponse])
def get_bookings(
    status: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Retrieve confirmed workforce bookings.
    Workers see assignments they are booked for.
    Farmers see confirmed crews hired for their farm jobs.
    """
    query = db.query(WorkerBooking)

    if current_user.role == "worker":
        query = query.filter(WorkerBooking.worker_id == current_user.id)
    elif current_user.role == "farmer":
        query = query.filter(WorkerBooking.farmer_id == current_user.id)
    elif current_user.role != "admin":
        return []

    if isinstance(status, str) and status.strip():
        query = query.filter(WorkerBooking.status == status.strip())

    bookings = query.order_by(desc(WorkerBooking.created_at)).all()
    return [serialize_booking(b) for b in bookings]


@router.get("/{booking_id}", response_model=BookingResponse)
def get_booking_by_id(
    booking_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Retrieve full details of a specific workforce booking."""
    b = db.query(WorkerBooking).filter(WorkerBooking.id == booking_id).first()
    if not b:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Booking with ID {booking_id} not found."
        )

    if not (b.worker_id == current_user.id or b.farmer_id == current_user.id or current_user.role == "admin"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to view this booking record."
        )

    return serialize_booking(b)


@router.patch("/{booking_id}/complete", response_model=BookingResponse)
def complete_booking(
    booking_id: int,
    current_user: User = Depends(require_roles(["farmer", "admin"])),
    db: Session = Depends(get_db)
):
    """
    Farmer marks a booked job shift as Completed upon field sign-off.
    Records completion and credits worker verified earnings.
    """
    b = db.query(WorkerBooking).filter(WorkerBooking.id == booking_id).first()
    if not b:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Booking with ID {booking_id} not found."
        )

    if b.farmer_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only the hiring farmer can complete a booking."
        )

    b.status = "Completed"
    b.updated_at = datetime.now(timezone.utc)

    # Notify worker of completion and wage release
    worker_notif = ApplicationNotification(
        user_id=b.worker_id,
        title="Job Shift Completed & Signed Off",
        message=f"Farmer {current_user.full_name} has marked your shift for '{b.job.title}' as Completed! Recorded wage: ₹{b.agreed_wage:,.0f}.",
        notification_type="booking_completed",
        related_job_id=b.job_id,
        related_application_id=b.application_id,
        created_at=datetime.now(timezone.utc)
    )
    db.add(worker_notif)

    # Log farmer activity
    activity = FarmerActivity(
        farmer_id=current_user.id,
        action="Completed Booking",
        details=f"Completed shift for worker {b.worker.full_name} on '{b.job.title}'.",
        created_at=datetime.now(timezone.utc)
    )
    db.add(activity)

    db.commit()
    db.refresh(b)

    return serialize_booking(b)


@router.patch("/{booking_id}/cancel", response_model=BookingResponse)
def cancel_booking(
    booking_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Cancel a confirmed booking (by either farmer or worker with valid authorization).
    Reopens the vacancy on the job posting.
    """
    b = db.query(WorkerBooking).filter(WorkerBooking.id == booking_id).first()
    if not b:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Booking with ID {booking_id} not found."
        )

    if not (b.worker_id == current_user.id or b.farmer_id == current_user.id or current_user.role == "admin"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to cancel this booking."
        )

    b.status = "Cancelled"
    b.updated_at = datetime.now(timezone.utc)

    # Decrement job workers_hired if greater than 0
    job = b.job
    if job and (job.workers_hired or 0) > 0:
        job.workers_hired = job.workers_hired - 1
        if job.status == "In Progress":
            job.status = "Active"
        job.updated_at = datetime.now(timezone.utc)

    # Notify counterparty
    counterparty_id = b.farmer_id if current_user.id == b.worker_id else b.worker_id
    notif = ApplicationNotification(
        user_id=counterparty_id,
        title="Booking Cancelled",
        message=f"Booking for '{job.title}' on {b.work_date} was cancelled by {current_user.full_name}.",
        notification_type="booking_cancelled",
        related_job_id=b.job_id,
        related_application_id=b.application_id,
        created_at=datetime.now(timezone.utc)
    )
    db.add(notif)

    db.commit()
    db.refresh(b)

    return serialize_booking(b)
