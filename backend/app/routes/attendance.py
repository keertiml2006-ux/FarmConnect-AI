from typing import List, Optional, Dict, Any
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc

from app.database import get_db
from app.models import (
    User, 
    JobPosting, 
    WorkerBooking, 
    Attendance, 
    FarmerActivity,
    ApplicationNotification
)
from app.security import get_current_user, require_roles
from app.schemas_attendance import (
    AttendanceMarkRequest,
    AttendanceBatchMarkRequest,
    AttendanceUpdateRequest,
    AttendanceResponse,
    AttendanceSummaryResponse,
    BookedWorkerAttendanceItem,
    JobAttendanceRosterResponse
)

router = APIRouter(prefix="/api/attendance", tags=["Worker Attendance Management"])


def serialize_attendance(att: Attendance) -> AttendanceResponse:
    """Helper to convert Attendance ORM object to AttendanceResponse."""
    booking = att.booking
    job = att.job
    worker = att.worker
    farmer = att.farmer
    worker_prof = worker.worker_profile if worker else None

    return AttendanceResponse(
        id=att.id,
        booking_id=att.booking_id,
        job_id=att.job_id,
        job_title=job.title if job else "Agricultural Job",
        crop_type=job.crop_type if job else "Crop",
        activity=job.activity if job else "Field Activity",
        worker_id=att.worker_id,
        worker_name=worker.full_name if worker else "Worker",
        worker_village=worker.village if worker else (worker_prof.village if worker_prof else None),
        worker_district=worker.district if worker else (worker_prof.district if worker_prof else None),
        worker_mobile=worker.mobile_number if worker else None,
        farmer_id=att.farmer_id,
        farmer_name=farmer.full_name if farmer else "Farmer",
        attendance_date=att.attendance_date,
        status=att.status,
        marked_at=att.marked_at,
        updated_at=att.updated_at,
        remarks=att.remarks,
        agreed_wage=booking.agreed_wage if booking else (job.wage_per_worker if job else None),
        wage_type=booking.wage_type if booking else (job.wage_type if job else "Daily"),
        work_location=booking.work_location if booking else (job.work_location if job else None)
    )


# ---------------------------------------------------------------------------
# 1. POST /api/attendance/mark
# ---------------------------------------------------------------------------
@router.post("/mark", response_model=AttendanceResponse)
def mark_worker_attendance(
    payload: AttendanceMarkRequest,
    current_user: User = Depends(require_roles(["farmer", "admin"])),
    db: Session = Depends(get_db)
):
    """
    Marks or updates the daily attendance of a booked agricultural worker.
    Farmers can mark status as 'Present', 'Absent', or 'Pending' with optional remarks.
    Strictly prevents duplicate attendance records for the same worker booking on the same date.
    """
    booking = db.query(WorkerBooking).filter(WorkerBooking.id == payload.booking_id).first()
    if not booking:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Worker booking with ID {payload.booking_id} not found."
        )

    # Ownership check: only the farmer who owns the booking/job (or admin) can mark attendance
    if booking.farmer_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only manage attendance for your own farm bookings."
        )

    # Validate date
    date_str = payload.attendance_date.strip()
    if not date_str:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Attendance date cannot be empty."
        )

    now_utc = datetime.now(timezone.utc)

    # Upsert check: prevent duplicates for the same booking on the same date
    existing = db.query(Attendance).filter(
        Attendance.booking_id == booking.id,
        Attendance.attendance_date == date_str
    ).first()

    if existing:
        existing.status = payload.status
        existing.remarks = payload.remarks.strip() if payload.remarks else None
        existing.marked_at = now_utc
        existing.updated_at = now_utc
        attendance_rec = existing
        action_desc = f"Updated attendance to {payload.status}"
    else:
        attendance_rec = Attendance(
            booking_id=booking.id,
            job_id=booking.job_id,
            worker_id=booking.worker_id,
            farmer_id=booking.farmer_id,
            attendance_date=date_str,
            status=payload.status,
            remarks=payload.remarks.strip() if payload.remarks else None,
            marked_at=now_utc,
            updated_at=now_utc
        )
        db.add(attendance_rec)
        action_desc = f"Marked attendance as {payload.status}"

    # Log farmer activity
    worker_user = booking.worker
    worker_name = worker_user.full_name if worker_user else "Worker"
    job_title = booking.job.title if booking.job else "Job"
    activity = FarmerActivity(
        farmer_id=current_user.id,
        action="Attendance Recorded",
        details=f"{action_desc} for {worker_name} ({job_title}, Date: {date_str})",
        created_at=now_utc
    )
    db.add(activity)

    db.commit()
    db.refresh(attendance_rec)

    return serialize_attendance(attendance_rec)


# ---------------------------------------------------------------------------
# 2. POST /api/attendance/mark-batch
# ---------------------------------------------------------------------------
@router.post("/mark-batch", response_model=List[AttendanceResponse])
def mark_batch_attendance(
    payload: AttendanceBatchMarkRequest,
    current_user: User = Depends(require_roles(["farmer", "admin"])),
    db: Session = Depends(get_db)
):
    """
    Batch-marks attendance for multiple booked workers in a single operation.
    """
    results: List[AttendanceResponse] = []
    now_utc = datetime.now(timezone.utc)

    for item in payload.records:
        booking = db.query(WorkerBooking).filter(WorkerBooking.id == item.booking_id).first()
        if not booking:
            continue
        if booking.farmer_id != current_user.id and current_user.role != "admin":
            continue

        date_str = item.attendance_date.strip()
        existing = db.query(Attendance).filter(
            Attendance.booking_id == booking.id,
            Attendance.attendance_date == date_str
        ).first()

        if existing:
            existing.status = item.status
            existing.remarks = item.remarks.strip() if item.remarks else None
            existing.marked_at = now_utc
            existing.updated_at = now_utc
            rec = existing
        else:
            rec = Attendance(
                booking_id=booking.id,
                job_id=booking.job_id,
                worker_id=booking.worker_id,
                farmer_id=booking.farmer_id,
                attendance_date=date_str,
                status=item.status,
                remarks=item.remarks.strip() if item.remarks else None,
                marked_at=now_utc,
                updated_at=now_utc
            )
            db.add(rec)

        db.commit()
        db.refresh(rec)
        results.append(serialize_attendance(rec))

    return results


# ---------------------------------------------------------------------------
# 3. GET /api/attendance/farmer
# ---------------------------------------------------------------------------
@router.get("/farmer", response_model=List[AttendanceResponse])
def get_farmer_attendance_records(
    job_id: Optional[int] = None,
    attendance_date: Optional[str] = None,
    status: Optional[str] = None,
    current_user: User = Depends(require_roles(["farmer", "admin"])),
    db: Session = Depends(get_db)
):
    """
    Retrieves attendance records for all jobs owned by the authenticated farmer.
    Supports filtering by specific job, attendance date, and status.
    """
    query = db.query(Attendance).filter(Attendance.farmer_id == current_user.id)

    if job_id is not None:
        query = query.filter(Attendance.job_id == job_id)

    if attendance_date and isinstance(attendance_date, str) and attendance_date.strip():
        query = query.filter(Attendance.attendance_date == attendance_date.strip())

    if status and isinstance(status, str) and status.strip() and status.upper() != "ALL":
        query = query.filter(Attendance.status == status.strip().capitalize())

    records = query.order_by(desc(Attendance.attendance_date), desc(Attendance.id)).all()
    return [serialize_attendance(r) for r in records]


# ---------------------------------------------------------------------------
# 4. GET /api/attendance/farmer/summary
# ---------------------------------------------------------------------------
@router.get("/farmer/summary", response_model=AttendanceSummaryResponse)
def get_farmer_attendance_summary(
    job_id: Optional[int] = None,
    attendance_date: Optional[str] = None,
    current_user: User = Depends(require_roles(["farmer", "admin"])),
    db: Session = Depends(get_db)
):
    """
    Calculates key attendance statistics:
    - Total Booked Workers (distinct workers in active bookings)
    - Present Workers
    - Absent Workers
    - Pending Attendance
    - Attendance Percentage: (Present / (Present + Absent)) * 100.
      Excludes Pending records from the percentage calculation as required.
    """
    # 1. Total distinct booked workers for farmer's active jobs
    bookings_query = db.query(WorkerBooking).filter(
        WorkerBooking.farmer_id == current_user.id,
        WorkerBooking.status.in_(["Confirmed", "In Progress", "Completed"])
    )
    if job_id is not None:
        bookings_query = bookings_query.filter(WorkerBooking.job_id == job_id)
    
    total_booked_count = len(bookings_query.all())

    # 2. Attendance records query
    att_query = db.query(Attendance).filter(Attendance.farmer_id == current_user.id)
    if job_id is not None:
        att_query = att_query.filter(Attendance.job_id == job_id)
    if attendance_date and isinstance(attendance_date, str) and attendance_date.strip():
        att_query = att_query.filter(Attendance.attendance_date == attendance_date.strip())

    records = att_query.all()

    present_count = sum(1 for r in records if r.status == "Present")
    absent_count = sum(1 for r in records if r.status == "Absent")
    pending_records = sum(1 for r in records if r.status == "Pending")

    # If filtering by a specific date, pending is: booked workers for that date without Present/Absent records
    total_marked = present_count + absent_count
    pending_total = max(0, total_booked_count - total_marked) if total_booked_count > total_marked else pending_records

    # Percentage: Present / (Present + Absent) * 100
    if total_marked > 0:
        attendance_pct = round((present_count / total_marked) * 100, 1)
    else:
        attendance_pct = 0.0

    return AttendanceSummaryResponse(
        total_booked_workers=total_booked_count,
        present_workers=present_count,
        absent_workers=absent_count,
        pending_attendance=pending_total,
        attendance_percentage=attendance_pct
    )


# ---------------------------------------------------------------------------
# 5. GET /api/attendance/job/{job_id}
# ---------------------------------------------------------------------------
@router.get("/job/{job_id}", response_model=JobAttendanceRosterResponse)
def get_job_attendance_roster(
    job_id: int,
    attendance_date: Optional[str] = None,
    current_user: User = Depends(require_roles(["farmer", "admin"])),
    db: Session = Depends(get_db)
):
    """
    Returns the complete roster of workers booked for a specific job on a given date.
    Shows whether each worker is Present, Absent, or Pending, along with job schedule details.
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
            detail="You can only access attendance records for your own job postings."
        )

    target_date = (attendance_date.strip() if attendance_date and attendance_date.strip() else job.work_date)

    # Get all active bookings for this job
    bookings = db.query(WorkerBooking).filter(
        WorkerBooking.job_id == job.id,
        WorkerBooking.status.in_(["Confirmed", "In Progress", "Completed"])
    ).all()

    # Get existing attendance records for this date
    existing_records = db.query(Attendance).filter(
        Attendance.job_id == job.id,
        Attendance.attendance_date == target_date
    ).all()
    record_by_booking_id = {r.booking_id: r for r in existing_records}

    roster_items: List[BookedWorkerAttendanceItem] = []
    present_cnt = 0
    absent_cnt = 0
    pending_cnt = 0

    for b in bookings:
        worker = b.worker
        prof = worker.worker_profile if worker else None
        att = record_by_booking_id.get(b.id)

        if att:
            current_status = att.status
            att_id = att.id
            remarks = att.remarks
            marked_at = att.marked_at
            if current_status == "Present":
                present_cnt += 1
            elif current_status == "Absent":
                absent_cnt += 1
            else:
                pending_cnt += 1
        else:
            current_status = "Pending"
            att_id = None
            remarks = None
            marked_at = None
            pending_cnt += 1

        roster_items.append(
            BookedWorkerAttendanceItem(
                booking_id=b.id,
                worker_id=b.worker_id,
                worker_name=worker.full_name if worker else "Worker",
                worker_mobile=worker.mobile_number if worker else "N/A",
                worker_village=worker.village if worker else (prof.village if prof else "N/A"),
                worker_district=worker.district if worker else (prof.district if prof else "N/A"),
                job_id=job.id,
                job_title=job.title,
                work_date=b.work_date,
                start_time=job.start_time,
                duration=b.duration,
                work_location=b.work_location,
                agreed_wage=b.agreed_wage,
                wage_type=b.wage_type,
                attendance_id=att_id,
                status=current_status,
                remarks=remarks,
                marked_at=marked_at
            )
        )

    total_marked = present_cnt + absent_cnt
    pct = round((present_cnt / total_marked) * 100, 1) if total_marked > 0 else 0.0

    summary = AttendanceSummaryResponse(
        total_booked_workers=len(bookings),
        present_workers=present_cnt,
        absent_workers=absent_cnt,
        pending_attendance=pending_cnt,
        attendance_percentage=pct
    )

    return JobAttendanceRosterResponse(
        job_id=job.id,
        job_title=job.title,
        crop_type=job.crop_type,
        activity=job.activity,
        work_date=job.work_date,
        start_time=job.start_time,
        duration=job.duration,
        work_location=job.work_location,
        workers_required=job.workers_required,
        workers_hired=job.workers_hired,
        attendance_date=target_date,
        roster=roster_items,
        summary=summary
    )


# ---------------------------------------------------------------------------
# 6. PUT /api/attendance/{attendance_id}
# ---------------------------------------------------------------------------
@router.put("/{attendance_id}", response_model=AttendanceResponse)
def update_attendance_record(
    attendance_id: int,
    payload: AttendanceUpdateRequest,
    current_user: User = Depends(require_roles(["farmer", "admin"])),
    db: Session = Depends(get_db)
):
    """
    Updates an existing attendance record (status or remarks).
    Restricted to the farmer who owns the job (or admin).
    Workers are blocked from modifying attendance records.
    """
    att = db.query(Attendance).filter(Attendance.id == attendance_id).first()
    if not att:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Attendance record with ID {attendance_id} not found."
        )

    if att.farmer_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only update attendance for your own farm bookings."
        )

    now_utc = datetime.now(timezone.utc)

    if payload.status is not None:
        att.status = payload.status
        att.marked_at = now_utc

    if payload.remarks is not None:
        att.remarks = payload.remarks.strip() if payload.remarks else None

    att.updated_at = now_utc
    db.commit()
    db.refresh(att)

    return serialize_attendance(att)


# ---------------------------------------------------------------------------
# 7. GET /api/attendance/worker
# ---------------------------------------------------------------------------
@router.get("/worker", response_model=List[AttendanceResponse])
def get_worker_attendance_history(
    status: Optional[str] = None,
    current_user: User = Depends(require_roles(["worker", "admin"])),
    db: Session = Depends(get_db)
):
    """
    Retrieves verified attendance history for the authenticated agricultural worker.
    Read-only: workers can view their shifts and attendance records, but cannot alter them.
    """
    query = db.query(Attendance).filter(Attendance.worker_id == current_user.id)

    if status and isinstance(status, str) and status.strip() and status.upper() != "ALL":
        query = query.filter(Attendance.status == status.strip().capitalize())

    records = query.order_by(desc(Attendance.attendance_date), desc(Attendance.id)).all()
    return [serialize_attendance(r) for r in records]
