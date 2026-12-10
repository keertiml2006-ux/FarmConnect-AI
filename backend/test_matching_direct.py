import os
import sys
from datetime import datetime, timezone, timedelta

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
    ApplicationNotification,
    Skill,
    Crop,
    AgriculturalTask,
    Equipment,
    WorkerAvailability,
    WorkerEquipmentOperation
)
from app.security import get_password_hash
from app.services.matching_service import matching_engine, DEFAULT_MATCHING_WEIGHTS
from app.routes.matching import (
    get_recommended_workers_for_job,
    get_recommended_jobs_for_worker,
    get_job_matching_summary,
    invite_worker_to_apply
)


def run_phase6_matching_test():
    print("=================================================================")
    print("   FARMCONNECT AI - PHASE 6 AI MATCHING SYSTEM TEST SUITE        ")
    print("=================================================================")

    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        # -------------------------------------------------------------
        # STEP 1: Verify Matching Weights Sum to 1.0 (100%)
        # -------------------------------------------------------------
        print("\n--- [Step 1] Verifying 7-Parameter Weighted Scoring Config ---")
        total_weight = sum(DEFAULT_MATCHING_WEIGHTS.values())
        print(f"Configured weights: {DEFAULT_MATCHING_WEIGHTS}")
        print(f"Sum of matching weights: {total_weight:.4f}")
        assert abs(total_weight - 1.0) < 1e-6, "Weights must sum exactly to 1.0"
        print(" [PASS] 7-parameter weights configuration verified.")

        # -------------------------------------------------------------
        # STEP 2: Setup Test Farmer and Jobs
        # -------------------------------------------------------------
        print("\n--- [Step 2] Setting up Farmer and Specialized Farm Job ---")
        farmer = db.query(User).filter(User.email == "farmer_matching@farmconnect.ai").first()
        if not farmer:
            farmer = User(
                full_name="Basavaraj Patil",
                email="farmer_matching@farmconnect.ai",
                mobile_number="9845001122",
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

            f_prof = FarmerProfile(
                user_id=farmer.id,
                name=farmer.full_name,
                mobile_number=farmer.mobile_number,
                village=farmer.village,
                district=farmer.district,
                state=farmer.state,
                farm_location="Maddur Green Acres",
                farm_details={"farm_size_acres": 12.5, "crops_grown": ["Paddy", "Sugarcane"]}
            )
            db.add(f_prof)
            db.commit()
            print(f"Created Test Farmer: {farmer.full_name} (ID: {farmer.id})")
        else:
            print(f"Found Existing Test Farmer: {farmer.full_name} (ID: {farmer.id})")

        # Second farmer for authorization checks
        other_farmer = db.query(User).filter(User.email == "other_farmer_matching@farmconnect.ai").first()
        if not other_farmer:
            other_farmer = User(
                full_name="Shivakumar Gowda",
                email="other_farmer_matching@farmconnect.ai",
                mobile_number="9845009988",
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

        # Create Specialized Paddy Transplanting Job
        job = db.query(JobPosting).filter(
            JobPosting.farmer_id == farmer.id,
            JobPosting.title == "Paddy Transplanting & Mechanized Weeding"
        ).first()

        target_date = "2026-12-05"

        if not job:
            job = JobPosting(
                farmer_id=farmer.id,
                title="Paddy Transplanting & Mechanized Weeding",
                crop_type="Paddy",
                activity="Transplanting",
                description="Intensive paddy seedling transplantation and power weeder machine operation.",
                required_skills=["Transplanting", "Weeding", "Machinery Operation"],
                required_experience_years=3.0,
                workers_required=4,
                workers_hired=0,
                work_location="Maddur Green Acres, Mandya",
                work_date=target_date,
                start_time="07:30 AM",
                duration="2 Days",
                wage_per_worker=650.0,
                wage_type="Daily",
                required_equipment=["Power Weeder", "Tractor"],
                equipment_arrangement="Farmer provides",
                status="Active"
            )
            db.add(job)
            db.commit()
            db.refresh(job)
            print(f"Created Test Job: '{job.title}' (ID: {job.id})")
        else:
            job.status = "Active"
            job.workers_hired = 0
            job.work_date = target_date
            db.commit()
            print(f"Refreshed Existing Job: '{job.title}' (ID: {job.id})")

        # -------------------------------------------------------------
        # STEP 3: Setup Diverse Agricultural Worker Candidates
        # -------------------------------------------------------------
        print("\n--- [Step 3] Setting up Diverse Worker Candidates ---")
        
        # Skill and Equipment reference objects
        skill_transplanting = db.query(Skill).filter(Skill.name == "Transplanting").first()
        if not skill_transplanting:
            skill_transplanting = Skill(name="Transplanting", category="Planting")
            db.add(skill_transplanting)

        skill_weeding = db.query(Skill).filter(Skill.name == "Weeding").first()
        if not skill_weeding:
            skill_weeding = Skill(name="Weeding", category="Field Maintenance")
            db.add(skill_weeding)

        equip_weeder = db.query(Equipment).filter(Equipment.name == "Power Weeder").first()
        if not equip_weeder:
            equip_weeder = Equipment(name="Power Weeder", category="Field Equipment")
            db.add(equip_weeder)

        crop_paddy = db.query(Crop).filter(Crop.name == "Paddy").first()
        if not crop_paddy:
            crop_paddy = Crop(name="Paddy", category="Cereal")
            db.add(crop_paddy)

        db.commit()

        # Worker 1: Ideal / Top Match
        # Hyperlocal (Maddur), 5 yrs exp, has all skills & equipment, within wage budget
        w1_user = db.query(User).filter(User.email == "candidate_top@farmconnect.ai").first()
        if not w1_user:
            w1_user = User(
                full_name="Kempanna Gowda",
                email="candidate_top@farmconnect.ai",
                mobile_number="9845330001",
                hashed_password=get_password_hash("Worker@1234"),
                village="Maddur",
                district="Mandya",
                state="Karnataka",
                role="worker",
                is_active=True
            )
            db.add(w1_user)
            db.commit()
            db.refresh(w1_user)

            w1_profile = WorkerProfile(
                user_id=w1_user.id,
                name=w1_user.full_name,
                village=w1_user.village,
                district=w1_user.district,
                state=w1_user.state,
                mobile_number=w1_user.mobile_number,
                years_of_experience=5.0,
                expected_wage="₹600 / day",
                preferred_working_distance=15
            )
            w1_profile.skills.extend([skill_transplanting, skill_weeding])
            w1_profile.crop_experience.append(crop_paddy)
            db.add(w1_profile)
            db.commit()
            db.refresh(w1_profile)

            # Equipment operation
            w1_eq = WorkerEquipmentOperation(
                worker_profile_id=w1_profile.id,
                equipment_id=equip_weeder.id,
                proficiency_level="Expert",
                has_license=True
            )
            db.add(w1_eq)

            # Availability
            w1_avail = WorkerAvailability(
                worker_profile_id=w1_profile.id,
                is_available_now=True,
                available_days=["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
            )
            db.add(w1_avail)
            db.commit()
            print(" [Created] Candidate 1 (Top Match): Kempanna Gowda")
        else:
            print(" [Found] Candidate 1: Kempanna Gowda")

        # Worker 2: Moderate Match
        # Same District (Pandavapura, Mandya), 2 yrs exp (below 3 yrs), partial skills, higher wage (₹700)
        w2_user = db.query(User).filter(User.email == "candidate_mid@farmconnect.ai").first()
        if not w2_user:
            w2_user = User(
                full_name="Ravi Kumar",
                email="candidate_mid@farmconnect.ai",
                mobile_number="9845330002",
                hashed_password=get_password_hash("Worker@1234"),
                village="Pandavapura",
                district="Mandya",
                state="Karnataka",
                role="worker",
                is_active=True
            )
            db.add(w2_user)
            db.commit()
            db.refresh(w2_user)

            w2_profile = WorkerProfile(
                user_id=w2_user.id,
                name=w2_user.full_name,
                village=w2_user.village,
                district=w2_user.district,
                state=w2_user.state,
                mobile_number=w2_user.mobile_number,
                years_of_experience=2.0,
                expected_wage="₹700 / day",
                preferred_working_distance=25
            )
            w2_profile.skills.append(skill_transplanting)
            db.add(w2_profile)
            db.commit()
            db.refresh(w2_profile)

            w2_avail = WorkerAvailability(
                worker_profile_id=w2_profile.id,
                is_available_now=True,
                available_days=["Friday", "Saturday", "Sunday"]
            )
            db.add(w2_avail)
            db.commit()
            print(" [Created] Candidate 2 (Moderate Match): Ravi Kumar")
        else:
            print(" [Found] Candidate 2: Ravi Kumar")

        # Worker 3: Low Match
        # Different state (Maharashtra), 1 yr exp, no required skills, very high wage
        w3_user = db.query(User).filter(User.email == "candidate_low@farmconnect.ai").first()
        if not w3_user:
            w3_user = User(
                full_name="Sunil Shinde",
                email="candidate_low@farmconnect.ai",
                mobile_number="9845330003",
                hashed_password=get_password_hash("Worker@1234"),
                village="Kolhapur Rural",
                district="Kolhapur",
                state="Maharashtra",
                role="worker",
                is_active=True
            )
            db.add(w3_user)
            db.commit()
            db.refresh(w3_user)

            w3_profile = WorkerProfile(
                user_id=w3_user.id,
                name=w3_user.full_name,
                village=w3_user.village,
                district=w3_user.district,
                state=w3_user.state,
                mobile_number=w3_user.mobile_number,
                years_of_experience=1.0,
                expected_wage="₹1000 / day",
                preferred_working_distance=5
            )
            db.add(w3_profile)
            db.commit()
            db.refresh(w3_profile)

            w3_avail = WorkerAvailability(
                worker_profile_id=w3_profile.id,
                is_available_now=True,
                available_days=["Sunday"]
            )
            db.add(w3_avail)
            db.commit()
            print(" [Created] Candidate 3 (Low Match): Sunil Shinde")
        else:
            print(" [Found] Candidate 3: Sunil Shinde")

        # Worker 4: Has Schedule Conflict
        # Qualified worker with another Confirmed Booking on the exact same date
        w4_user = db.query(User).filter(User.email == "candidate_conflict@farmconnect.ai").first()
        if not w4_user:
            w4_user = User(
                full_name="Anand Murthy",
                email="candidate_conflict@farmconnect.ai",
                mobile_number="9845330004",
                hashed_password=get_password_hash("Worker@1234"),
                village="Maddur",
                district="Mandya",
                state="Karnataka",
                role="worker",
                is_active=True
            )
            db.add(w4_user)
            db.commit()
            db.refresh(w4_user)

            w4_profile = WorkerProfile(
                user_id=w4_user.id,
                name=w4_user.full_name,
                village=w4_user.village,
                district=w4_user.district,
                state=w4_user.state,
                mobile_number=w4_user.mobile_number,
                years_of_experience=4.0,
                expected_wage="₹600 / day",
                preferred_working_distance=15
            )
            db.add(w4_profile)
            db.commit()
            print(" [Created] Candidate 4 (Conflict): Anand Murthy")
        else:
            print(" [Found] Candidate 4: Anand Murthy")

        # Setup conflicting confirmed booking for Worker 4 on target_date
        other_job = db.query(JobPosting).filter(
            JobPosting.farmer_id == other_farmer.id,
            JobPosting.title == "Other Farm Shift"
        ).first()
        if not other_job:
            other_job = JobPosting(
                farmer_id=other_farmer.id,
                title="Other Farm Shift",
                crop_type="Sugarcane",
                activity="Harvesting",
                description="Sugarcane harvesting shift",
                workers_required=2,
                work_location="Hassan Rural",
                work_date=target_date,
                start_time="08:00 AM",
                duration="1 Day",
                wage_per_worker=600.0,
                wage_type="Daily",
                status="Active"
            )
            db.add(other_job)
            db.commit()
            db.refresh(other_job)

        w4_app = db.query(JobApplication).filter(
            JobApplication.job_id == other_job.id,
            JobApplication.worker_id == w4_user.id
        ).first()
        if not w4_app:
            w4_app = JobApplication(
                job_id=other_job.id,
                worker_id=w4_user.id,
                status="Accepted",
                expected_wage=600.0
            )
            db.add(w4_app)
            db.commit()
            db.refresh(w4_app)

        conflict_booking = db.query(WorkerBooking).filter(
            WorkerBooking.worker_id == w4_user.id,
            WorkerBooking.work_date == target_date
        ).first()
        if not conflict_booking:
            conflict_booking = WorkerBooking(
                job_id=other_job.id,
                application_id=w4_app.id,
                farmer_id=other_farmer.id,
                worker_id=w4_user.id,
                agreed_wage=600.0,
                wage_type="Daily",
                work_date=target_date,
                duration="1 Day",
                work_location="Hassan Rural",
                status="Confirmed"
            )
            db.add(conflict_booking)
            db.commit()
            print(f" [Booked] Candidate 4 has confirmed conflict booking on {target_date}")

        # -------------------------------------------------------------
        # STEP 4: Test Algorithm Evaluation & Ranking
        # -------------------------------------------------------------
        print("\n--- [Step 4] Testing AI Worker Ranking for Job ---")
        ranked_candidates = matching_engine.rank_workers_for_job(job=job, db=db, limit=50)

        print(f"Found {len(ranked_candidates)} evaluated candidates.")
        for idx, c in enumerate(ranked_candidates[:5], 1):
            print(f"  #{idx}: {c.name} (ID: {c.worker_id}) -> Match: {c.matching_percentage}% | "
                  f"Skills: {c.score_breakdown.skills}% | Loc: {c.score_breakdown.location}% | "
                  f"Avail: {c.score_breakdown.availability}% | Exp: {c.score_breakdown.experience}%")

        # Candidate 1 must rank higher than Candidate 2 and Candidate 3
        c_map = {c.worker_id: c for c in ranked_candidates}
        assert w1_user.id in c_map, "Candidate 1 must be present in recommendations"
        assert w2_user.id in c_map, "Candidate 2 must be present in recommendations"
        assert w3_user.id in c_map, "Candidate 3 must be present in recommendations"

        c1 = c_map[w1_user.id]
        c2 = c_map[w2_user.id]
        c3 = c_map[w3_user.id]

        print(f"\nVerification Results:")
        print(f"  Top Match (Kempanna): {c1.matching_percentage}%")
        print(f"  Mid Match (Ravi):     {c2.matching_percentage}%")
        print(f"  Low Match (Sunil):    {c3.matching_percentage}%")

        assert c1.matching_percentage > c2.matching_percentage, (
            f"Candidate 1 ({c1.matching_percentage}%) must score higher than Candidate 2 ({c2.matching_percentage}%)"
        )
        assert c2.matching_percentage > c3.matching_percentage, (
            f"Candidate 2 ({c2.matching_percentage}%) must score higher than Candidate 3 ({c3.matching_percentage}%)"
        )
        assert c1.matching_percentage >= 80, f"Candidate 1 should have high match >= 80%, got {c1.matching_percentage}%"

        # Check Candidate 4 conflict handling
        if w4_user.id in c_map:
            c4 = c_map[w4_user.id]
            print(f"  Conflict Candidate (Anand): Avail Score = {c4.score_breakdown.availability}%")
            assert c4.score_breakdown.availability == 0.0, "Worker with schedule collision must have 0% availability score"
            assert any("Schedule conflict" in r for r in c4.reasons), "Reason must flag schedule collision"

        # Check transparent explanations
        assert len(c1.reasons) > 0, "Top candidate must have explanation reasons"
        print(f"Sample explanation reasons for Top Match: {c1.reasons[:2]}")
        print(" [PASS] Ranking order and score calculation verified successfully.")

        # -------------------------------------------------------------
        # STEP 5: Test API Endpoint get_recommended_workers_for_job
        # -------------------------------------------------------------
        print("\n--- [Step 5] Testing Farmer API Endpoint (Workers for Job) ---")
        api_results = get_recommended_workers_for_job(
            job_id=job.id,
            limit=10,
            current_user=farmer,
            db=db
        )
        assert len(api_results) > 0, "API must return candidates"
        assert api_results[0].matching_percentage >= api_results[-1].matching_percentage, "API must return descending order"
        print(f" [PASS] get_recommended_workers_for_job returned {len(api_results)} candidates.")

        # Test Forbidden Access for non-owner farmer
        try:
            get_recommended_workers_for_job(
                job_id=job.id,
                limit=10,
                current_user=other_farmer,
                db=db
            )
            assert False, "Should have thrown 403 Forbidden for non-owner farmer"
        except HTTPException as e:
            assert e.status_code == 403, f"Expected 403 Forbidden, got {e.status_code}"
            print(" [PASS] Unauthorized farmer correctly blocked with 403 Forbidden.")

        # -------------------------------------------------------------
        # STEP 6: Test Matching Summary Endpoint
        # -------------------------------------------------------------
        print("\n--- [Step 6] Testing Job Matching Summary Endpoint ---")
        summary = get_job_matching_summary(
            job_id=job.id,
            current_user=farmer,
            db=db
        )
        print(f"Summary metrics: Total Candidates={summary.total_candidates_analyzed}, Eligible={summary.eligible_candidates_count}, "
              f"Top Match={summary.top_match_percentage}%, Avg Match={summary.average_match_percentage}%")
        assert summary.total_candidates_analyzed > 0
        assert summary.top_match_percentage >= 80
        print(" [PASS] Matching summary metrics verified.")

        # -------------------------------------------------------------
        # STEP 7: Test Farmer Invitation Workflow
        # -------------------------------------------------------------
        print("\n--- [Step 7] Testing Farmer Candidate Invitation Workflow ---")
        # Ensure clean state for invitation test
        db.query(ApplicationNotification).filter(
            ApplicationNotification.user_id == w1_user.id,
            ApplicationNotification.related_job_id == job.id,
            ApplicationNotification.notification_type == "job_invitation"
        ).delete()
        db.commit()

        invite_res = invite_worker_to_apply(
            job_id=job.id,
            worker_id=w1_user.id,
            current_user=farmer,
            db=db
        )
        print(f"Invitation response: {invite_res}")
        assert invite_res["status"] == "invited"

        # Check notification was stored in DB
        notif = db.query(ApplicationNotification).filter(
            ApplicationNotification.user_id == w1_user.id,
            ApplicationNotification.related_job_id == job.id,
            ApplicationNotification.notification_type == "job_invitation"
        ).first()
        assert notif is not None, "Notification must be written to database"
        print(f"Notification in DB: '{notif.title}' - '{notif.message[:60]}...'")

        # Duplicate Invitation Test (should gracefully handle without error)
        dup_res = invite_worker_to_apply(
            job_id=job.id,
            worker_id=w1_user.id,
            current_user=farmer,
            db=db
        )
        assert dup_res["status"] == "already_invited", "Duplicate invite should return status='already_invited'"
        print(" [PASS] Duplicate invitation handled idempotently.")

        # -------------------------------------------------------------
        # STEP 8: Test Worker Recommended Jobs Endpoint
        # -------------------------------------------------------------
        print("\n--- [Step 8] Testing Worker Job Recommendations Endpoint ---")
        recommended_jobs = get_recommended_jobs_for_worker(
            limit=20,
            current_user=w1_user,
            db=db
        )
        assert len(recommended_jobs) > 0, "Worker must receive job recommendations"
        print(f"Worker {w1_user.full_name} received {len(recommended_jobs)} job recommendations.")
        top_rec_job = recommended_jobs[0]
        print(f"Top Recommended Job for worker: '{top_rec_job.title}' -> Match: {top_rec_job.matching_percentage}%")
        assert top_rec_job.matching_percentage > 0
        print(" [PASS] Worker job recommendation endpoint verified.")

        # -------------------------------------------------------------
        # STEP 9: Test Exclusion of Already Hired Worker
        # -------------------------------------------------------------
        print("\n--- [Step 9] Testing Exclusion of Hired Worker ---")
        # Ensure application exists for worker 1 on this job
        w1_app = db.query(JobApplication).filter(
            JobApplication.job_id == job.id,
            JobApplication.worker_id == w1_user.id
        ).first()
        if not w1_app:
            w1_app = JobApplication(
                job_id=job.id,
                worker_id=w1_user.id,
                status="Accepted",
                expected_wage=600.0,
                experience_summary="Experienced worker"
            )
            db.add(w1_app)
            db.commit()
            db.refresh(w1_app)

        # Simulate worker 1 getting booked on this exact job
        hired_booking = WorkerBooking(
            job_id=job.id,
            application_id=w1_app.id,
            farmer_id=farmer.id,
            worker_id=w1_user.id,
            agreed_wage=600.0,
            wage_type="Daily",
            work_date=job.work_date,
            duration=job.duration,
            work_location=job.work_location,
            status="Confirmed"
        )
        db.add(hired_booking)
        db.commit()

        # Re-run candidate evaluation
        eval_after_hired = matching_engine.evaluate_worker_for_job(
            worker=w1_user,
            job=job,
            db=db
        )
        assert eval_after_hired is None, "Worker already hired for this job must be excluded (return None)"
        print(" [PASS] Worker already hired on this job is cleanly excluded from matching pool.")

        # Cleanup test booking and app
        db.delete(hired_booking)
        db.delete(w1_app)
        db.commit()

        print("\n=================================================================")
        print("   ALL PHASE 6 AI MATCHING TESTS PASSED SUCCESSFULLY!          ")
        print("=================================================================")

    finally:
        db.close()


if __name__ == "__main__":
    run_phase6_matching_test()
