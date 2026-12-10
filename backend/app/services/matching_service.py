import re
from datetime import datetime, timezone
from typing import List, Dict, Any, Optional, Tuple
from sqlalchemy.orm import Session
from sqlalchemy import desc

from app.models import (
    User, 
    WorkerProfile, 
    JobPosting, 
    JobApplication, 
    WorkerBooking, 
    ApplicationNotification,
    Skill,
    Crop,
    AgriculturalTask,
    Equipment
)
from app.schemas_matching import (
    ScoreBreakdown, 
    WorkerMatchResponse, 
    JobMatchResponse, 
    MatchingSummaryResponse
)

# Configurable weights summing to 1.0 (100%)
DEFAULT_MATCHING_WEIGHTS: Dict[str, float] = {
    "skills": 0.25,        # 25%
    "location": 0.20,      # 20%
    "experience": 0.15,    # 15%
    "availability": 0.15,  # 15%
    "wage": 0.10,          # 10%
    "equipment": 0.10,     # 10%
    "crop_activity": 0.05  # 5%
}


def parse_numeric_wage(wage_str: Any) -> float:
    """Extract numeric wage from formatted string like '₹550 / day' or number."""
    if isinstance(wage_str, (int, float)):
        return float(wage_str)
    if not wage_str:
        return 500.0
    digits = re.findall(r'\d+(?:\.\d+)?', str(wage_str))
    if digits:
        return float(digits[0])
    return 500.0


def parse_work_day_name(work_date_str: str) -> Optional[str]:
    """Extract day of week (e.g. 'Monday', 'Tuesday') from date string."""
    if not work_date_str:
        return None
    for fmt in ("%Y-%m-%d", "%d-%m-%Y", "%d/%m/%Y", "%Y/%m/%d"):
        try:
            dt = datetime.strptime(work_date_str.strip(), fmt)
            return dt.strftime("%A")
        except ValueError:
            continue
    return None


class AIMatchingEngine:
    def __init__(self, weights: Optional[Dict[str, float]] = None):
        self.weights = weights or DEFAULT_MATCHING_WEIGHTS

    def evaluate_worker_for_job(
        self, 
        worker: User, 
        job: JobPosting, 
        db: Session,
        existing_application: Optional[JobApplication] = None,
        has_been_invited: bool = False
    ) -> Optional[WorkerMatchResponse]:
        """
        Calculates transparent weighted matching percentage and reasons
        for a specific worker against an agricultural job posting.
        Returns None if worker is strictly ineligible.
        """
        # Mandatory Eligibility Checks
        if not worker.is_active or worker.role != "worker":
            return None

        profile: Optional[WorkerProfile] = worker.worker_profile
        if not profile:
            return None

        # Check if already booked for this specific job
        existing_booking = db.query(WorkerBooking).filter(
            WorkerBooking.job_id == job.id,
            WorkerBooking.worker_id == worker.id,
            WorkerBooking.status.in_(["Confirmed", "In Progress", "Completed"])
        ).first()
        if existing_booking:
            return None  # Worker is already hired for this job

        reasons: List[str] = []

        # ----------------------------------------------------
        # 1. Skills Matching (25%)
        # ----------------------------------------------------
        job_skills = [s.strip().lower() for s in (job.required_skills or []) if s.strip()]
        worker_skills = [s.name.strip().lower() for s in profile.skills] if profile.skills else []
        worker_skill_display = [s.name for s in profile.skills] if profile.skills else []
        for category in profile.work_categories or []:
            if category.lower() not in worker_skills:
                worker_skills.append(category.lower())
                worker_skill_display.append(category)

        if not job_skills:
            skills_score = 1.0
            reasons.append("Task welcomes general agricultural labor; no specialized skill certificate mandatory.")
        else:
            matched_skills = []
            for js in job_skills:
                for ws in worker_skills:
                    if js in ws or ws in js:
                        matched_skills.append(js)
                        break
            match_ratio = len(matched_skills) / len(job_skills)
            skills_score = match_ratio
            if match_ratio >= 1.0:
                reasons.append(f"Mastery: Certified for all {len(job_skills)} required skill(s) ({', '.join(job.required_skills)}).")
            elif match_ratio > 0:
                reasons.append(f"Partial Skill: Matches {len(matched_skills)} of {len(job_skills)} required skills.")
            else:
                reasons.append(f"Skill Gap: Lacks direct experience in required skills ({', '.join(job.required_skills)}).")

        # ----------------------------------------------------
        # 2. Location Matching (20%)
        # ----------------------------------------------------
        worker_village = (worker.village or profile.village or "").strip().lower()
        worker_district = (worker.district or profile.district or "").strip().lower()
        job_loc = (job.work_location or "").strip().lower()
        farmer = job.farmer
        farmer_district = (farmer.district if farmer else "").strip().lower()
        farmer_village = (farmer.village if farmer else "").strip().lower()

        if worker_village and (worker_village in job_loc or worker_village in farmer_village):
            loc_score = 1.0
            reasons.append(f"Hyperlocal match: Resident in local area ({worker.village}). Zero travel delays.")
        elif worker_district and (worker_district in job_loc or worker_district in farmer_district):
            loc_score = 0.85
            reasons.append(f"District proximity: Located within {worker.district} district boundaries.")
        elif (worker.state or "").lower() == "karnataka":
            loc_score = 0.40
            reasons.append(f"Intra-state candidate from {worker.district} (Travel accommodation may be required).")
        else:
            loc_score = 0.15
            reasons.append(f"Inter-state distance ({worker.district}, {worker.state}).")

        # ----------------------------------------------------
        # 3. Experience Matching (15%)
        # ----------------------------------------------------
        req_exp = float(job.required_experience_years or 0.0)
        worker_exp = float(profile.years_of_experience or 0.0)

        if req_exp <= 0.0:
            exp_score = 1.0
            reasons.append(f"Entry-level accessible; candidate brings {worker_exp:g} years field experience.")
        else:
            exp_ratio = worker_exp / req_exp
            if exp_ratio >= 1.0:
                exp_score = 1.0
                reasons.append(f"Meets experience criteria: {worker_exp:g} yrs field experience (Required: {req_exp:g} yrs).")
            else:
                exp_score = max(0.25, exp_ratio)
                reasons.append(f"Developing proficiency: {worker_exp:g} yrs experience vs {req_exp:g} yrs specified.")

        # ----------------------------------------------------
        # 4. Availability Matching (15%)
        # ----------------------------------------------------
        availability = profile.availability
        avail_score = 1.0
        avail_status_str = "Available"

        # Check for schedule collision on work date with other confirmed bookings
        has_conflict = db.query(WorkerBooking).filter(
            WorkerBooking.worker_id == worker.id,
            WorkerBooking.work_date == job.work_date,
            WorkerBooking.status.in_(["Confirmed", "In Progress"])
        ).first()

        if has_conflict:
            avail_score = 0.0
            avail_status_str = "Busy / Conflicting Shift"
            reasons.append(f"Schedule conflict: Worker already has a confirmed farm shift on {job.work_date}.")
        elif availability and not availability.is_available_now:
            avail_score = 0.30
            avail_status_str = "Roster Pause"
            reasons.append("Worker marked status as taking a seasonal break or temporarily unavailable.")
        else:
            work_day = parse_work_day_name(job.work_date)
            if availability and availability.available_days and work_day:
                available_days_lower = [d.lower() for d in availability.available_days]
                if work_day.lower() in available_days_lower:
                    avail_score = 1.0
                    reasons.append(f"Available on scheduled work day ({work_day}, {job.work_date}).")
                else:
                    avail_score = 0.40
                    reasons.append(f"Shift falls on {work_day}, outside worker's preferred days ({', '.join(availability.available_days)}).")
            else:
                avail_score = 1.0
                reasons.append("Open availability for immediate agricultural dispatch.")

        # ----------------------------------------------------
        # 5. Wage Compatibility (10%)
        # ----------------------------------------------------
        farmer_wage = float(job.wage_per_worker or 500.0)
        worker_wage = parse_numeric_wage(profile.expected_wage)

        if worker_wage <= farmer_wage:
            wage_score = 1.0
            reasons.append(f"Wage compatible: Worker expectation (₹{worker_wage:,.0f}) within offered budget (₹{farmer_wage:,.0f}/{job.wage_type}).")
        else:
            diff_pct = (worker_wage - farmer_wage) / farmer_wage
            if diff_pct <= 0.15:
                wage_score = 0.80
                reasons.append(f"Negotiable rate: Worker expected ₹{worker_wage:,.0f} vs offered ₹{farmer_wage:,.0f} (within 15% range).")
            elif diff_pct <= 0.30:
                wage_score = 0.50
                reasons.append(f"Rate variance: Expects ₹{worker_wage:,.0f} vs offered ₹{farmer_wage:,.0f}.")
            else:
                wage_score = 0.20
                reasons.append(f"Significant wage gap: Worker expected quote of ₹{worker_wage:,.0f}.")

        # ----------------------------------------------------
        # 6. Equipment Compatibility (10%)
        # ----------------------------------------------------
        job_equipment = [eq.strip().lower() for eq in (job.required_equipment or []) if eq.strip()]
        worker_operable_objs = profile.equipment_operations or []
        worker_operable_names = [op.equipment.name for op in worker_operable_objs if op.equipment]
        worker_operable_lower = [name.lower() for name in worker_operable_names]

        if not job_equipment:
            equip_score = 1.0
            reasons.append("Standard manual tools only; no heavy equipment operation required.")
        else:
            matched_equip = []
            for je in job_equipment:
                for we in worker_operable_lower:
                    if je in we or we in je:
                        matched_equip.append(je)
                        break
            equip_ratio = len(matched_equip) / len(job_equipment)
            equip_score = equip_ratio
            if equip_ratio >= 1.0:
                reasons.append(f"Machinery expert: Qualified to operate required equipment ({', '.join(job.required_equipment)}).")
            elif equip_ratio > 0:
                reasons.append(f"Partial Machinery: Can operate {len(matched_equip)} of {len(job_equipment)} required machines.")
            else:
                reasons.append(f"Lacks certified operation records for {', '.join(job.required_equipment)}.")

        # ----------------------------------------------------
        # 7. Crop & Agricultural Activity Experience (5%)
        # ----------------------------------------------------
        job_crop = (job.crop_type or "").strip().lower()
        job_act = (job.activity or "").strip().lower()

        worker_crops = [c.name.lower() for c in profile.crop_experience] if profile.crop_experience else []
        worker_tasks = [t.name.lower() for t in profile.agricultural_activities] if profile.agricultural_activities else []
        worker_tasks.extend(category.lower() for category in (profile.work_categories or []))
        past_exps = profile.experiences or []
        for pe in past_exps:
            if pe.crop_name:
                worker_crops.append(pe.crop_name.lower())
            if pe.task_performed:
                worker_tasks.append(pe.task_performed.lower())

        crop_matched = any(job_crop in wc or wc in job_crop for wc in worker_crops) if job_crop else True
        task_matched = any(job_act in wt or wt in job_act for wt in worker_tasks) if job_act else True

        crop_act_score = (1.0 if crop_matched else 0.3) * 0.5 + (1.0 if task_matched else 0.3) * 0.5
        if crop_matched and task_matched:
            reasons.append(f"Crop & Activity match: Proven track record in {job.crop_type} and {job.activity}.")
        elif crop_matched:
            reasons.append(f"Crop experience: Hands-on familiarity with {job.crop_type} crop cycles.")
        elif task_matched:
            reasons.append(f"Task experience: Skilled in {job.activity} field operations.")

        # ----------------------------------------------------
        # Total Weighted Matching Percentage
        # ----------------------------------------------------
        total_percentage = round(
            (
                self.weights["skills"] * skills_score +
                self.weights["location"] * loc_score +
                self.weights["experience"] * exp_score +
                self.weights["availability"] * avail_score +
                self.weights["wage"] * wage_score +
                self.weights["equipment"] * equip_score +
                self.weights["crop_activity"] * crop_act_score
            ) * 100
        )
        total_percentage = max(5, min(100, total_percentage))

        breakdown = ScoreBreakdown(
            skills=round(skills_score * 100, 1),
            location=round(loc_score * 100, 1),
            experience=round(exp_score * 100, 1),
            availability=round(avail_score * 100, 1),
            wage=round(wage_score * 100, 1),
            equipment=round(equip_score * 100, 1),
            crop_activity=round(crop_act_score * 100, 1)
        )

        has_applied = existing_application is not None and existing_application.status != "Withdrawn"
        app_status = existing_application.status if has_applied else None

        avail_days = availability.available_days if availability and availability.available_days else []

        crop_names = [c.name for c in profile.crop_experience] if profile.crop_experience else []

        return WorkerMatchResponse(
            worker_id=worker.id,
            name=worker.full_name,
            profile_photo=profile.profile_photo,
            village=worker.village or profile.village,
            district=worker.district or profile.district,
            mobile_number=worker.mobile_number,
            skills=worker_skill_display,
            years_of_experience=worker_exp,
            availability_status=avail_status_str,
            available_days=avail_days,
            expected_wage=profile.expected_wage or "₹550 / day",
            equipment_operating_skills=worker_operable_names,
            crop_experience=crop_names,
            matching_percentage=total_percentage,
            score_breakdown=breakdown,
            reasons=reasons,
            has_applied=has_applied,
            application_status=app_status,
            has_been_invited=has_been_invited
        )

    def rank_workers_for_job(self, job: JobPosting, db: Session, limit: int = 50) -> List[WorkerMatchResponse]:
        """
        Ranks all active eligible agricultural workers for a farmer's job.
        Sorted from highest matching score to lowest.
        """
        workers = db.query(User).filter(
            User.role == "worker",
            User.is_active == True
        ).all()

        # Existing applications for this job
        apps = db.query(JobApplication).filter(JobApplication.job_id == job.id).all()
        app_by_worker = {a.worker_id: a for a in apps}

        # Check existing invitations
        invites = db.query(ApplicationNotification).filter(
            ApplicationNotification.related_job_id == job.id,
            ApplicationNotification.notification_type == "job_invitation"
        ).all()
        invited_worker_ids = {n.user_id for n in invites}

        scored_candidates: List[WorkerMatchResponse] = []
        for w in workers:
            match = self.evaluate_worker_for_job(
                worker=w,
                job=job,
                db=db,
                existing_application=app_by_worker.get(w.id),
                has_been_invited=(w.id in invited_worker_ids)
            )
            if match is not None:
                scored_candidates.append(match)

        # Sort highest matching percentage first
        scored_candidates.sort(key=lambda x: x.matching_percentage, reverse=True)
        return scored_candidates[:limit]

    def rank_jobs_for_worker(self, worker: User, db: Session, limit: int = 50) -> List[JobMatchResponse]:
        """
        Ranks all active available jobs for a worker.
        Sorted from highest matching score to lowest.
        """
        if not worker.is_active or worker.role != "worker" or not worker.worker_profile:
            return []

        active_jobs = db.query(JobPosting).join(JobPosting.farmer).filter(
            JobPosting.status == "Active",
            JobPosting.workers_required > JobPosting.workers_hired,
            User.role == "farmer",
            User.is_active.is_(True)
        ).all()

        apps = db.query(JobApplication).filter(JobApplication.worker_id == worker.id).all()
        app_by_job = {a.job_id: a for a in apps}

        scored_jobs: List[JobMatchResponse] = []
        for job in active_jobs:
            # Check remaining vacancies
            vacancies = (job.workers_required or 0) - (job.workers_hired or 0)
            if vacancies <= 0:
                continue

            worker_match = self.evaluate_worker_for_job(
                worker=worker,
                job=job,
                db=db,
                existing_application=app_by_job.get(job.id)
            )
            if worker_match is not None:
                farmer = job.farmer
                scored_jobs.append(
                    JobMatchResponse(
                        job_id=job.id,
                        title=job.title,
                        crop_type=job.crop_type,
                        activity=job.activity,
                        description=job.description,
                        farmer_name=farmer.full_name if farmer else "Farmer",
                        farmer_village=farmer.village if farmer else "",
                        farmer_district=farmer.district if farmer else "",
                        work_location=job.work_location,
                        work_date=job.work_date,
                        start_time=job.start_time,
                        duration=job.duration,
                        wage_per_worker=float(job.wage_per_worker),
                        wage_type=job.wage_type,
                        workers_required=job.workers_required,
                        workers_hired=job.workers_hired or 0,
                        vacancies=vacancies,
                        required_skills=job.required_skills or [],
                        required_equipment=job.required_equipment or [],
                        matching_percentage=worker_match.matching_percentage,
                        score_breakdown=worker_match.score_breakdown,
                        reasons=worker_match.reasons,
                        has_applied=worker_match.has_applied,
                        application_status=worker_match.application_status
                    )
                )

        scored_jobs.sort(key=lambda x: x.matching_percentage, reverse=True)
        return scored_jobs[:limit]

    def get_job_matching_summary(self, job: JobPosting, db: Session) -> MatchingSummaryResponse:
        """Computes high-level distribution metrics for farmer oversight."""
        candidates = self.rank_workers_for_job(job=job, db=db, limit=200)
        total_workers = db.query(User).filter(User.role == "worker", User.is_active == True).count()

        top_score = candidates[0].matching_percentage if candidates else 0
        avg_score = round(sum(c.matching_percentage for c in candidates) / len(candidates)) if candidates else 0

        return MatchingSummaryResponse(
            job_id=job.id,
            job_title=job.title,
            total_candidates_analyzed=total_workers,
            eligible_candidates_count=len(candidates),
            top_match_percentage=top_score,
            average_match_percentage=avg_score,
            weights_used=self.weights
        )


matching_engine = AIMatchingEngine()
