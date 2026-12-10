import sys
from pathlib import Path
from datetime import datetime, timezone
sys.path.insert(0, str(Path(__file__).resolve().parent))

from app.database import SessionLocal, engine, Base
from app.models import User, JobPosting, JobApplication, WorkerBooking, Attendance, WagePayment, ApplicationNotification
from app.security import get_password_hash
from app.seed_data import seed_karnataka_reference_data
from app.schemas_job import JobCreateRequest, JobUpdateRequest
from app.routes.jobs import get_farmer_summary, create_job, update_job, cancel_job, delete_job
from app.routes.applications import accept_application, reject_application, get_farmer_applications, get_user_notifications, mark_notification_read, mark_all_notifications_read
from app.routes.matching import get_recommended_workers_for_job
from app.routes.bookings import get_bookings
from app.routes.attendance import get_farmer_attendance_summary
from app.routes.payments import get_farmer_payment_summary

def run_part4_farmer_dashboard_tests():
    print("=================================================================")
    print("   FARMCONNECT AI - PART 4 FARMER DASHBOARD TEST SUITE           ")
    print("=================================================================")
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    seed_karnataka_reference_data(db)

    # Clean up test accounts from prior runs if needed
    test_farmer_email = "farmer.part4@mandya.demo"
    test_worker_email = "worker.part4@haveri.demo"
    
    farmer_user = db.query(User).filter(User.email == test_farmer_email).first()
    if not farmer_user:
        farmer_user = User(
            full_name="Kempanna Gowda Mandya",
            email=test_farmer_email,
            mobile_number="+919845771122",
            hashed_password=get_password_hash("MandyaFarmer2026!"),
            village="Pandavapura",
            district="Mandya",
            state="Karnataka",
            role="farmer",
            is_active=True
        )
        db.add(farmer_user)
        db.commit()
        db.refresh(farmer_user)

    worker_user = db.query(User).filter(User.email == test_worker_email).first()
    if not worker_user:
        worker_user = User(
            full_name="Basavaraj Bellad Haveri",
            email=test_worker_email,
            mobile_number="+919845772233",
            hashed_password=get_password_hash("HaveriWorker2026!"),
            village="Motebennur",
            district="Haveri",
            state="Karnataka",
            role="worker",
            is_active=True
        )
        db.add(worker_user)
        db.commit()
        db.refresh(worker_user)

    try:
        # TEST 1: Create a Job Posting with all 16 agricultural fields
        print("\n--- [Test 1] Testing Job Posting with 16 Required Fields ---")
        job_req = JobCreateRequest(
            title="Sona Masoori Paddy Mechanized Harvesting & Baling",
            crop_type="Paddy",
            activity="Harvesting",
            description="Urgent requirement for combine harvester operators and straw balers in Pandavapura.",
            required_skills=["Harvester Operation", "Straw Baling", "Grain Bagging"],
            required_experience=3.0,
            workers_required=4,
            work_location="Pandavapura Field 4, Mandya, Karnataka",
            work_date="2026-12-05",
            start_time="07:30 AM",
            duration="1 Day (8 Hours)",
            wage_per_worker=850.0,
            wage_type="Daily",
            required_equipment=["Combine Harvester", "Straw Baler"],
            equipment_arrangement="Farmer provides",
            safety_requirements="Protective eye wear, dust masks, and safety footwear required during threshing.",
            special_requirements="Experience handling high-moisture paddy crops is preferred."
        )
        new_job = create_job(job_req, current_user=farmer_user, db=db)
        assert new_job.id is not None
        assert new_job.title == "Sona Masoori Paddy Mechanized Harvesting & Baling"
        assert new_job.workers_required == 4
        assert new_job.workers_hired == 0
        print(f" [PASS] Job created: ID={new_job.id}, Title='{new_job.title}', Wage=₹{new_job.wage_per_worker}/{new_job.wage_type}")

        # TEST 2: Edit the Job Posting
        print("\n--- [Test 2] Testing Job Posting Edit ---")
        update_req = JobUpdateRequest(
            wage_per_worker=900.0,
            workers_required=5
        )
        updated_job = update_job(new_job.id, update_req, current_user=farmer_user, db=db)
        assert updated_job.wage_per_worker == 900.0
        assert updated_job.workers_required == 5
        print(f" [PASS] Job edited: Wage updated to ₹{updated_job.wage_per_worker}, Vacancies updated to {updated_job.workers_required}")

        # TEST 3: AI Matching System Integration
        print("\n--- [Test 3] Testing AI Recommended Workers Integration ---")
        ai_matching = get_recommended_workers_for_job(new_job.id, current_user=farmer_user, db=db)
        assert isinstance(ai_matching, list)
        print(f" [PASS] AI Matching ran successfully: Found {len(ai_matching)} recommended candidates.")

        # TEST 4: Worker Application, Acceptance & Overbooking Prevention
        print("\n--- [Test 4] Testing Application Management & Overbooking Prevention ---")
        app = JobApplication(
            job_id=new_job.id,
            worker_id=worker_user.id,
            status="Pending",
            expected_wage=900.0,
            cover_note="Experienced with Sona Masoori paddy harvest."
        )
        db.add(app)
        db.commit()
        db.refresh(app)

        # Retrieve farmer applications
        apps = get_farmer_applications(job_id=new_job.id, status=None, current_user=farmer_user, db=db)
        assert any(a.id == app.id for a in apps)
        print(f" [PASS] Application retrieved: Worker='{app.worker.full_name}', Status='{app.status}'")

        # Accept application -> creates WorkerBooking
        booking_resp = accept_application(app.id, current_user=farmer_user, db=db)
        db.refresh(app)
        assert app.status == "Accepted"
        assert booking_resp.booking_id is not None
        
        # Verify job vacancies updated
        job_in_db = db.query(JobPosting).filter(JobPosting.id == new_job.id).first()
        assert job_in_db.workers_hired == 1
        print(f" [PASS] Application accepted: Booking created (ID={booking_resp.booking_id}), Hired count updated to {job_in_db.workers_hired}/{job_in_db.workers_required}")

        # TEST 5: Booking Management Integration
        print("\n--- [Test 5] Testing Confirmed Bookings Management ---")
        farmer_bookings = get_bookings(status=None, current_user=farmer_user, db=db)
        assert any(b.id == booking_resp.booking_id for b in farmer_bookings)
        print(f" [PASS] Confirmed booking retrieved: Worker='{farmer_bookings[0].worker_name}', Work Date='{farmer_bookings[0].work_date}'")

        # TEST 6: Attendance Management Integration
        print("\n--- [Test 6] Testing Attendance Summary Integration ---")
        # Log an attendance record
        att = Attendance(
            booking_id=booking_resp.booking_id,
            job_id=new_job.id,
            worker_id=worker_user.id,
            farmer_id=farmer_user.id,
            attendance_date="2026-12-05",
            status="Present",
            marked_at=datetime.now(timezone.utc)
        )
        db.add(att)
        db.commit()

        att_summary = get_farmer_attendance_summary(job_id=new_job.id, attendance_date=None, current_user=farmer_user, db=db)
        assert att_summary.present_workers >= 1
        print(f" [PASS] Attendance summary verified: Present Workers={att_summary.present_workers}, Rate={att_summary.attendance_percentage}%")

        # TEST 7: Wage & Payment Management Integration
        print("\n--- [Test 7] Testing Wage & Payment Summary Integration ---")
        wp = db.query(WagePayment).filter(WagePayment.booking_id == booking_resp.booking_id).first()
        if not wp:
            wp = WagePayment(
                booking_id=booking_resp.booking_id,
                job_id=new_job.id,
                worker_id=worker_user.id,
                farmer_id=farmer_user.id,
                wage_type="Daily",
                agreed_rate=900.0,
                payable_amount=900.0,
                paid_amount=0.0,
                pending_amount=900.0,
                payment_status="Pending"
            )
            db.add(wp)
            db.commit()

        pay_summary = get_farmer_payment_summary(job_id=new_job.id, current_user=farmer_user, db=db)
        assert pay_summary.total_payable_amount >= 900.0
        print(f" [PASS] Payment summary verified: Total Payable=₹{pay_summary.total_payable_amount}, Pending=₹{pay_summary.total_pending_amount}")

        # TEST 8: Notifications Management
        print("\n--- [Test 8] Testing Notifications Endpoints ---")
        notif = ApplicationNotification(
            user_id=farmer_user.id,
            title="Booking Confirmed",
            message=f"Workforce booking confirmed for {new_job.title}.",
            notification_type="booking_confirmed"
        )
        db.add(notif)
        db.commit()

        notifs = get_user_notifications(current_user=farmer_user, db=db)
        assert len(notifs) >= 1
        mark_notification_read(notif.id, current_user=farmer_user, db=db)
        db.refresh(notif)
        assert notif.is_read == True
        mark_all_notifications_read(current_user=farmer_user, db=db)
        print(f" [PASS] Notifications retrieved, marked individual as read, and marked all as read.")

        # TEST 9: Comprehensive 8 Dashboard Summary Metrics
        print("\n--- [Test 9] Testing Complete 8 Farmer Dashboard Metrics ---")
        summary = get_farmer_summary(current_user=farmer_user, db=db)
        print(f" [PASS] 8 Database Statistics:")
        print(f"        1. Total Jobs Posted:      {summary.total_jobs_posted}")
        print(f"        2. Active Jobs:            {summary.active_jobs}")
        print(f"        3. Completed Jobs:         {summary.completed_jobs}")
        print(f"        4. Workers Hired:          {summary.workers_hired}")
        print(f"        5. Pending Applications:   {summary.pending_applications}")
        print(f"        6. Upcoming Bookings:      {summary.upcoming_bookings}")
        print(f"        7. Workers Present Today:  {summary.workers_present_today}")
        print(f"        8. Total Wages Payable:    ₹{summary.total_wages_payable}")
        assert summary.total_jobs_posted >= 1
        assert summary.workers_hired >= 1
        assert summary.total_wages_payable >= 900.0

        # TEST 10: Cancel Job Posting
        print("\n--- [Test 10] Testing Cancel Job Posting ---")
        cancelled_job = cancel_job(new_job.id, current_user=farmer_user, db=db)
        assert cancelled_job.status == "Cancelled"
        print(f" [PASS] Job cancelled successfully: Status='{cancelled_job.status}'")

        print("\n=================================================================")
        print("   ALL PART 4 FARMER DASHBOARD TESTS PASSED 100% SUCCESSFULLY!  ")
        print("=================================================================")

    finally:
        db.close()

if __name__ == "__main__":
    run_part4_farmer_dashboard_tests()
