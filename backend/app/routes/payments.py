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
    WagePayment, 
    PaymentTransaction,
    ApplicationNotification, 
    FarmerActivity
)
from app.security import get_current_user, require_roles
from app.schemas_payment import (
    WageCalculationBreakdown,
    WageCalculationRequest,
    PaymentRecordRequest,
    PaymentTransactionResponse,
    WagePaymentResponse,
    FarmerPaymentSummaryResponse,
    WorkerEarningsSummaryResponse
)
from app.services.wage_service import wage_service

router = APIRouter(prefix="/api/payments", tags=["Wage & Payment Management"])


def serialize_wage_payment(wp: WagePayment) -> WagePaymentResponse:
    """Helper to convert WagePayment ORM object to WagePaymentResponse."""
    booking = wp.booking
    job = wp.job
    worker = wp.worker
    farmer = wp.farmer
    worker_prof = worker.worker_profile if worker else None

    # Sort transactions chronologically
    tx_list = [
        PaymentTransactionResponse(
            id=tx.id,
            wage_payment_id=tx.wage_payment_id,
            amount=tx.amount,
            payment_date=tx.payment_date,
            payment_method=tx.payment_method,
            transaction_reference=tx.transaction_reference,
            notes=tx.notes,
            created_at=tx.created_at
        )
        for tx in sorted(wp.transactions, key=lambda t: t.created_at, reverse=True)
    ]

    return WagePaymentResponse(
        id=wp.id,
        booking_id=wp.booking_id,
        job_id=wp.job_id,
        job_title=job.title if job else "Agricultural Job",
        crop_type=job.crop_type if job else "Crop",
        worker_id=wp.worker_id,
        worker_name=worker.full_name if worker else "Worker",
        worker_mobile=worker.mobile_number if worker else None,
        worker_village=worker.village if worker else (worker_prof.village if worker_prof else None),
        worker_district=worker.district if worker else (worker_prof.district if worker_prof else None),
        farmer_id=wp.farmer_id,
        farmer_name=farmer.full_name if farmer else "Farmer",
        wage_type=wp.wage_type,
        agreed_rate=wp.agreed_rate,
        units_worked=wp.units_worked,
        days_present=wp.days_present,
        days_absent=wp.days_absent,
        calculation_formula=wp.calculation_formula,
        calculation_details=wp.calculation_details or {},
        payable_amount=wp.payable_amount,
        paid_amount=wp.paid_amount,
        pending_amount=wp.pending_amount,
        payment_status=wp.payment_status,
        latest_payment_date=wp.latest_payment_date,
        payment_method=wp.payment_method,
        transaction_reference=wp.transaction_reference,
        notes=wp.notes,
        transactions=tx_list,
        created_at=wp.created_at,
        updated_at=wp.updated_at
    )


# ---------------------------------------------------------------------------
# 1. GET /api/payments/farmer
# ---------------------------------------------------------------------------
@router.get("/farmer", response_model=List[WagePaymentResponse])
def get_farmer_payments(
    job_id: Optional[int] = None,
    worker_id: Optional[int] = None,
    status: Optional[str] = None,
    current_user: User = Depends(require_roles(["farmer", "admin"])),
    db: Session = Depends(get_db)
):
    """
    Retrieves all wage & payment records for bookings owned by the authenticated farmer.
    Automatically synchronizes calculation from verified attendance.
    Supports filtering by job_id, worker_id, and payment_status.
    """
    # 1. Ensure all confirmed bookings have synced WagePayment records
    bookings_query = db.query(WorkerBooking).filter(
        WorkerBooking.farmer_id == current_user.id,
        WorkerBooking.status.in_(["Confirmed", "In Progress", "Completed"])
    )
    if job_id is not None:
        bookings_query = bookings_query.filter(WorkerBooking.job_id == job_id)
    if worker_id is not None:
        bookings_query = bookings_query.filter(WorkerBooking.worker_id == worker_id)

    bookings = bookings_query.all()
    for b in bookings:
        wage_service.sync_or_create_wage_payment(b, db)

    # 2. Query WagePayment records
    query = db.query(WagePayment).filter(WagePayment.farmer_id == current_user.id)
    if job_id is not None:
        query = query.filter(WagePayment.job_id == job_id)
    if worker_id is not None:
        query = query.filter(WagePayment.worker_id == worker_id)
    if status and isinstance(status, str) and status.strip() and status.upper() != "ALL":
        query = query.filter(WagePayment.payment_status == status.strip().title())

    records = query.order_by(desc(WagePayment.updated_at), desc(WagePayment.id)).all()
    return [serialize_wage_payment(r) for r in records]


# ---------------------------------------------------------------------------
# 2. GET /api/payments/worker
# ---------------------------------------------------------------------------
@router.get("/worker", response_model=List[WagePaymentResponse])
def get_worker_payments(
    status: Optional[str] = None,
    current_user: User = Depends(require_roles(["worker", "admin"])),
    db: Session = Depends(get_db)
):
    """
    Retrieves wage & payment records for the authenticated agricultural worker.
    Workers can inspect calculated wages, paid amounts, and pending balances.
    Read-only: workers cannot alter payment records.
    """
    # Sync worker's active bookings
    bookings = db.query(WorkerBooking).filter(
        WorkerBooking.worker_id == current_user.id,
        WorkerBooking.status.in_(["Confirmed", "In Progress", "Completed"])
    ).all()
    for b in bookings:
        wage_service.sync_or_create_wage_payment(b, db)

    query = db.query(WagePayment).filter(WagePayment.worker_id == current_user.id)
    if status and isinstance(status, str) and status.strip() and status.upper() != "ALL":
        query = query.filter(WagePayment.payment_status == status.strip().title())

    records = query.order_by(desc(WagePayment.updated_at), desc(WagePayment.id)).all()
    return [serialize_wage_payment(r) for r in records]


# ---------------------------------------------------------------------------
# 3. GET /api/payments/summary/farmer
# ---------------------------------------------------------------------------
@router.get("/summary/farmer", response_model=FarmerPaymentSummaryResponse)
def get_farmer_payment_summary(
    job_id: Optional[int] = None,
    current_user: User = Depends(require_roles(["farmer", "admin"])),
    db: Session = Depends(get_db)
):
    """
    Calculates overall payment statistics for the authenticated farmer:
    - Total Bookings
    - Total Payable Amount (Gross)
    - Total Paid Amount (Disbursed)
    - Total Pending Amount (Outstanding)
    - Counts for Paid, Partially Paid, and Pending records.
    """
    # Sync bookings first
    b_query = db.query(WorkerBooking).filter(
        WorkerBooking.farmer_id == current_user.id,
        WorkerBooking.status.in_(["Confirmed", "In Progress", "Completed"])
    )
    if job_id is not None:
        b_query = b_query.filter(WorkerBooking.job_id == job_id)
    for b in b_query.all():
        wage_service.sync_or_create_wage_payment(b, db)

    query = db.query(WagePayment).filter(WagePayment.farmer_id == current_user.id)
    if job_id is not None:
        query = query.filter(WagePayment.job_id == job_id)

    payments = query.all()

    total_payable = sum(p.payable_amount for p in payments)
    total_paid = sum(p.paid_amount for p in payments)
    total_pending = sum(p.pending_amount for p in payments)

    paid_cnt = sum(1 for p in payments if p.payment_status == "Paid")
    partial_cnt = sum(1 for p in payments if p.payment_status == "Partially Paid")
    pending_cnt = sum(1 for p in payments if p.payment_status == "Pending")

    return FarmerPaymentSummaryResponse(
        total_bookings_count=len(payments),
        total_payable_amount=round(total_payable, 2),
        total_paid_amount=round(total_paid, 2),
        total_pending_amount=round(total_pending, 2),
        paid_count=paid_cnt,
        partially_paid_count=partial_cnt,
        pending_count=pending_cnt
    )


# ---------------------------------------------------------------------------
# 4. GET /api/payments/summary/worker
# ---------------------------------------------------------------------------
@router.get("/summary/worker", response_model=WorkerEarningsSummaryResponse)
def get_worker_payment_summary(
    current_user: User = Depends(require_roles(["worker", "admin"])),
    db: Session = Depends(get_db)
):
    """
    Calculates earnings statistics for the authenticated worker:
    - Total Jobs Completed / Worked
    - Total Gross Earnings (Payable based on attendance)
    - Total Paid Amount (Disbursed to worker)
    - Total Pending Amount (Awaiting settlement)
    """
    bookings = db.query(WorkerBooking).filter(
        WorkerBooking.worker_id == current_user.id,
        WorkerBooking.status.in_(["Confirmed", "In Progress", "Completed"])
    ).all()
    for b in bookings:
        wage_service.sync_or_create_wage_payment(b, db)

    payments = db.query(WagePayment).filter(WagePayment.worker_id == current_user.id).all()

    total_earnings = sum(p.payable_amount for p in payments)
    total_paid = sum(p.paid_amount for p in payments)
    total_pending = sum(p.pending_amount for p in payments)

    completed_jobs = sum(1 for p in payments if p.days_present > 0 or p.payment_status == "Paid")
    completed_payments = sum(1 for p in payments if p.payment_status == "Paid")
    pending_payments = sum(1 for p in payments if p.payment_status in ["Pending", "Partially Paid"])

    return WorkerEarningsSummaryResponse(
        total_jobs_completed=completed_jobs,
        total_earnings=round(total_earnings, 2),
        total_paid=round(total_paid, 2),
        total_pending=round(total_pending, 2),
        completed_payments_count=completed_payments,
        pending_payments_count=pending_payments
    )


# ---------------------------------------------------------------------------
# 5. POST /api/payments/calculate
# ---------------------------------------------------------------------------
@router.post("/calculate", response_model=List[WageCalculationBreakdown])
def calculate_wages(
    payload: WageCalculationRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Performs on-demand wage calculations without committing financial transactions.
    Supports calculating for a single booking or all bookings under a job.
    """
    results: List[WageCalculationBreakdown] = []

    if payload.booking_id:
        booking = db.query(WorkerBooking).filter(WorkerBooking.id == payload.booking_id).first()
        if not booking:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Worker booking with ID {payload.booking_id} not found."
            )
        # Check permissions: caller must be the farmer or worker or admin
        if current_user.role != "admin" and booking.farmer_id != current_user.id and booking.worker_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You do not have permission to view wage calculations for this booking."
            )
        calc = wage_service.calculate_wage_for_booking(booking, db)
        results.append(calc)

    elif payload.job_id:
        job = db.query(JobPosting).filter(JobPosting.id == payload.job_id).first()
        if not job:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Job posting with ID {payload.job_id} not found."
            )
        if current_user.role != "admin" and job.farmer_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You can only calculate wages for your own farm jobs."
            )
        bookings = db.query(WorkerBooking).filter(
            WorkerBooking.job_id == job.id,
            WorkerBooking.status.in_(["Confirmed", "In Progress", "Completed"])
        ).all()
        for b in bookings:
            calc = wage_service.calculate_wage_for_booking(b, db)
            results.append(calc)
    else:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Must provide either booking_id or job_id."
        )

    return results


# ---------------------------------------------------------------------------
# 6. POST /api/payments/record
# ---------------------------------------------------------------------------
@router.post("/record", response_model=WagePaymentResponse)
def record_payment(
    payload: PaymentRecordRequest,
    current_user: User = Depends(require_roles(["farmer", "admin"])),
    db: Session = Depends(get_db)
):
    """
    Records an offline settlement payment made by the farmer to the worker.
    Updates paid amount, recalculates pending balance, updates status,
    and logs a persistent payment installment transaction.
    """
    payment_rec = db.query(WagePayment).filter(WagePayment.id == payload.wage_payment_id).first()
    if not payment_rec:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Wage payment record with ID {payload.wage_payment_id} not found."
        )

    # Permission check: farmer must own the job/payment
    if current_user.role != "admin" and payment_rec.farmer_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only record payments for your own farm bookings."
        )

    # Validate payment amount against pending balance
    # If payable is 0 (e.g. absent worker), prevent recording unearned payment
    if payment_rec.payable_amount <= 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot record payment: Calculated payable wage is ₹0.00 (Worker has no verified present attendance)."
        )

    # Allow up to ₹1.00 tolerance for floating point rounding
    if payload.amount > (payment_rec.pending_amount + 1.0):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Payment amount (₹{payload.amount:,.2f}) exceeds remaining pending balance (₹{payment_rec.pending_amount:,.2f})."
        )

    now_utc = datetime.now(timezone.utc)

    # Begin atomic database transaction
    try:
        # Create transaction log
        tx = PaymentTransaction(
            wage_payment_id=payment_rec.id,
            amount=round(payload.amount, 2),
            payment_date=payload.payment_date.strip(),
            payment_method=payload.payment_method,
            transaction_reference=payload.transaction_reference.strip() if payload.transaction_reference else None,
            notes=payload.notes.strip() if payload.notes else None,
            recorded_by_id=current_user.id,
            created_at=now_utc
        )
        db.add(tx)

        # Update WagePayment master record
        new_paid = round(payment_rec.paid_amount + payload.amount, 2)
        payment_rec.paid_amount = new_paid
        payment_rec.pending_amount = max(0.0, round(payment_rec.payable_amount - new_paid, 2))
        payment_rec.latest_payment_date = payload.payment_date.strip()
        payment_rec.payment_method = payload.payment_method
        if payload.transaction_reference:
            payment_rec.transaction_reference = payload.transaction_reference.strip()
        if payload.notes:
            payment_rec.notes = payload.notes.strip()

        # Update status
        if payment_rec.paid_amount >= payment_rec.payable_amount:
            payment_rec.payment_status = "Paid"
        elif payment_rec.paid_amount > 0:
            payment_rec.payment_status = "Partially Paid"
        else:
            payment_rec.payment_status = "Pending"

        payment_rec.updated_at = now_utc

        # Send notification to worker
        job_title = payment_rec.job.title if payment_rec.job else "Agricultural Job"
        worker_notif = ApplicationNotification(
            user_id=payment_rec.worker_id,
            title="Farm Wage Payment Recorded",
            message=f"Farmer {current_user.full_name} recorded a payment of ₹{payload.amount:,.2f} via {payload.payment_method} for '{job_title}'. Remaining Pending: ₹{payment_rec.pending_amount:,.2f}.",
            notification_type="payment_recorded",
            related_job_id=payment_rec.job_id,
            created_at=now_utc
        )
        db.add(worker_notif)

        # Log farmer activity
        worker_name = payment_rec.worker.full_name if payment_rec.worker else "Worker"
        activity = FarmerActivity(
            farmer_id=current_user.id,
            action="Payment Recorded",
            details=f"Paid ₹{payload.amount:,.2f} ({payload.payment_method}) to {worker_name} for '{job_title}'.",
            created_at=now_utc
        )
        db.add(activity)

        db.commit()
        db.refresh(payment_rec)

    except Exception as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to record payment transaction: {str(exc)}"
        )

    return serialize_wage_payment(payment_rec)


# ---------------------------------------------------------------------------
# 7. GET /api/payments/{payment_id}
# ---------------------------------------------------------------------------
@router.get("/{payment_id}", response_model=WagePaymentResponse)
def get_payment_details(
    payment_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Retrieves full details and transaction history for a specific WagePayment record.
    """
    payment_rec = db.query(WagePayment).filter(WagePayment.id == payment_id).first()
    if not payment_rec:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Wage payment record with ID {payment_id} not found."
        )

    # Permission check: must be farmer, worker, or admin
    if current_user.role != "admin" and payment_rec.farmer_id != current_user.id and payment_rec.worker_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to view this payment record."
        )

    return serialize_wage_payment(payment_rec)
