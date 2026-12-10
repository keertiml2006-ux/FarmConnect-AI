import os
import sys

# Ensure backend root is on sys.path
sys.path.insert(0, os.path.abspath(os.path.dirname(__file__)))

from app.database import Base, engine, SessionLocal
from app.models import User, JobPosting, FarmerActivity
from app.security import get_password_hash
from app.routes.jobs import (
    create_job,
    get_jobs,
    get_farmer_summary,
    get_job_by_id,
    update_job,
    cancel_job,
    delete_job
)
from app.schemas_job import JobCreateRequest, JobUpdateRequest

def test_jobs_workflow():
    print("--- Starting FarmConnect AI Jobs & Dashboard End-to-End Test ---")
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        # 1. Create or fetch test farmer
        farmer = db.query(User).filter(User.email == "test_farmer_jobs@farmconnect.ai").first()
        if not farmer:
            farmer = User(
                full_name="Basavaraj Gowda",
                email="test_farmer_jobs@farmconnect.ai",
                mobile_number="9845012399",
                hashed_password=get_password_hash("Farmer@1234"),
                village="Channapatna",
                district="Ramanagara",
                state="Karnataka",
                role="farmer",
                is_active=True
            )
            db.add(farmer)
            db.commit()
            db.refresh(farmer)
            print(f"[OK] Created test farmer: {farmer.full_name} (ID: {farmer.id})")
        else:
            print(f"[OK] Found existing test farmer: {farmer.full_name} (ID: {farmer.id})")

        # 2. Test Create Job 1: Sugarcane Harvesting
        job1_in = JobCreateRequest(
            title="Sugarcane Harvesting & Stacking Crew",
            crop_type="Sugarcane",
            activity="Harvesting",
            description="Need 8 experienced workers for sugarcane cutting, bunding, and tractor trolley loading.",
            required_skills=["Sugarcane Harvesting & Loading", "Manual Sickle Work"],
            required_experience_years=2.0,
            workers_required=8,
            work_location="Survey No. 88, Maddur Road, Mandya District",
            work_date="2026-12-05",
            start_time="06:30 AM",
            duration="2 Days (16 Hours)",
            wage_per_worker=600.0,
            wage_type="Daily",
            required_equipment=["Manual Sickles & Cutting Blades"],
            equipment_arrangement="Farmer provides",
            special_requirements="Fresh sugarcane juice and mid-day lunch provided.",
            safety_requirements="Field gloves and sturdy work boots recommended."
        )

        job1_res = create_job(job1_in, current_user=farmer, db=db)
        print(f"[OK] Created Job 1: ID {job1_res.id}, Title: {job1_res.title}, Vacancies: {job1_res.vacancies}")
        assert job1_res.vacancies == 8
        assert job1_res.status == "Active"
        assert job1_res.wage_type == "Daily"
        assert job1_res.equipment_arrangement == "Farmer provides"

        # 3. Test Create Job 2: Paddy Transplanting
        job2_in = JobCreateRequest(
            title="Sona Masoori Paddy Mechanized Transplanting",
            crop_type="Paddy",
            activity="Transplanting",
            description="Transplanting 12 acres of puddled wetland with 4-row paddy transplanter operator and support laborers.",
            required_skills=["Manual Paddy Transplanting"],
            required_experience_years=1.0,
            workers_required=6,
            work_location="Gopala Village, Shivamogga Taluk",
            work_date="2026-12-10",
            start_time="07:00 AM",
            duration="1 Day (8 Hours)",
            wage_per_worker=550.0,
            wage_type="Daily",
            required_equipment=["Yanmar 4-Row Paddy Transplanter"],
            equipment_arrangement="Worker provides",
            special_requirements="Must have experience walking in flooded clay paddies.",
            safety_requirements="Protective anti-leech socks provided."
        )
        job2_res = create_job(job2_in, current_user=farmer, db=db)
        print(f"[OK] Created Job 2: ID {job2_res.id}, Title: {job2_res.title}, Vacancies: {job2_res.vacancies}")
        assert job2_res.vacancies == 6

        # 4. Test Get Jobs List for Farmer
        farmer_jobs = get_jobs(current_user=farmer, db=db)
        print(f"[OK] Retrieved {len(farmer_jobs)} jobs for farmer {farmer.full_name}")
        assert len(farmer_jobs) >= 2

        # 5. Test Update Job (Simulate hiring 3 workers for Job 1)
        update_in = JobUpdateRequest(
            workers_hired=3,
            status="In Progress"
        )
        updated_job1 = update_job(job1_res.id, update_in, current_user=farmer, db=db)
        print(f"[OK] Updated Job 1: Workers Hired = {updated_job1.workers_hired}, Remaining Vacancies = {updated_job1.vacancies}, Status = {updated_job1.status}")
        assert updated_job1.workers_hired == 3
        assert updated_job1.vacancies == 5  # 8 - 3 = 5 vacancies left!
        assert updated_job1.status == "In Progress"

        # 6. Test Farmer Summary / Dashboard API
        summary = get_farmer_summary(current_user=farmer, db=db)
        print(f"[OK] Farmer Dashboard Summary:")
        print(f"     Welcome: {summary.welcome_message}")
        print(f"     Total Jobs Posted: {summary.total_jobs_posted}")
        print(f"     Active Jobs: {summary.active_jobs}")
        print(f"     Workers Hired: {summary.workers_hired}")
        print(f"     Pending Applications: {summary.pending_applications}")
        print(f"     Recent Activities count: {len(summary.recent_activities)}")
        assert summary.total_jobs_posted >= 2
        assert summary.workers_hired >= 3
        assert len(summary.recent_activities) >= 2

        # 7. Test Cancel Job 2
        cancelled_job2 = cancel_job(job2_res.id, current_user=farmer, db=db)
        print(f"[OK] Cancelled Job 2: Status = {cancelled_job2.status}")
        assert cancelled_job2.status == "Cancelled"

        # 8. Test Delete Job (Clean up Job 2)
        del_res = delete_job(job2_res.id, current_user=farmer, db=db)
        print(f"[OK] Deleted Job 2: {del_res['message']}")

        # 9. Verify after deletion
        remaining_jobs = get_jobs(current_user=farmer, db=db)
        assert all(j.id != job2_res.id for j in remaining_jobs)
        print(f"[OK] Verified Job 2 was successfully removed. Remaining jobs: {len(remaining_jobs)}")

        print("\n ALL BACKEND JOB POSTING & DASHBOARD TESTS PASSED SUCCESSFULLY! ")

    finally:
        db.close()

if __name__ == "__main__":
    test_jobs_workflow()
