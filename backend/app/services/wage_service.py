import re
from typing import Dict, Any, Optional, List
from datetime import datetime, timezone
from sqlalchemy.orm import Session

from app.models import (
    WorkerBooking, 
    JobPosting, 
    Attendance, 
    WagePayment, 
    User
)
from app.schemas_payment import WageCalculationBreakdown


def parse_duration_hours(duration_str: Optional[str]) -> float:
    """
    Parses working hours from duration string (e.g. '8 Hours', '4 Hours', '1 Day').
    Default standard agricultural workday is 8.0 hours.
    """
    if not duration_str:
        return 8.0
    
    clean = duration_str.strip().lower()
    
    # Check for direct hour specification
    hours_match = re.search(r'(\d+(?:\.\d+)?)\s*(?:hours?|hrs?)', clean)
    if hours_match:
        return float(hours_match.group(1))
    
    # Check for days specification (1 day = 8 hrs)
    days_match = re.search(r'(\d+(?:\.\d+)?)\s*(?:days?)', clean)
    if days_match:
        return 8.0
        
    return 8.0


def parse_expected_days_from_duration(duration_str: Optional[str]) -> int:
    """
    Parses expected duration in days from string (e.g. '2 Days' -> 2, '1 Day' -> 1).
    Default is 1 day.
    """
    if not duration_str:
        return 1
    clean = duration_str.strip().lower()
    days_match = re.search(r'(\d+)\s*(?:days?)', clean)
    if days_match:
        return max(1, int(days_match.group(1)))
    return 1


class WageCalculationService:
    @staticmethod
    def calculate_wage_for_booking(booking: WorkerBooking, db: Session) -> WageCalculationBreakdown:
        """
        Calculates wage based on verified attendance records and agreed wage type.
        Supports:
        - Daily: agreed_rate * days_present
        - Hourly: agreed_rate * (days_present * hours_per_day)
        - Per-job / Fixed: full rate if completed, pro-rated if partially attended, 0 if absent
        
        Rules:
        - Do not calculate wages for absent workers (0 pay).
        - Do not assume full day payment if attendance is missing.
        - Produces transparent human-readable formula.
        """
        job = booking.job
        worker = booking.worker
        worker_name = worker.full_name if worker else "Worker"
        job_title = job.title if job else "Agricultural Job"

        # Fetch attendance records for this booking
        attendances = db.query(Attendance).filter(Attendance.booking_id == booking.id).all()
        
        days_present = sum(1 for a in attendances if a.status == "Present")
        days_absent = sum(1 for a in attendances if a.status == "Absent")
        days_pending = sum(1 for a in attendances if a.status == "Pending")
        
        present_dates = [a.attendance_date for a in attendances if a.status == "Present"]
        absent_dates = [a.attendance_date for a in attendances if a.status == "Absent"]

        rate = float(booking.agreed_wage or (job.wage_per_worker if job else 0.0))
        raw_wage_type = (booking.wage_type or (job.wage_type if job else "Daily")).strip().capitalize()
        
        # Normalize wage type
        if "HOUR" in raw_wage_type.upper():
            wage_type = "Hourly"
        elif "FIXED" in raw_wage_type.upper() or "JOB" in raw_wage_type.upper() or "PER-JOB" in raw_wage_type.upper():
            wage_type = "Per-job"
        else:
            wage_type = "Daily"

        units_worked = 0.0
        payable_amount = 0.0
        formula = ""
        details: Dict[str, Any] = {
            "rate": rate,
            "wage_type": wage_type,
            "days_present": days_present,
            "days_absent": days_absent,
            "days_pending": days_pending,
            "present_dates": present_dates,
            "absent_dates": absent_dates
        }

        # ----------------------------------------------------
        # 1. DAILY WAGE
        # ----------------------------------------------------
        if wage_type == "Daily":
            units_worked = float(days_present)
            details["units_label"] = "Days"
            if days_present == 0:
                payable_amount = 0.0
                if days_absent > 0:
                    formula = f"0 Days Present × ₹{rate:,.2f}/Day = ₹0.00 ({days_absent} absence(s) recorded; no wage payable)"
                else:
                    formula = f"0 Days Present × ₹{rate:,.2f}/Day = ₹0.00 (Pending attendance roll-call)"
            else:
                payable_amount = round(days_present * rate, 2)
                formula = f"{days_present} Day(s) Present × ₹{rate:,.2f}/Day = ₹{payable_amount:,.2f}"

        # ----------------------------------------------------
        # 2. HOURLY WAGE
        # ----------------------------------------------------
        elif wage_type == "Hourly":
            hours_per_day = parse_duration_hours(booking.duration or (job.duration if job else None))
            total_hours = round(days_present * hours_per_day, 1)
            units_worked = total_hours
            details["units_label"] = "Hours"
            details["hours_per_day"] = hours_per_day
            details["total_hours"] = total_hours

            if days_present == 0:
                payable_amount = 0.0
                if days_absent > 0:
                    formula = f"0 Hours Worked (0 days present, {days_absent} absent) × ₹{rate:,.2f}/Hr = ₹0.00"
                else:
                    formula = f"0 Hours Worked × ₹{rate:,.2f}/Hr = ₹0.00 (Attendance pending)"
            else:
                payable_amount = round(total_hours * rate, 2)
                formula = f"{total_hours:g} Hours Worked ({days_present} day(s) × {hours_per_day:g}h) × ₹{rate:,.2f}/Hr = ₹{payable_amount:,.2f}"

        # ----------------------------------------------------
        # 3. PER-JOB / FIXED WAGE
        # ----------------------------------------------------
        elif wage_type == "Per-job":
            expected_days = parse_expected_days_from_duration(job.duration if job else None)
            details["units_label"] = "Jobs / Shards"
            details["expected_days"] = expected_days

            if days_present == 0:
                units_worked = 0.0
                payable_amount = 0.0
                formula = f"0 Days Present = ₹0.00 (Absent workers receive zero per-job wage; {days_absent} absence(s))"
            else:
                is_fully_completed = (
                    days_present >= expected_days or 
                    booking.status == "Completed" or 
                    (job and job.status == "Completed")
                )
                if is_fully_completed:
                    units_worked = 1.0
                    payable_amount = round(rate, 2)
                    formula = f"Full Job Completed ({days_present}/{expected_days} days present) = ₹{payable_amount:,.2f}"
                else:
                    ratio = min(1.0, days_present / expected_days)
                    units_worked = round(ratio, 2)
                    payable_amount = round(ratio * rate, 2)
                    formula = f"Pro-rated Per-Job ({days_present}/{expected_days} days attended) × ₹{rate:,.2f} = ₹{payable_amount:,.2f}"

        details["payable_amount"] = payable_amount

        return WageCalculationBreakdown(
            booking_id=booking.id,
            worker_id=booking.worker_id,
            worker_name=worker_name,
            job_id=booking.job_id,
            job_title=job_title,
            wage_type=wage_type,
            agreed_rate=rate,
            days_present=days_present,
            days_absent=days_absent,
            units_worked=units_worked,
            payable_amount=payable_amount,
            calculation_formula=formula,
            calculation_details=details
        )

    @staticmethod
    def sync_or_create_wage_payment(booking: WorkerBooking, db: Session) -> WagePayment:
        """
        Synchronizes or creates the WagePayment record for a booking.
        Calculates latest payable amount based on verified attendance,
        recalculates pending amount, and updates payment status.
        """
        calc = WageCalculationService.calculate_wage_for_booking(booking, db)
        now_utc = datetime.now(timezone.utc)

        existing = db.query(WagePayment).filter(WagePayment.booking_id == booking.id).first()

        if existing:
            existing.units_worked = calc.units_worked
            existing.days_present = calc.days_present
            existing.days_absent = calc.days_absent
            existing.agreed_rate = calc.agreed_rate
            existing.wage_type = calc.wage_type
            existing.calculation_formula = calc.calculation_formula
            existing.calculation_details = calc.calculation_details
            existing.payable_amount = calc.payable_amount

            # Recalculate pending amount
            pending = max(0.0, round(calc.payable_amount - existing.paid_amount, 2))
            existing.pending_amount = pending

            # Update status automatically
            if existing.paid_amount >= existing.payable_amount and existing.payable_amount > 0:
                existing.payment_status = "Paid"
            elif existing.paid_amount > 0:
                existing.payment_status = "Partially Paid"
            else:
                existing.payment_status = "Pending"

            existing.updated_at = now_utc
            payment_rec = existing
        else:
            payment_rec = WagePayment(
                booking_id=booking.id,
                job_id=booking.job_id,
                worker_id=booking.worker_id,
                farmer_id=booking.farmer_id,
                wage_type=calc.wage_type,
                agreed_rate=calc.agreed_rate,
                units_worked=calc.units_worked,
                days_present=calc.days_present,
                days_absent=calc.days_absent,
                calculation_formula=calc.calculation_formula,
                calculation_details=calc.calculation_details,
                payable_amount=calc.payable_amount,
                paid_amount=0.0,
                pending_amount=calc.payable_amount,
                payment_status="Pending",
                created_at=now_utc,
                updated_at=now_utc
            )
            db.add(payment_rec)

        db.commit()
        db.refresh(payment_rec)
        return payment_rec


wage_service = WageCalculationService()
