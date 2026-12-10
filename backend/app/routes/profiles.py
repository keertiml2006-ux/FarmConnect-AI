from typing import List, Optional
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_, and_

from app.database import get_db
from app.models import (
    User,
    FarmerProfile,
    WorkerProfile,
    Skill,
    AgriculturalTask,
    Crop,
    Equipment,
    WorkerEquipmentOperation,
    WorkerEquipmentOwnership,
    WorkerAvailability,
    WorkerExperience
)
from app.schemas_profile import (
    FarmerProfileResponse,
    FarmerProfileUpdate,
    WorkerProfileResponse,
    WorkerProfileUpdate,
    EquipmentOperationResponse,
    EquipmentOwnershipResponse,
    WorkerAvailabilitySchema,
    WorkerExperienceResponse
)
from app.security import get_current_user, require_roles

router = APIRouter(prefix="/api/profiles", tags=["Profiles"])

def format_worker_response(worker: WorkerProfile) -> WorkerProfileResponse:
    """Helper to assemble worker response ensuring clean separation of operation and ownership."""
    operating_list = []
    for op in worker.equipment_operations:
        operating_list.append(
            EquipmentOperationResponse(
                id=op.id,
                equipment_id=op.equipment_id,
                equipment_name=op.equipment.name if op.equipment else "Unknown Equipment",
                equipment_category=op.equipment.category if op.equipment else "General",
                proficiency_level=op.proficiency_level,
                has_license=op.has_license,
                license_number=op.license_number,
                years_operating=op.years_operating
            )
        )

    ownership_list = []
    for own in worker.equipment_ownerships:
        ownership_list.append(
            EquipmentOwnershipResponse(
                id=own.id,
                equipment_id=own.equipment_id,
                equipment_name=own.equipment.name if own.equipment else "Unknown Equipment",
                equipment_category=own.equipment.category if own.equipment else "General",
                ownership_type=own.ownership_type,
                make_model=own.make_model,
                year_of_manufacture=own.year_of_manufacture,
                available_for_hire=own.available_for_hire
            )
        )

    avail = None
    if worker.availability:
        avail = WorkerAvailabilitySchema(
            available_days=worker.availability.available_days or [],
            shift_preference=worker.availability.shift_preference,
            is_available_now=worker.availability.is_available_now,
            max_travel_distance_km=worker.availability.max_travel_distance_km
        )

    exps = [
        WorkerExperienceResponse(
            id=e.id,
            farm_name=e.farm_name,
            crop_name=e.crop_name,
            task_performed=e.task_performed,
            location=e.location,
            duration_description=e.duration_description,
            supervisor_contact=e.supervisor_contact
        )
        for e in worker.experiences
    ]

    return WorkerProfileResponse(
        id=worker.id,
        user_id=worker.user_id,
        name=worker.name,
        profile_photo=worker.profile_photo,
        mobile_number=worker.mobile_number,
        village=worker.village,
        district=worker.district,
        state=worker.state,
        years_of_experience=worker.years_of_experience,
        expected_wage=worker.expected_wage,
        preferred_working_distance=worker.preferred_working_distance,
        qualifications_certifications=worker.qualifications_certifications or [],
        work_categories=worker.work_categories or [],
        bio=worker.bio,
        is_crew_leader=worker.is_crew_leader,
        crew_size=worker.crew_size,
        skills=worker.skills,
        agricultural_activities=worker.agricultural_activities,
        crop_experience=worker.crop_experience,
        equipment_operating_skills=operating_list,
        equipment_ownership_and_access=ownership_list,
        availability=avail,
        experiences=exps,
        created_at=worker.created_at,
        updated_at=worker.updated_at
    )


# ================= FARMER PROFILE ENDPOINTS =================

@router.get("/farmer/me", response_model=FarmerProfileResponse)
def get_my_farmer_profile(
    current_user: User = Depends(require_roles(["farmer", "admin"])),
    db: Session = Depends(get_db)
):
    """Retrieve the authenticated farmer's profile, auto-initializing if new."""
    profile = db.query(FarmerProfile).filter(FarmerProfile.user_id == current_user.id).first()
    if not profile:
        profile = FarmerProfile(
            user_id=current_user.id,
            name=current_user.full_name,
            mobile_number=current_user.mobile_number,
            village=current_user.village,
            district=current_user.district,
            state=current_user.state or "Karnataka",
            farm_location=f"Survey No. 42, {current_user.village}, {current_user.district}",
            farm_details={
                "total_acreage": 15.0,
                "soil_type": "Red Sandy Loam",
                "irrigation_type": "Borewell & Canal",
                "primary_crops": ["Sugarcane", "Sona Masoori Paddy"]
            },
            bio="Progressive farmer focused on high-yield sustainable agriculture."
        )
        db.add(profile)
        db.commit()
        db.refresh(profile)

    return FarmerProfileResponse.model_validate(profile)


@router.put("/farmer/me", response_model=FarmerProfileResponse)
def update_my_farmer_profile(
    req: FarmerProfileUpdate,
    current_user: User = Depends(require_roles(["farmer", "admin"])),
    db: Session = Depends(get_db)
):
    """Update farmer profile details, location, and farm characteristics."""
    profile = db.query(FarmerProfile).filter(FarmerProfile.user_id == current_user.id).first()
    if not profile:
        profile = FarmerProfile(user_id=current_user.id, name=req.name, mobile_number=req.mobile_number, village=req.village, district=req.district, state=req.state)
        db.add(profile)

    profile.name = req.name.strip()
    profile.profile_photo = req.profile_photo
    profile.mobile_number = req.mobile_number.strip()
    profile.village = req.village.strip()
    profile.district = req.district.strip()
    profile.state = req.state.strip()
    profile.farm_location = req.farm_location
    profile.farm_details = req.farm_details or {}
    profile.bio = req.bio
    profile.updated_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(profile)
    return FarmerProfileResponse.model_validate(profile)


@router.get("/farmer/{farmer_id}", response_model=FarmerProfileResponse)
def get_farmer_public_profile(farmer_id: int, db: Session = Depends(get_db)):
    """View public farmer profile."""
    profile = db.query(FarmerProfile).filter(FarmerProfile.id == farmer_id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Farmer profile not found")
    return FarmerProfileResponse.model_validate(profile)


# ================= WORKER PROFILE ENDPOINTS =================

@router.get("/worker/me", response_model=WorkerProfileResponse)
def get_my_worker_profile(
    current_user: User = Depends(require_roles(["worker", "admin"])),
    db: Session = Depends(get_db)
):
    """Retrieve the authenticated worker's profile, auto-initializing with default structure if new."""
    worker = db.query(WorkerProfile).filter(WorkerProfile.user_id == current_user.id).first()
    if not worker:
        worker = WorkerProfile(
            user_id=current_user.id,
            name=current_user.full_name,
            mobile_number=current_user.mobile_number,
            village=current_user.village,
            district=current_user.district,
            state=current_user.state or "Karnataka",
            years_of_experience=4.5,
            expected_wage="₹550 / day",
            preferred_working_distance=15,
            qualifications_certifications=["Trained Agricultural Labourer - Mandya KVK"],
            bio="Experienced in paddy harvesting, sugarcane cutting, and tractor tilling across Mandya and Mysuru districts.",
            is_crew_leader=False,
            crew_size=1
        )
        db.add(worker)
        db.commit()
        db.refresh(worker)

        # Initialize default availability
        availability = WorkerAvailability(
            worker_profile_id=worker.id,
            available_days=["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
            shift_preference="Full Day (8 hrs)",
            is_available_now=True,
            max_travel_distance_km=15
        )
        db.add(availability)
        db.commit()
        db.refresh(worker)

    return format_worker_response(worker)


@router.put("/worker/me", response_model=WorkerProfileResponse)
def update_my_worker_profile(
    req: WorkerProfileUpdate,
    current_user: User = Depends(require_roles(["worker", "admin"])),
    db: Session = Depends(get_db)
):
    """
    Comprehensive update of worker profile:
    - Personal info & wages
    - Relational Skills, Agricultural Activities & Crops
    - Equipment Operating Skills (Ability)
    - Equipment Ownership / Access (Possession)
    - Schedule Availability & Work Experience history
    """
    worker = db.query(WorkerProfile).filter(WorkerProfile.user_id == current_user.id).first()
    if not worker:
        worker = WorkerProfile(
            user_id=current_user.id,
            name=req.name,
            mobile_number=req.mobile_number,
            village=req.village,
            district=req.district,
            state=req.state
        )
        db.add(worker)
        db.commit()
        db.refresh(worker)

    # 1. Update basic fields
    worker.name = req.name.strip()
    worker.profile_photo = req.profile_photo
    worker.mobile_number = req.mobile_number.strip()
    worker.village = req.village.strip()
    worker.district = req.district.strip()
    worker.state = req.state.strip()
    worker.years_of_experience = req.years_of_experience
    worker.expected_wage = req.expected_wage
    worker.preferred_working_distance = req.preferred_working_distance
    worker.qualifications_certifications = req.qualifications_certifications
    if req.work_categories is not None:
        worker.work_categories = req.work_categories
    worker.bio = req.bio
    worker.is_crew_leader = req.is_crew_leader
    worker.crew_size = req.crew_size
    worker.updated_at = datetime.now(timezone.utc)

    # 2. Update relational Many-to-Many associations
    if req.skill_ids is not None:
        skills = db.query(Skill).filter(Skill.id.in_(req.skill_ids)).all()
        worker.skills = skills

    if req.task_ids is not None:
        tasks = db.query(AgriculturalTask).filter(AgriculturalTask.id.in_(req.task_ids)).all()
        worker.agricultural_activities = tasks

    if req.crop_ids is not None:
        crops = db.query(Crop).filter(Crop.id.in_(req.crop_ids)).all()
        worker.crop_experience = crops

    # 3. Update Equipment Operating Skills (Ability)
    db.query(WorkerEquipmentOperation).filter(WorkerEquipmentOperation.worker_profile_id == worker.id).delete()
    for op in req.equipment_operations:
        new_op = WorkerEquipmentOperation(
            worker_profile_id=worker.id,
            equipment_id=op.equipment_id,
            proficiency_level=op.proficiency_level,
            has_license=op.has_license,
            license_number=op.license_number,
            years_operating=op.years_operating
        )
        db.add(new_op)

    # 4. Update Equipment Ownership / Access (Possession)
    db.query(WorkerEquipmentOwnership).filter(WorkerEquipmentOwnership.worker_profile_id == worker.id).delete()
    for own in req.equipment_ownerships:
        new_own = WorkerEquipmentOwnership(
            worker_profile_id=worker.id,
            equipment_id=own.equipment_id,
            ownership_type=own.ownership_type,
            make_model=own.make_model,
            year_of_manufacture=own.year_of_manufacture,
            available_for_hire=own.available_for_hire
        )
        db.add(new_own)

    # 5. Update Availability
    if req.availability:
        avail = db.query(WorkerAvailability).filter(WorkerAvailability.worker_profile_id == worker.id).first()
        if not avail:
            avail = WorkerAvailability(worker_profile_id=worker.id)
            db.add(avail)
        avail.available_days = req.availability.available_days
        avail.shift_preference = req.availability.shift_preference
        avail.is_available_now = req.availability.is_available_now
        avail.max_travel_distance_km = req.availability.max_travel_distance_km

    # 6. Update Experience entries
    if req.experiences is not None:
        db.query(WorkerExperience).filter(WorkerExperience.worker_profile_id == worker.id).delete()
        for exp in req.experiences:
            new_exp = WorkerExperience(
                worker_profile_id=worker.id,
                farm_name=exp.farm_name,
                crop_name=exp.crop_name,
                task_performed=exp.task_performed,
                location=exp.location,
                duration_description=exp.duration_description,
                supervisor_contact=exp.supervisor_contact
            )
            db.add(new_exp)

    db.commit()
    db.refresh(worker)
    return format_worker_response(worker)


@router.get("/worker/{worker_id}", response_model=WorkerProfileResponse)
def get_worker_public_profile(worker_id: int, db: Session = Depends(get_db)):
    """View public worker profile by ID."""
    worker = db.query(WorkerProfile).filter(WorkerProfile.id == worker_id).first()
    if not worker:
        raise HTTPException(status_code=404, detail="Worker profile not found")
    return format_worker_response(worker)


@router.get("/workers", response_model=List[WorkerProfileResponse])
def search_workers(
    district: Optional[str] = None,
    crop_name: Optional[str] = None,
    equipment_operator_only: bool = False,
    min_experience: Optional[float] = None,
    limit: int = 20,
    db: Session = Depends(get_db)
):
    """Search and browse agricultural workers and machine operators."""
    query = db.query(WorkerProfile)

    if district:
        query = query.filter(WorkerProfile.district.ilike(f"%{district}%"))
    if min_experience:
        query = query.filter(WorkerProfile.years_of_experience >= min_experience)
    if equipment_operator_only:
        query = query.join(WorkerProfile.equipment_operations).distinct()

    workers = query.limit(int(limit)).all()
    return [format_worker_response(w) for w in workers]
