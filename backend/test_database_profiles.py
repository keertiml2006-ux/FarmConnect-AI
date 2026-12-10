import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))

from app.database import SessionLocal, engine, Base
from app.models import (
    User, FarmerProfile, WorkerProfile, Skill, AgriculturalTask,
    Crop, Equipment, WorkerEquipmentOperation, WorkerEquipmentOwnership,
    WorkerAvailability, WorkerExperience
)
from app.seed_data import seed_karnataka_reference_data
from app.security import get_password_hash

def run_tests():
    print("=== STARTING DATABASE & PROFILES INTEGRATION TESTS ===")
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    try:
        # 1. Seed data
        seed_karnataka_reference_data(db)
        
        crops_count = db.query(Crop).count()
        skills_count = db.query(Skill).count()
        tasks_count = db.query(AgriculturalTask).count()
        equipment_count = db.query(Equipment).count()
        
        print(f"[✓] Seed data verified: {crops_count} Crops, {skills_count} Skills, {tasks_count} Tasks, {equipment_count} Equipment.")
        assert crops_count >= 10, "Expected at least 10 crops"
        assert skills_count >= 10, "Expected at least 10 skills"

        # 2. Create Farmer User & Profile (Karnataka example: Mandya)
        farmer_user = db.query(User).filter(User.email == "devagouda.mandya@farm.demo").first()
        if not farmer_user:
            farmer_user = User(
                full_name="Devegowda C.K.",
                email="devagouda.mandya@farm.demo",
                mobile_number="+919845100011",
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

        # Farmer Profile
        farmer_profile = db.query(FarmerProfile).filter(FarmerProfile.user_id == farmer_user.id).first()
        if not farmer_profile:
            farmer_profile = FarmerProfile(
                user_id=farmer_user.id,
                name=farmer_user.full_name,
                mobile_number=farmer_user.mobile_number,
                village="Pandavapura",
                district="Mandya",
                state="Karnataka",
                farm_location="Survey No. 84/3, Near Cauvery North Branch Canal, Pandavapura Taluk - 571434",
                farm_details={
                    "total_acreage": 22.5,
                    "soil_type": "Rich Red Loam with high organic carbon",
                    "irrigation_type": "Cauvery Canal Flow + Sub-surface Drip",
                    "primary_crops": ["Sugarcane (Co 86032)", "Sona Masoori Paddy"],
                    "machinery_owned": ["VST Shakti 130 DI Power Tiller"],
                    "peak_labor_requirements": "Requires 15 harvesters during Nov-Dec cane cutting"
                },
                bio="Traditional sugarcane and paddy grower with 25 years experience in Mandya basin."
            )
            db.add(farmer_profile)
            db.commit()
            db.refresh(farmer_profile)

        print(f"[✓] Farmer Profile verified: ID={farmer_profile.id}, Name='{farmer_profile.name}', Location='{farmer_profile.farm_location}'")
        assert farmer_profile.farm_details["total_acreage"] == 22.5

        # 3. Create Worker User & Profile (Karnataka example: Haveri / Byadgi operator)
        worker_user = db.query(User).filter(User.email == "manjunath.operator@work.demo").first()
        if not worker_user:
            worker_user = User(
                full_name="Manjunath Patil",
                email="manjunath.operator@work.demo",
                mobile_number="+919845200022",
                hashed_password=get_password_hash("OperatorWorker2026!"),
                village="Motebennur",
                district="Haveri",
                state="Karnataka",
                role="worker",
                is_active=True
            )
            db.add(worker_user)
            db.commit()
            db.refresh(worker_user)

        worker_profile = db.query(WorkerProfile).filter(WorkerProfile.user_id == worker_user.id).first()
        if not worker_profile:
            worker_profile = WorkerProfile(
                user_id=worker_user.id,
                name=worker_user.full_name,
                mobile_number=worker_user.mobile_number,
                village="Motebennur",
                district="Haveri",
                state="Karnataka",
                years_of_experience=7.0,
                expected_wage="₹850 / day (Machinery) | ₹550 / day (Field)",
                preferred_working_distance=25,
                qualifications_certifications=[
                    "DGCA Certified Agri-Drone Remote Pilot License",
                    "Commercial Heavy Tractor Operating License (Karnataka Transport Dept)",
                    "Organic Chilli Drying Certification (KVK Hanumanamatti, Haveri)"
                ],
                bio="Expert heavy tractor driver, drone sprayer, and harvesting crew leader covering Haveri and Gadag districts.",
                is_crew_leader=True,
                crew_size=10
            )
            db.add(worker_profile)
            db.commit()
            db.refresh(worker_profile)

        # 4. Attach Skills, Tasks, Crops
        tractor_skill = db.query(Skill).filter(Skill.name.like("%Tractor%")).first()
        drone_skill = db.query(Skill).filter(Skill.name.like("%Drone%")).first()
        chilli_task = db.query(AgriculturalTask).filter(AgriculturalTask.name.like("%Chilli%")).first()
        chilli_crop = db.query(Crop).filter(Crop.name.like("%Byadgi%")).first()
        cotton_crop = db.query(Crop).filter(Crop.name.like("%Cotton%")).first()

        worker_profile.skills = [s for s in [tractor_skill, drone_skill] if s]
        worker_profile.agricultural_activities = [t for t in [chilli_task] if t]
        worker_profile.crop_experience = [c for c in [chilli_crop, cotton_crop] if c]

        # 5. Attach Equipment Operation (Operating Ability - SEPARATE)
        drone_eq = db.query(Equipment).filter(Equipment.name.like("%Drone%")).first()
        tractor_eq = db.query(Equipment).filter(Equipment.name.like("%Mahindra%")).first()
        harvester_eq = db.query(Equipment).filter(Equipment.name.like("%Combine%")).first()

        db.query(WorkerEquipmentOperation).filter(WorkerEquipmentOperation.worker_profile_id == worker_profile.id).delete()
        if drone_eq:
            db.add(WorkerEquipmentOperation(
                worker_profile_id=worker_profile.id,
                equipment_id=drone_eq.id,
                proficiency_level="Expert / Master",
                has_license=True,
                license_number="KA-UAV-2024-8842",
                years_operating=3.0
            ))
        if harvester_eq:
            db.add(WorkerEquipmentOperation(
                worker_profile_id=worker_profile.id,
                equipment_id=harvester_eq.id,
                proficiency_level="Skilled",
                has_license=True,
                license_number="KA-17-HTR-9921",
                years_operating=5.0
            ))

        # 6. Attach Equipment Ownership (OWNERSHIP / ACCESS - SEPARATE)
        # Manjunath OWNS a Mahindra Tractor, but does NOT own the Combine Harvester (only operates it)
        db.query(WorkerEquipmentOwnership).filter(WorkerEquipmentOwnership.worker_profile_id == worker_profile.id).delete()
        if tractor_eq:
            db.add(WorkerEquipmentOwnership(
                worker_profile_id=worker_profile.id,
                equipment_id=tractor_eq.id,
                ownership_type="Sole Owner",
                make_model="Mahindra 575 DI Sarpanch (2023)",
                year_of_manufacture=2023,
                available_for_hire=True
            ))

        # 7. Availability
        db.query(WorkerAvailability).filter(WorkerAvailability.worker_profile_id == worker_profile.id).delete()
        db.add(WorkerAvailability(
            worker_profile_id=worker_profile.id,
            available_days=["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
            shift_preference="Full Day (8 hrs)",
            is_available_now=True,
            max_travel_distance_km=25
        ))

        # 8. Experience entries
        db.query(WorkerExperience).filter(WorkerExperience.worker_profile_id == worker_profile.id).delete()
        db.add(WorkerExperience(
            worker_profile_id=worker_profile.id,
            farm_name="Patil Agro Exports Farm",
            crop_name="Byadgi Chilli & Maize",
            task_performed="Rotavator Tillage & Drone Fungicide Spraying",
            location="Byadgi Taluk, Haveri",
            duration_description="4 Seasons (2022-2025)",
            supervisor_contact="+919845012345"
        ))

        db.commit()
        db.refresh(worker_profile)

        # 9. Verify separate operating vs ownership storage
        operations = db.query(WorkerEquipmentOperation).filter(WorkerEquipmentOperation.worker_profile_id == worker_profile.id).all()
        ownerships = db.query(WorkerEquipmentOwnership).filter(WorkerEquipmentOwnership.worker_profile_id == worker_profile.id).all()
        
        print(f"[✓] Worker Operating Abilities: {[op.equipment.name for op in operations]}")
        print(f"[✓] Worker Equipment Ownership: {[own.equipment.name + ' (' + own.ownership_type + ')' for own in ownerships]}")
        
        # Verify: Harvester is in operations, but NOT in ownership
        op_names = [op.equipment.name for op in operations]
        own_names = [own.equipment.name for own in ownerships]
        assert any("Combine" in name for name in op_names), "Combine harvester should be in operating skills"
        assert not any("Combine" in name for name in own_names), "Combine harvester should NOT be in ownership (only tractor owned)"
        assert any("Mahindra" in name for name in own_names), "Mahindra tractor should be in ownership"

        print("=== ALL DATABASE TABLES, RELATIONSHIPS, AND SEPARATION OF EQUIPMENT ABILITIES VERIFIED 100% ===")
    finally:
        db.close()

if __name__ == "__main__":
    run_tests()
