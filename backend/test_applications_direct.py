import os
import sys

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
    ApplicationNotification
)
from app.security import get_password_hash
from app.routes.jobs import create_job, get_jobs, get_job_by_id
from app.schemas_job import JobCreateRequest
from app.routes.applications import (
    apply_for_job,
    get_worker_applications,
    get_farmer_applications,
    get_application_by_id,
    accept_application,
    reject_application,
    withdraw_application
)
from app.schemas_application import ApplicationCreateRequest
from app.routes.bookings import (
    get_bookings,
    get_booking_by_id,
    complete_booking,
    cancel_booking
)
from app.routes.dashboard import get_worker_dashboard_summary

def run_phase5_applications_test():
    print("=================================================================")
    print("   FARMCONNECT AI - PHASE 5 WORKER DASHBOARD & APPLICATIONS TEST ")
    print("=================================================================")

    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        # 1. Setup Test Farmer
        farmer = db.query(User).filter(User.email == "farmer_phase5@farmconnect.ai").first()
        if not farmer:
            farmer = User(
                full_name="Channappa Heggade",
                email="farmer_phase5@farmconnect.ai",
                mobile_number="9845112233",
                hashed_password=get_password_hash("Farmer@1234"),
                village="Mandya Rural",
                district="Mandya",
                state="Karnataka",
                role="farmer",
                is_active=True
            )
            db.add(farmer)
            db.commit()
            db.refresh(farmer)
            print(f"[1] Created Test Farmer: {farmer.full_name} (ID: {farmer.id})")
        else:
            print(f"[1] Found Existing Test Farmer: {farmer.full_name} (ID: {farmer.id})")

        # 2. Setup Test Worker 1
        worker1 = db.query(User).filter(User.email == "worker1_phase5@farmconnect.ai").first()
        if not worker1:
            worker1 = User(
                full_name="Manjunatha Nayak",
                email="worker1_phase5@farmconnect.ai",
                mobile_number="9845223344",
                hashed_password=get_password_hash("Worker@1234"),
                village="Pandavapura",
                district="Mandya",
                state="Karnataka",
                role="worker",
                is_active=True
            )
            db.add(worker1)
            db.commit()
            db.refresh(worker1)

            # Profile for worker 1
            w1_profile = WorkerProfile(
                user_id=worker1.id,
                name=worker1.full_name,
                mobile_number=worker1.mobile_number,
                village=worker1.village,
                district=worker1.district,
                state="Karnataka",
                years_of_experience=4.0
            )
            db.add(w1_profile)
            db.commit()
            print(f"[2] Created Test Worker 1: {worker1.full_name} (ID: {worker1.id})")
        else:
            print(f"[2] Found Existing Test Worker 1: {worker1.full_name} (ID: {worker1.id})")

        # Setup Test Worker 2
        worker2 = db.query(User).filter(User.email == "worker2_phase5@farmconnect.ai").first()
        if not worker2:
            worker2 = User(
                full_name="Shivanna Malavalli",
                email="worker2_phase5@farmconnect.ai",
                mobile_number="9845334455",
                hashed_password=get_password_hash("Worker@1234"),
                village="Malavalli",
                district="Mandya",
                state="Karnataka",
                role="worker",
                is_active=True
            )
            db.add(worker2)
            db.commit()
            db.refresh(worker2)
            print(f"[2b] Created Test Worker 2: {worker2.full_name} (ID: {worker2.id})")

        # Setup Test Worker 3 (for vacancy limit test)
        worker3 = db.query(User).filter(User.email == "worker3_phase5@farmconnect.ai").first()
        if not worker3:
            worker3 = User(
                full_name="Girish Maddur",
                email="worker3_phase5@farmconnect.ai",
                mobile_number="9845445566",
                hashed_password=get_password_hash("Worker@1234"),
                village="Maddur",
                district="Mandya",
                state="Karnataka",
                role="worker",
                is_active=True
            )
            db.add(worker3)
            db.commit()
            db.refresh(worker3)
            print(f"[2c] Created Test Worker 3: {worker3.full_name} (ID: {worker3.id})")

        # 3. Farmer creates a Job with workers_required = 2
        job_req = JobCreateRequest(
            title="Sugarcane Cutting & Trolley Stacking - Kharif 2026",
            crop_type="Sugarcane",
            activity="Harvesting",
            description="Field harvesting 18 acres of sugarcane near Visvesvaraya canal. Stacking onto tractor trolleys.",
            field_condition="Level field with firm soil and clear tractor access.",
            scope_of_work="Cut sugarcane, bundle stalks, and load tractor trolleys.",
            expected_age="18-55",
            expected_deliverables="Harvest and stack the assigned 18-acre section.",
            amenities_provisions="Lunch and clean drinking water provided.",
            required_skills=["Sugarcane Harvesting & Loading"],
            required_experience_years=1.5,
            workers_required=2,  # Exactly 2 positions!
            work_location="Survey No. 40, Maddur Road, Mandya District",
            work_date="2026-12-15",
            start_time="06:30 AM",
            duration="1 Day (8 Hours)",
            wage_per_worker=600.0,
            wage_type="Daily",
            required_equipment=["Manual Sickles & Cutting Blades"],
            equipment_arrangement="Farmer provides",
            special_requirements="Midday meal and clean jaggery drinking water provided.",
            safety_requirements="Field gloves recommended."
        )
        job = create_job(job_req, current_user=farmer, db=db)
        print(f"[3] Created Job: ID {job.id}, Title: '{job.title}', Workers Needed: {job.workers_required}, Vacancies: {job.vacancies}")
        assert job.workers_required == 2
        assert job.vacancies == 2
        assert job.field_condition == "Level field with firm soil and clear tractor access."
        assert job.scope_of_work == "Cut sugarcane, bundle stalks, and load tractor trolleys."
        assert job.expected_age == "18-55"
        assert job.expected_deliverables == "Harvest and stack the assigned 18-acre section."
        assert job.amenities_provisions == "Lunch and clean drinking water provided."
        assert job.posting_date == job.created_at

        # 4. Worker 1 Discovers Job with Filters
        discovered_jobs = get_jobs(
            crop_type="Sugarcane",
            activity="Harvesting",
            district="Mandya",
            my_jobs_only=False,
            current_user=worker1,
            db=db
        )
        print(f"[4] Worker 1 Filtered Job Discovery: Found {len(discovered_jobs)} matching jobs")
        matching = [j for j in discovered_jobs if j.id == job.id]
        assert len(matching) > 0, "Created job should appear in discovery results"
        assert matching[0].field_condition == job.field_condition
        assert matching[0].expected_deliverables == job.expected_deliverables

        # All active, open jobs from active farmers are visible; closed and inactive-farmer jobs are not.
        open_jobs = get_jobs(
            status="Active",
            my_jobs_only=False,
            current_user=worker1,
            db=db
        )
        assert any(listing.id == job.id for listing in open_jobs)

        private_farmer = db.query(User).filter(User.email == "inactive_farmer_phase5@farmconnect.ai").first()
        if not private_farmer:
            private_farmer = User(
                full_name="Inactive Farmer",
                email="inactive_farmer_phase5@farmconnect.ai",
                mobile_number="9845000101",
                hashed_password=get_password_hash("Farmer@1234"),
                village="Mandya",
                district="Mandya",
                state="Karnataka",
                role="farmer",
                is_active=True
            )
            db.add(private_farmer)
            db.commit()
            db.refresh(private_farmer)
        private_job = create_job(job_req.model_copy(update={"title": "Private Farmer Job"}), current_user=private_farmer, db=db)
        private_farmer.is_active = False
        db.commit()
        open_jobs = get_jobs(my_jobs_only=False, current_user=worker1, db=db)
        assert all(listing.id != private_job.id for listing in open_jobs)
        try:
            get_job_by_id(private_job.id, current_user=worker1, db=db)
            assert False, "Workers must not view jobs from deactivated farmer accounts"
        except HTTPException as he:
            assert he.status_code == 404
        try:
            apply_for_job(
                ApplicationCreateRequest(job_id=private_job.id, expected_wage=600.0),
                current_user=worker1,
                db=db
            )
            assert False, "Workers must not apply to jobs from deactivated farmer accounts"
        except HTTPException as he:
            assert he.status_code == 404

        # 5. Worker 1 Applies for Job
        app1_in = ApplicationCreateRequest(
            job_id=job.id,
            expected_wage=600.0,
            experience_summary="4 years cutting and tractor loading sugarcane across Mandya.",
            cover_note="Available to arrive promptly at 6:30 AM."
        )
        app1 = apply_for_job(app1_in, current_user=worker1, db=db)
        print(f"[5] Worker 1 Applied: App ID {app1.id}, Status: {app1.status}, Expected Wage: ₹{app1.expected_wage}")
        assert app1.status == "Pending"
        assert app1.worker_id == worker1.id
        assert app1.job_id == job.id

        # 6. Test Duplicate Application Prevention
        try:
            apply_for_job(app1_in, current_user=worker1, db=db)
            assert False, "Duplicate application should have raised HTTPException 400"
        except HTTPException as he:
            print(f"[6] Duplicate Application Blocked: Status {he.status_code}, Detail: '{he.detail}'")
            assert he.status_code == 400

        # 7. Farmer Views Received Applications
        farmer_apps = get_farmer_applications(job_id=job.id, current_user=farmer, db=db)
        print(f"[7] Farmer Viewed Applications for Job {job.id}: Found {len(farmer_apps)} applications")
        assert len(farmer_apps) >= 1
        assert farmer_apps[0].worker_name == worker1.full_name

        # 8. Farmer Accepts Application 1 -> Generates Confirmed Booking
        accepted_app1 = accept_application(app1.id, current_user=farmer, db=db)
        print(f"[8] Farmer Accepted Application 1: Status = {accepted_app1.status}, Booking ID = {accepted_app1.booking_id}")
        assert accepted_app1.status == "Accepted"
        assert accepted_app1.booking_id is not None

        # Verify Job vacancy updated
        db.refresh(job_db := db.query(JobPosting).filter(JobPosting.id == job.id).first())
        print(f"    -> Job Vacancies: {job_db.workers_hired}/{job_db.workers_required} hired (Remaining: {job_db.workers_required - job_db.workers_hired})")
        assert job_db.workers_hired == 1

        # Verify Booking was created
        booking1 = get_booking_by_id(accepted_app1.booking_id, current_user=farmer, db=db)
        print(f"    -> Confirmed Booking: ID {booking1.id}, Worker: {booking1.worker_name}, Agreed Wage: ₹{booking1.agreed_wage}/{booking1.wage_type}, Status: {booking1.status}")
        assert booking1.status == "Confirmed"
        assert booking1.worker_id == worker1.id

        # 9. Worker 2 and Worker 3 apply while job is active
        app2_in = ApplicationCreateRequest(
            job_id=job.id,
            expected_wage=620.0,
            experience_summary="Experienced in knife cutting and trolley stacking."
        )
        app2 = apply_for_job(app2_in, current_user=worker2, db=db)
        print(f"[9a] Worker 2 Applied: App ID {app2.id}, Status: {app2.status}")

        app3_in = ApplicationCreateRequest(
            job_id=job.id,
            expected_wage=580.0,
            experience_summary="Ready for farm work."
        )
        app3 = apply_for_job(app3_in, current_user=worker3, db=db)
        print(f"[9b] Worker 3 Applied: App ID {app3.id}, Status: {app3.status}")

        # Farmer accepts Worker 2 (Filling Job Capacity to 2/2)
        accepted_app2 = accept_application(app2.id, current_user=farmer, db=db)
        db.refresh(job_db)
        print(f"[9c] Worker 2 Hired: Total Hired = {job_db.workers_hired}/{job_db.workers_required}")
        assert job_db.workers_hired == 2
        assert (job_db.workers_required - job_db.workers_hired) == 0

        # 10. Farmer attempts to accept Worker 3 -> Blocked by Vacancy Limit!
        try:
            accept_application(app3.id, current_user=farmer, db=db)
            assert False, "Accepting beyond vacancy capacity should have raised HTTPException 400"
        except HTTPException as he:
            print(f"[10] Vacancy Limit Enforced on Acceptance: Status {he.status_code}, Detail: '{he.detail}'")
            assert he.status_code == 400
            assert "already filled" in he.detail.lower()

        # 11. Farmer Rejects Worker 3
        rejected_app3 = reject_application(app3.id, current_user=farmer, db=db)
        print(f"[11] Farmer Rejected Application 3: Status = {rejected_app3.status}")
        assert rejected_app3.status == "Rejected"

        # 12. Test Worker 1 Dashboard Summary
        w1_summary = get_worker_dashboard_summary(current_user=worker1, db=db)
        print(f"[12] Worker 1 Dashboard Summary:")
        print(f"     Welcome: {w1_summary.welcome_message}")
        print(f"     Applied Jobs: {w1_summary.applied_jobs}")
        print(f"     Accepted Jobs: {w1_summary.accepted_jobs}")
        print(f"     Total Earnings Recorded: ₹{w1_summary.total_earnings:,.0f}")
        print(f"     Upcoming Bookings: {len(w1_summary.upcoming_bookings)}")
        print(f"     Recent Notifications: {len(w1_summary.recent_activities)}")
        assert w1_summary.applied_jobs >= 1
        assert w1_summary.accepted_jobs >= 1
        assert w1_summary.total_earnings >= 600.0
        assert len(w1_summary.upcoming_bookings) >= 1

        # 13. Farmer Marks Shift Complete
        completed_b1 = complete_booking(booking1.id, current_user=farmer, db=db)
        print(f"[13] Farmer Marked Booking Complete: Status = {completed_b1.status}")
        assert completed_b1.status == "Completed"

        # 14. Worker 1 checks updated completed shifts in dashboard
        w1_summary_after = get_worker_dashboard_summary(current_user=worker1, db=db)
        print(f"[14] Worker 1 Completed Shifts: {w1_summary_after.completed_jobs}")
        assert w1_summary_after.completed_jobs >= 1

        # 15. Security & Permission Tests:
        # Non-owning worker cannot accept/reject
        try:
            accept_application(app1.id, current_user=worker2, db=db)
            assert False, "Worker should not be able to accept applications"
        except HTTPException as he:
            print(f"[15a] Non-farmer Accept Blocked: Status {he.status_code}")
            assert he.status_code in [403, 401]

        # Worker cannot withdraw already accepted application
        try:
            withdraw_application(app1.id, current_user=worker1, db=db)
            assert False, "Worker should not be able to withdraw an already accepted application"
        except HTTPException as he:
            print(f"[15b] Withdraw Accepted Application Blocked: Status {he.status_code}")
            assert he.status_code == 400

        print("\n=================================================================")
        print("   ALL 15 PHASE 5 TESTS COMPLETED AND VALIDATED SUCCESSFULLY!   ")
        print("=================================================================\n")

    finally:
        db.close()

if __name__ == "__main__":
    run_phase5_applications_test()
