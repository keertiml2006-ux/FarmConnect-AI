import os
import sys
from datetime import datetime, timezone

# Ensure backend root is on sys.path
sys.path.insert(0, os.path.abspath(os.path.dirname(__file__)))

from fastapi import HTTPException
from app.database import Base, engine, SessionLocal
from app.models import (
    User, 
    FarmerProfile, 
    WorkerProfile, 
    JobPosting, 
    JobApplication, 
    WorkerBooking, 
    Attendance,
    WagePayment,
    PaymentTransaction,
    ApplicationNotification
)
from app.security import get_password_hash
from app.services.wage_service import wage_service
from app.routes.payments import (
    get_farmer_payments,
    get_worker_payments,
    get_farmer_payment_summary,
    get_worker_payment_summary,
    calculate_wages,
    record_payment,
    get_payment_details
)
from app.schemas_payment import (
    WageCalculationRequest,
    PaymentRecordRequest
)
from app.routes.attendance import mark_worker_attendance
from app.schemas_attendance import AttendanceMarkRequest


def run_phase8_payments_test():
    print("=================================================================")
    print("   FARMCONNECT AI - PHASE 8 WAGE & PAYMENT MANAGEMENT TEST SUITE ")
    print("=================================================================")

    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        # -------------------------------------------------------------
        # STEP 1: Setup Test Farmer & Test Workers
        # -------------------------------------------------------------
        print("\n--- [Step 1] Setting up Test Farmer and Workers ---")
        farmer = db.query(User).filter(User.email == "farmer_wage@farmconnect.ai").first()
        if not farmer:
            farmer = User(
                full_name="Somanna Gowda",
                email="farmer_wage@farmconnect.ai",
                mobile_number="9845110099",
                hashed_password=get_password_hash("Farmer@1234"),
                village="Maddur",
                district="Mandya",
                state="Karnataka",
                role="farmer",
                is_active=True
            )
            db.add(farmer)
            db.commit()
            db.refresh(farmer)
            print(f"Created Test Farmer: {farmer.full_name} (ID: {farmer.id})")
        else:
            print(f"Found Existing Test Farmer: {farmer.full_name} (ID: {farmer.id})")

        other_farmer = db.query(User).filter(User.email == "other_farmer_wage@farmconnect.ai").first()
        if not other_farmer:
            other_farmer = User(
                full_name="Nagaraj Patil",
                email="other_farmer_wage@farmconnect.ai",
                mobile_number="9845110088",
                hashed_password=get_password_hash("Farmer@1234"),
                village="Hassan Rural",
                district="Hassan",
                state="Karnataka",
                role="farmer",
                is_active=True
            )
            db.add(other_farmer)
            db.commit()
            db.refresh(other_farmer)

        # Worker 1: Daily Wage Worker
        worker1 = db.query(User).filter(User.email == "worker_daily@farmconnect.ai").first()
        if not worker1:
            worker1 = User(
                full_name="Mahadevappa",
                email="worker_daily@farmconnect.ai",
                mobile_number="9845220011",
                hashed_password=get_password_hash("Worker@1234"),
                village="Maddur",
                district="Mandya",
                state="Karnataka",
                role="worker",
                is_active=True
            )
            db.add(worker1)
            db.commit()
            db.refresh(worker1)

            w1_p = WorkerProfile(
                user_id=worker1.id,
                name=worker1.full_name,
                village=worker1.village,
                district=worker1.district,
                mobile_number=worker1.mobile_number,
                years_of_experience=4.0
            )
            db.add(w1_p)
            db.commit()

        # Worker 2: Hourly Wage Worker
        worker2 = db.query(User).filter(User.email == "worker_hourly@farmconnect.ai").first()
        if not worker2:
            worker2 = User(
                full_name="Sharanappa",
                email="worker_hourly@farmconnect.ai",
                mobile_number="9845220022",
                hashed_password=get_password_hash("Worker@1234"),
                village="Pandavapura",
                district="Mandya",
                state="Karnataka",
                role="worker",
                is_active=True
            )
            db.add(worker2)
            db.commit()
            db.refresh(worker2)

            w2_p = WorkerProfile(
                user_id=worker2.id,
                name=worker2.full_name,
                village=worker2.village,
                district=worker2.district,
                mobile_number=worker2.mobile_number,
                years_of_experience=3.0
            )
            db.add(w2_p)
            db.commit()

        # Worker 3: Per-Job Fixed Wage Worker
        worker3 = db.query(User).filter(User.email == "worker_fixed@farmconnect.ai").first()
        if not worker3:
            worker3 = User(
                full_name="Eshwarappa",
                email="worker_fixed@farmconnect.ai",
                mobile_number="9845220033",
                hashed_password=get_password_hash("Worker@1234"),
                village="Srirangapatna",
                district="Mandya",
                state="Karnataka",
                role="worker",
                is_active=True
            )
            db.add(worker3)
            db.commit()
            db.refresh(worker3)

            w3_p = WorkerProfile(
                user_id=worker3.id,
                name=worker3.full_name,
                village=worker3.village,
                district=worker3.district,
                mobile_number=worker3.mobile_number,
                years_of_experience=5.0
            )
            db.add(w3_p)
            db.commit()

        # -------------------------------------------------------------
        # STEP 2: Setup Jobs and Bookings with Different Wage Types
        # -------------------------------------------------------------
        print("\n--- [Step 2] Setting up Farm Jobs and Confirmed Bookings ---")
        
        # Job A: Daily Wage Job (₹650 / Day)
        job_daily = db.query(JobPosting).filter(
            JobPosting.farmer_id == farmer.id,
            JobPosting.title == "Paddy Transplanting Daily Wage Shift"
        ).first()
        if not job_daily:
            job_daily = JobPosting(
                farmer_id=farmer.id,
                title="Paddy Transplanting Daily Wage Shift",
                crop_type="Paddy",
                activity="Transplanting",
                description="Manual transplanting in Mandya paddy field",
                workers_required=2,
                workers_hired=1,
                work_location="Maddur Green Plot",
                work_date="2026-12-01",
                start_time="07:30 AM",
                duration="3 Days",
                wage_per_worker=650.0,
                wage_type="Daily",
                status="In Progress"
            )
            db.add(job_daily)
            db.commit()
            db.refresh(job_daily)

        # Booking A for Worker 1 on Job A
        b1_app = db.query(JobApplication).filter(JobApplication.job_id == job_daily.id, JobApplication.worker_id == worker1.id).first()
        if not b1_app:
            b1_app = JobApplication(job_id=job_daily.id, worker_id=worker1.id, status="Accepted", expected_wage=650.0)
            db.add(b1_app)
            db.commit()
            db.refresh(b1_app)

        booking1 = db.query(WorkerBooking).filter(WorkerBooking.application_id == b1_app.id).first()
        if not booking1:
            booking1 = WorkerBooking(
                job_id=job_daily.id,
                application_id=b1_app.id,
                farmer_id=farmer.id,
                worker_id=worker1.id,
                agreed_wage=650.0,
                wage_type="Daily",
                work_date="2026-12-01",
                duration="3 Days",
                work_location=job_daily.work_location,
                status="Confirmed"
            )
            db.add(booking1)
            db.commit()
            db.refresh(booking1)
            print(f"Created Daily Wage Booking (ID: {booking1.id}): {worker1.full_name} @ ₹650/Day")

        # Job B: Hourly Wage Job (₹100 / Hour, 8 Hours per day)
        job_hourly = db.query(JobPosting).filter(
            JobPosting.farmer_id == farmer.id,
            JobPosting.title == "Sugarcane Tractor Operator Hourly"
        ).first()
        if not job_hourly:
            job_hourly = JobPosting(
                farmer_id=farmer.id,
                title="Sugarcane Tractor Operator Hourly",
                crop_type="Sugarcane",
                activity="Ploughing",
                description="Tractor ploughing paid on hourly basis",
                workers_required=1,
                workers_hired=1,
                work_location="Pandavapura Plot",
                work_date="2026-12-02",
                start_time="08:00 AM",
                duration="8 Hours",
                wage_per_worker=100.0,
                wage_type="Hourly",
                status="In Progress"
            )
            db.add(job_hourly)
            db.commit()
            db.refresh(job_hourly)

        b2_app = db.query(JobApplication).filter(JobApplication.job_id == job_hourly.id, JobApplication.worker_id == worker2.id).first()
        if not b2_app:
            b2_app = JobApplication(job_id=job_hourly.id, worker_id=worker2.id, status="Accepted", expected_wage=100.0)
            db.add(b2_app)
            db.commit()
            db.refresh(b2_app)

        booking2 = db.query(WorkerBooking).filter(WorkerBooking.application_id == b2_app.id).first()
        if not booking2:
            booking2 = WorkerBooking(
                job_id=job_hourly.id,
                application_id=b2_app.id,
                farmer_id=farmer.id,
                worker_id=worker2.id,
                agreed_wage=100.0,
                wage_type="Hourly",
                work_date="2026-12-02",
                duration="8 Hours",
                work_location=job_hourly.work_location,
                status="Confirmed"
            )
            db.add(booking2)
            db.commit()
            db.refresh(booking2)
            print(f"Created Hourly Wage Booking (ID: {booking2.id}): {worker2.full_name} @ ₹100/Hour")

        # Job C: Fixed / Per-Job Wage Job (₹3,000 Per-job, 2 Days)
        job_fixed = db.query(JobPosting).filter(
            JobPosting.farmer_id == farmer.id,
            JobPosting.title == "Coconut Harvesting Fixed Contract"
        ).first()
        if not job_fixed:
            job_fixed = JobPosting(
                farmer_id=farmer.id,
                title="Coconut Harvesting Fixed Contract",
                crop_type="Coconut",
                activity="Harvesting",
                description="Coconut plucking contract for 50 trees over 2 days",
                workers_required=1,
                workers_hired=1,
                work_location="Srirangapatna Grove",
                work_date="2026-12-03",
                start_time="07:00 AM",
                duration="2 Days",
                wage_per_worker=3000.0,
                wage_type="Per-job",
                status="In Progress"
            )
            db.add(job_fixed)
            db.commit()
            db.refresh(job_fixed)

        b3_app = db.query(JobApplication).filter(JobApplication.job_id == job_fixed.id, JobApplication.worker_id == worker3.id).first()
        if not b3_app:
            b3_app = JobApplication(job_id=job_fixed.id, worker_id=worker3.id, status="Accepted", expected_wage=3000.0)
            db.add(b3_app)
            db.commit()
            db.refresh(b3_app)

        booking3 = db.query(WorkerBooking).filter(WorkerBooking.application_id == b3_app.id).first()
        if not booking3:
            booking3 = WorkerBooking(
                job_id=job_fixed.id,
                application_id=b3_app.id,
                farmer_id=farmer.id,
                worker_id=worker3.id,
                agreed_wage=3000.0,
                wage_type="Per-job",
                work_date="2026-12-03",
                duration="2 Days",
                work_location=job_fixed.work_location,
                status="Confirmed"
            )
            db.add(booking3)
            db.commit()
            db.refresh(booking3)
            print(f"Created Per-Job Fixed Booking (ID: {booking3.id}): {worker3.full_name} @ ₹3000/Per-job")

        # -------------------------------------------------------------
        # STEP 3: Setup Verified Attendance Records
        # -------------------------------------------------------------
        print("\n--- [Step 3] Logging Verified Attendance Records ---")
        
        # Clean existing test attendances for these bookings to have a fresh state
        db.query(Attendance).filter(Attendance.booking_id.in_([booking1.id, booking2.id, booking3.id])).delete(synchronize_session=False)
        db.commit()

        # Worker 1: 2 Days Present, 1 Day Absent
        mark_worker_attendance(AttendanceMarkRequest(booking_id=booking1.id, attendance_date="2026-12-01", status="Present"), current_user=farmer, db=db)
        mark_worker_attendance(AttendanceMarkRequest(booking_id=booking1.id, attendance_date="2026-12-02", status="Present"), current_user=farmer, db=db)
        mark_worker_attendance(AttendanceMarkRequest(booking_id=booking1.id, attendance_date="2026-12-03", status="Absent", remarks="Personal leave"), current_user=farmer, db=db)
        print("Logged Worker 1 Attendance: 2 Days Present, 1 Day Absent")

        # Worker 2: 1 Day Present (8 Hours)
        mark_worker_attendance(AttendanceMarkRequest(booking_id=booking2.id, attendance_date="2026-12-02", status="Present"), current_user=farmer, db=db)
        print("Logged Worker 2 Attendance: 1 Day Present (8 hours scheduled)")

        # Worker 3: 1 Day Present (out of 2 expected days) -> Pro-rated test
        mark_worker_attendance(AttendanceMarkRequest(booking_id=booking3.id, attendance_date="2026-12-03", status="Present"), current_user=farmer, db=db)
        print("Logged Worker 3 Attendance: 1 Day Present (out of 2 expected days)")

        # -------------------------------------------------------------
        # STEP 4: Test Wage Calculations (Daily, Hourly, Fixed, Absent)
        # -------------------------------------------------------------
        print("\n--- [Step 4] Testing Wage Calculations across Wage Types ---")
        
        # 1. Daily Wage Test: 2 present * 650 = 1,300 (absent day excluded!)
        calc1 = wage_service.calculate_wage_for_booking(booking1, db)
        print(f"Worker 1 (Daily): Days Present={calc1.days_present}, Absent={calc1.days_absent}")
        print(f"  Formula: '{calc1.calculation_formula}'")
        print(f"  Payable: ₹{calc1.payable_amount:,.2f}")
        assert calc1.days_present == 2
        assert calc1.days_absent == 1
        assert calc1.payable_amount == 1300.0, f"Expected 1300.0, got {calc1.payable_amount}"
        print(" [PASS] Daily wage calculation verified (absent day correctly excluded from pay).")

        # 2. Hourly Wage Test: 1 day * 8 hrs * 100 = 800.0
        calc2 = wage_service.calculate_wage_for_booking(booking2, db)
        print(f"Worker 2 (Hourly): Hours={calc2.units_worked}")
        print(f"  Formula: '{calc2.calculation_formula}'")
        print(f"  Payable: ₹{calc2.payable_amount:,.2f}")
        assert calc2.units_worked == 8.0
        assert calc2.payable_amount == 800.0, f"Expected 800.0, got {calc2.payable_amount}"
        print(" [PASS] Hourly wage calculation verified.")

        # 3. Per-Job Pro-rated Test: 1/2 days attended * 3000 = 1,500.0
        calc3 = wage_service.calculate_wage_for_booking(booking3, db)
        print(f"Worker 3 (Per-Job Pro-rated): Days={calc3.days_present}/2")
        print(f"  Formula: '{calc3.calculation_formula}'")
        print(f"  Payable: ₹{calc3.payable_amount:,.2f}")
        assert calc3.payable_amount == 1500.0, f"Expected 1500.0, got {calc3.payable_amount}"
        print(" [PASS] Per-job pro-rated calculation verified.")

        # 4. Strict Absent Worker Test: Worker with 0 present days receives ₹0.00
        # Temporarily mark worker 1 absent on all days
        mark_worker_attendance(AttendanceMarkRequest(booking_id=booking1.id, attendance_date="2026-12-01", status="Absent"), current_user=farmer, db=db)
        mark_worker_attendance(AttendanceMarkRequest(booking_id=booking1.id, attendance_date="2026-12-02", status="Absent"), current_user=farmer, db=db)
        calc_absent = wage_service.calculate_wage_for_booking(booking1, db)
        print(f"Absent Worker Test: Present={calc_absent.days_present}, Absent={calc_absent.days_absent} -> Payable: ₹{calc_absent.payable_amount}")
        assert calc_absent.payable_amount == 0.0, "Worker with zero present days must have ₹0.00 payable wage"
        assert "no wage payable" in calc_absent.calculation_formula.lower() or "0 days present" in calc_absent.calculation_formula.lower()
        print(" [PASS] Absent worker strictly receives zero wage.")

        # Restore Worker 1 attendance to 2 present, 1 absent
        mark_worker_attendance(AttendanceMarkRequest(booking_id=booking1.id, attendance_date="2026-12-01", status="Present"), current_user=farmer, db=db)
        mark_worker_attendance(AttendanceMarkRequest(booking_id=booking1.id, attendance_date="2026-12-02", status="Present"), current_user=farmer, db=db)

        # -------------------------------------------------------------
        # STEP 5: Test Synchronized WagePayment Records
        # -------------------------------------------------------------
        print("\n--- [Step 5] Testing WagePayment Master Record Synchronization ---")
        # Ensure clean state for payment tests
        existing_wps = db.query(WagePayment).filter(WagePayment.booking_id.in_([booking1.id, booking2.id, booking3.id])).all()
        for wp in existing_wps:
            db.delete(wp)
        db.commit()

        wp1 = wage_service.sync_or_create_wage_payment(booking1, db)
        assert wp1.payable_amount == 1300.0
        assert wp1.payment_status == "Pending"
        assert wp1.pending_amount == 1300.0
        assert wp1.paid_amount == 0.0
        print(f"Synchronized WagePayment 1: Payable=₹{wp1.payable_amount}, Paid=₹{wp1.paid_amount}, Pending=₹{wp1.pending_amount}, Status={wp1.payment_status}")
        print(" [PASS] WagePayment synchronization verified.")

        # -------------------------------------------------------------
        # STEP 6: Test Partial and Full Payment Recording
        # -------------------------------------------------------------
        print("\n--- [Step 6] Testing Payment Recording (Partial & Full Settlement) ---")
        
        # 1. Record Partial Payment: ₹800 out of ₹1,300
        pay1_req = PaymentRecordRequest(
            wage_payment_id=wp1.id,
            amount=800.0,
            payment_date="2026-12-04",
            payment_method="UPI",
            transaction_reference="UPI/20261204/88992211",
            notes="Partial advance for first 2 days"
        )
        rec1 = record_payment(pay1_req, current_user=farmer, db=db)
        print(f"Recorded Partial Payment: Paid=₹{rec1.paid_amount}, Pending=₹{rec1.pending_amount}, Status={rec1.payment_status}")
        assert rec1.paid_amount == 800.0
        assert rec1.pending_amount == 500.0
        assert rec1.payment_status == "Partially Paid"
        assert len(rec1.transactions) == 1
        assert rec1.transactions[0].payment_method == "UPI"
        print(" [PASS] Partial payment recorded and status transitioned to 'Partially Paid'.")

        # 2. Overpayment Protection: Attempting to pay ₹700 when only ₹500 is pending
        try:
            overpay_req = PaymentRecordRequest(
                wage_payment_id=wp1.id,
                amount=700.0,
                payment_date="2026-12-05",
                payment_method="Cash"
            )
            record_payment(overpay_req, current_user=farmer, db=db)
            assert False, "Overpayment should raise HTTPException 400"
        except HTTPException as he:
            print(f"Overpayment correctly rejected: Status {he.status_code}, Detail: '{he.detail}'")
            assert he.status_code == 400
            print(" [PASS] Overpayment attempt prevented.")

        # 3. Record Remaining Balance Settlement: ₹500
        pay2_req = PaymentRecordRequest(
            wage_payment_id=wp1.id,
            amount=500.0,
            payment_date="2026-12-05",
            payment_method="Cash",
            transaction_reference="CASH-VOUCHER-042",
            notes="Final cash settlement"
        )
        rec2 = record_payment(pay2_req, current_user=farmer, db=db)
        print(f"Recorded Final Settlement: Paid=₹{rec2.paid_amount}, Pending=₹{rec2.pending_amount}, Status={rec2.payment_status}")
        assert rec2.paid_amount == 1300.0
        assert rec2.pending_amount == 0.0
        assert rec2.payment_status == "Paid"
        assert len(rec2.transactions) == 2
        print(" [PASS] Final settlement recorded and status transitioned to 'Paid'.")

        # Check notification dispatched to worker
        notif = db.query(ApplicationNotification).filter(
            ApplicationNotification.user_id == worker1.id,
            ApplicationNotification.notification_type == "payment_recorded"
        ).first()
        assert notif is not None, "Notification must be sent to worker on payment"
        print(f"Worker Notification Verified: '{notif.title}' - '{notif.message[:65]}...'")

        # -------------------------------------------------------------
        # STEP 7: Test Authorization Restrictions
        # -------------------------------------------------------------
        print("\n--- [Step 7] Testing Role-based Access & Authorization ---")
        
        # Non-owner farmer cannot record payment
        try:
            record_payment(
                PaymentRecordRequest(wage_payment_id=wp1.id, amount=100.0, payment_date="2026-12-05", payment_method="Cash"),
                current_user=other_farmer,
                db=db
            )
            assert False, "Non-owner farmer should receive 403 Forbidden"
        except HTTPException as he:
            assert he.status_code == 403
            print(" [PASS] Unauthorized farmer blocked with 403 Forbidden.")

        # Worker cannot record payment (role restriction)
        try:
            record_payment(
                PaymentRecordRequest(wage_payment_id=wp1.id, amount=100.0, payment_date="2026-12-05", payment_method="Cash"),
                current_user=worker1,
                db=db
            )
            assert False, "Worker should not be allowed to record payment"
        except HTTPException as he:
            assert he.status_code == 403
            print(" [PASS] Worker blocked from modifying/recording payments.")

        # -------------------------------------------------------------
        # STEP 8: Test Payment Summary Endpoints
        # -------------------------------------------------------------
        print("\n--- [Step 8] Testing Payment Summaries for Farmer and Worker ---")
        
        farmer_summary = get_farmer_payment_summary(current_user=farmer, db=db)
        print(f"Farmer Summary: Total Bookings={farmer_summary.total_bookings_count}, Payable=₹{farmer_summary.total_payable_amount}, "
              f"Paid=₹{farmer_summary.total_paid_amount}, Pending=₹{farmer_summary.total_pending_amount}")
        assert farmer_summary.total_payable_amount >= 1300.0
        assert farmer_summary.total_paid_amount >= 1300.0
        print(" [PASS] Farmer payment summary metrics verified.")

        worker_summary = get_worker_payment_summary(current_user=worker1, db=db)
        print(f"Worker 1 Summary: Total Earnings=₹{worker_summary.total_earnings}, Paid=₹{worker_summary.total_paid}, "
              f"Pending=₹{worker_summary.total_pending}, Completed Payments={worker_summary.completed_payments_count}")
        assert worker_summary.total_earnings == 1300.0
        assert worker_summary.total_paid == 1300.0
        assert worker_summary.total_pending == 0.0
        assert worker_summary.completed_payments_count >= 1
        print(" [PASS] Worker earnings summary verified.")

        # -------------------------------------------------------------
        # STEP 9: Test Worker Payments List Endpoint
        # -------------------------------------------------------------
        print("\n--- [Step 9] Testing Worker Payments History Endpoint ---")
        w_payments = get_worker_payments(current_user=worker1, db=db)
        assert len(w_payments) >= 1
        assert w_payments[0].worker_id == worker1.id
        print(f"Worker 1 retrieved {len(w_payments)} payment record(s).")
        print(" [PASS] Worker payment history endpoint verified.")

        print("\n=================================================================")
        print("   ALL PHASE 8 WAGE & PAYMENT TESTS PASSED SUCCESSFULLY!        ")
        print("=================================================================")

    finally:
        db.close()


if __name__ == "__main__":
    run_phase8_payments_test()
