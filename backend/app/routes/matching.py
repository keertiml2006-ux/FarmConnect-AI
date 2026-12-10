from typing import List, Optional
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import (
    User, 
    JobPosting, 
    ApplicationNotification, 
    FarmerActivity
)
from app.security import get_current_user, require_roles
from app.schemas_matching import (
    WorkerMatchResponse, 
    JobMatchResponse, 
    MatchingSummaryResponse
)
from app.services.matching_service import matching_engine

router = APIRouter(prefix="/api/matching", tags=["AI Agricultural Labour Matching"])


@router.get("/jobs/{job_id}/workers", response_model=List[WorkerMatchResponse])
def get_recommended_workers_for_job(
    job_id: int,
    limit: Optional[int] = Query(50, ge=1, le=200),
    current_user: User = Depends(require_roles(["farmer", "admin"])),
    db: Session = Depends(get_db)
):
    """
    AI-driven recommendation endpoint for farmers.
    Evaluates and ranks all eligible agricultural workers against the job's criteria
    (skills, location, experience, availability, wage, equipment, and crops).
    """
    job = db.query(JobPosting).filter(JobPosting.id == job_id).first()
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Job posting with ID {job_id} not found."
        )

    # Permission check: farmer must own the job posting
    if job.farmer_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only access AI candidate recommendations for your own job postings."
        )

    limit_int = limit if isinstance(limit, int) else 50
    ranked_workers = matching_engine.rank_workers_for_job(job=job, db=db, limit=limit_int)
    return ranked_workers


@router.get("/worker/recommended-jobs", response_model=List[JobMatchResponse])
def get_recommended_jobs_for_worker(
    limit: Optional[int] = Query(50, ge=1, le=200),
    current_user: User = Depends(require_roles(["worker", "admin"])),
    db: Session = Depends(get_db)
):
    """
    AI-driven recommendation endpoint for agricultural workers.
    Recommends active farm jobs ranked by compatibility with worker's skills,
    location, machinery abilities, availability, and wage expectations.
    """
    ranked_jobs = matching_engine.rank_jobs_for_worker(worker=current_user, db=db, limit=limit or 50)
    return ranked_jobs


@router.get("/jobs/{job_id}/summary", response_model=MatchingSummaryResponse)
def get_job_matching_summary(
    job_id: int,
    current_user: User = Depends(require_roles(["farmer", "admin"])),
    db: Session = Depends(get_db)
):
    """Provides high-level matching metrics and distribution statistics for a job posting."""
    job = db.query(JobPosting).filter(JobPosting.id == job_id).first()
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Job posting with ID {job_id} not found."
        )

    if job.farmer_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only access matching summaries for your own job postings."
        )

    summary = matching_engine.get_job_matching_summary(job=job, db=db)
    return summary


@router.post("/jobs/{job_id}/invite/{worker_id}")
def invite_worker_to_apply(
    job_id: int,
    worker_id: int,
    current_user: User = Depends(require_roles(["farmer", "admin"])),
    db: Session = Depends(get_db)
):
    """
    Farmer dispatches an official AI-recommended invitation to a worker.
    Creates an alert notification for the worker with direct application link.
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
            detail="You can only invite candidates for your own job postings."
        )

    worker = db.query(User).filter(User.id == worker_id, User.role == "worker").first()
    if not worker:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Agricultural worker with ID {worker_id} not found."
        )

    # Check if already invited
    existing_invite = db.query(ApplicationNotification).filter(
        ApplicationNotification.user_id == worker_id,
        ApplicationNotification.related_job_id == job_id,
        ApplicationNotification.notification_type == "job_invitation"
    ).first()

    if existing_invite:
        return {
            "message": f"Worker {worker.full_name} has already received an invitation for this job.",
            "worker_id": worker_id,
            "job_id": job_id,
            "status": "already_invited"
        }

    # Create worker notification
    notif = ApplicationNotification(
        user_id=worker_id,
        title="Agricultural Job Invitation from Farmer",
        message=f"Namaskara {worker.full_name}! Farmer {current_user.full_name} from {job.farmer.village or 'Mandya'} reviewed your profile and invited you to apply for '{job.title}'. Wage Offer: ₹{job.wage_per_worker:,.0f}/{job.wage_type}. Work Date: {job.work_date}.",
        notification_type="job_invitation",
        related_job_id=job.id,
        created_at=datetime.now(timezone.utc)
    )
    db.add(notif)

    # Log farmer activity
    activity = FarmerActivity(
        farmer_id=current_user.id,
        action="Invited Candidate",
        details=f"Sent invitation to {worker.full_name} for '{job.title}'.",
        created_at=datetime.now(timezone.utc)
    )
    db.add(activity)

    db.commit()

    return {
        "message": f"Successfully sent job invitation to {worker.full_name}.",
        "worker_id": worker_id,
        "job_id": job_id,
        "status": "invited"
    }
