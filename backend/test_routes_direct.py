import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))

from app.database import SessionLocal, engine, Base
from app.models import (
    User, FarmerProfile, WorkerProfile, Skill, AgriculturalTask,
    Crop, Equipment, WorkerEquipmentOperation, WorkerEquipmentOwnership
)
from app.schemas import UserRegisterRequest, UserLoginRequest
from app.schemas_profile import (
    FarmerProfileUpdate, WorkerProfileUpdate,
    EquipmentOperationCreate, EquipmentOwnershipCreate,
    WorkerAvailabilitySchema, WorkerExperienceCreate
)
from app.routes.auth import register_user, login_user
from app.routes.profiles import (
    get_my_farmer_profile, update_my_farmer_profile,
    get_my_worker_profile, update_my_worker_profile, search_workers
)
from app.routes.dashboard import get_farmer_dashboard, get_worker_dashboard, get_admin_dashboard
from app.routes.reference import get_crops, get_skills, get_agricultural_tasks, get_equipment_catalog, get_karnataka_districts
from app.seed_data import seed_karnataka_reference_data

def run_direct_tests():
    print("=================================================================")
    print("   FARMCONNECT AI - DIRECT ENDPOINT & DATABASE PERSISTENCE TESTS ")
    print("=================================================================")

    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        # Seed catalog
        seed_karnataka_reference_data(db)
        crops = get_crops(db)
        skills = get_skills(db)
        tasks = get_agricultural_tasks(db)
        equipments = get_equipment_catalog(db)
        districts = get_karnataka_districts()

        print(f"[1] Catalogs Verified:")
        print(f"    - {len(crops)} Karnataka Crops (e.g. {crops[0].name} / {crops[0].local_kannada_name})")
        print(f"    - {len(skills)} Skills (e.g. {skills[0].name} / {skills[0].kannada_name})")
        print(f"    - {len(tasks)} Agricultural Tasks")
        print(f"    - {len(equipments)} Farm Machinery & Drone Equipment")
        print(f"    - {len(districts['districts'])} Karnataka Agricultural Districts")

        # 2. Test Farmer Registration
        farmer_req = UserRegisterRequest(
            full_name="Kempanna Gowda",
            email="kempanna.farmer@mandya.demo",
            mobile_number="+919845778899",
            password="FarmerPassword2026!",
            village="Srirangapatna",
            district="Mandya",
            state="Karnataka",
            role="farmer"
        )
        existing_f = db.query(User).filter(User.email == farmer_req.email).first()
        if existing_f:
            farmer_user = existing_f
            print(f"[2] Farmer '{farmer_req.email}' already exists in DB, continuing...")
        else:
            token_res = register_user(farmer_req, db)
            farmer_user = db.query(User).filter(User.id == token_res.user.id).first()
            print(f"[2] Farmer Registered: ID={farmer_user.id}, Role={farmer_user.role}")

        # 3. Test Agricultural Worker Registration
        worker_req = UserRegisterRequest(
            full_name="Basavaraj Bellad",
            email="basavaraj.operator@haveri.demo",
            mobile_number="+919845998877",
            password="WorkerPassword2026!",
            village="Byadgi",
            district="Haveri",
            state="Karnataka",
            role="worker"
        )
        existing_w = db.query(User).filter(User.email == worker_req.email).first()
        if existing_w:
            worker_user = existing_w
            print(f"[3] Worker '{worker_req.email}' already exists in DB, continuing...")
        else:
            token_res_w = register_user(worker_req, db)
            worker_user = db.query(User).filter(User.id == token_res_w.user.id).first()
            print(f"[3] Worker Registered: ID={worker_user.id}, Role={worker_user.role}")

        # 4. Test Login via Email & Password
        login_res_email = login_user(UserLoginRequest(identifier=farmer_req.email, password="FarmerPassword2026!"), db)
        assert login_res_email.access_token is not None
        print(f"[4] Login via Email: SUCCESS (Token generated for {login_res_email.user.email})")

        # 5. Test Login via Mobile & Password
        login_res_phone = login_user(UserLoginRequest(identifier=farmer_req.mobile_number, password="FarmerPassword2026!"), db)
        assert login_res_phone.access_token is not None
        print(f"[5] Login via Mobile Number: SUCCESS (User ID={login_res_phone.user.id})")

        # 6. Test Farmer Profile View & Update
        farmer_prof = get_my_farmer_profile(current_user=farmer_user, db=db)
        print(f"[6a] Farmer Profile Initialized: Name='{farmer_prof.name}', Village='{farmer_prof.village}'")

        farmer_update = FarmerProfileUpdate(
            name="Kempanna Gowda",
            profile_photo="https://images.unsplash.com/photo-1544717305-2782549b5136?w=200",
            mobile_number="+919845778899",
            village="Srirangapatna",
            district="Mandya",
            state="Karnataka",
            farm_location="Survey No. 112/A, Near Cauvery River Canal, Srirangapatna - 571438",
            farm_details={
                "total_acreage": 28.0,
                "soil_type": "Rich Loamy Alluvial Soil",
                "irrigation_type": "Cauvery Canal with Solar Drip Lines",
                "primary_crops": ["Sugarcane (Co 86032)", "Sona Masoori Paddy"],
                "machinery_owned": ["Mahindra 575 DI Tractor", "Rotavator"],
                "storage_capacity": "500 Bags Dry Godown"
            },
            bio="Leading sugarcane producer in Srirangapatna, employing 20+ seasonal workers."
        )
        updated_f_prof = update_my_farmer_profile(farmer_update, current_user=farmer_user, db=db)
        print(f"[6b] Farmer Profile Updated & Persisted: Acreage={updated_f_prof.farm_details['total_acreage']} Acres, Location='{updated_f_prof.farm_location}'")
        assert updated_f_prof.farm_details["total_acreage"] == 28.0

        # 7. Test Worker Profile View & Update with SEPARATE Equipment Storage
        worker_prof = get_my_worker_profile(current_user=worker_user, db=db)
        print(f"[7a] Worker Profile Initialized: Name='{worker_prof.name}'")

        drone_item = next(e for e in equipments if "Drone" in e.name)
        harvester_item = next(e for e in equipments if "Combine" in e.name)
        tractor_item = next(e for e in equipments if "Mahindra" in e.name)

        worker_update = WorkerProfileUpdate(
            name="Basavaraj Bellad",
            profile_photo="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200",
            mobile_number="+919845998877",
            village="Byadgi",
            district="Haveri",
            state="Karnataka",
            years_of_experience=8.0,
            expected_wage="₹900/day (Machinery) | ₹600/day (Field)",
            preferred_working_distance=35,
            qualifications_certifications=[
                "Licensed Commercial Drone Pilot - DGCA India",
                "Heavy Agricultural Machinery Driving License (KA-27)",
                "Quality Seed Sorter Certification - UAS Dharwad"
            ],
            bio="Certified drone sprayer and combine operator with 8 years field experience across Haveri, Gadag and Davanagere.",
            is_crew_leader=True,
            crew_size=15,
            skill_ids=[skills[0].id, skills[1].id, skills[4].id],
            task_ids=[tasks[0].id, tasks[2].id],
            crop_ids=[crops[0].id, crops[2].id, crops[3].id],
            # SEPARATE 1: Equipment Operating Skills (He can OPERATE Drone and Combine Harvester)
            equipment_operations=[
                EquipmentOperationCreate(
                    equipment_id=drone_item.id,
                    proficiency_level="Expert / Master",
                    has_license=True,
                    license_number="DGCA-AGRI-KA-2024-912",
                    years_operating=3.5
                ),
                EquipmentOperationCreate(
                    equipment_id=harvester_item.id,
                    proficiency_level="Skilled",
                    has_license=True,
                    license_number="KA-27-HV-8841",
                    years_operating=5.0
                )
            ],
            # SEPARATE 2: Equipment Ownership or Access (He OWNS a Mahindra Tractor; does NOT own the Combine)
            equipment_ownerships=[
                EquipmentOwnershipCreate(
                    equipment_id=tractor_item.id,
                    ownership_type="Sole Owner",
                    make_model="Mahindra 575 DI (2023 Model)",
                    year_of_manufacture=2023,
                    available_for_hire=True
                )
            ],
            availability=WorkerAvailabilitySchema(
                available_days=["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
                shift_preference="Full Day (8 hrs)",
                is_available_now=True,
                max_travel_distance_km=35
            ),
            experiences=[
                WorkerExperienceCreate(
                    farm_name="Haveri Chilli Cooperative",
                    crop_name="Byadgi Chilli",
                    task_performed="Drone Foliar Fungicide Spraying & Harvesting",
                    location="Byadgi APMC Agricultural Belt",
                    duration_description="4 Seasons (2022-2025)",
                    supervisor_contact="+919845001122"
                )
            ]
        )
        updated_w_prof = update_my_worker_profile(worker_update, current_user=worker_user, db=db)
        print(f"[7b] Worker Profile Updated & Persisted:")
        print(f"     - Operating Abilities: {[op.equipment_name for op in updated_w_prof.equipment_operating_skills]}")
        print(f"     - Equipment Ownership: {[own.equipment_name + ' (' + own.ownership_type + ')' for own in updated_w_prof.equipment_ownership_and_access]}")
        print(f"     - Crop Experience: {[c.name for c in updated_w_prof.crop_experience]}")
        
        # Verify strict separation
        assert len(updated_w_prof.equipment_operating_skills) == 2
        assert len(updated_w_prof.equipment_ownership_and_access) == 1
        assert "Combine" in updated_w_prof.equipment_operating_skills[1].equipment_name
        assert "Mahindra" in updated_w_prof.equipment_ownership_and_access[0].equipment_name

        # 8. Test Search Workers with Filters
        search_results = search_workers(district="Haveri", equipment_operator_only=True, db=db)
        print(f"[8] Search Workers (District='Haveri', EquipmentOperator=True): Found {len(search_results)} matching worker(s)")
        assert len(search_results) >= 1

        # 9. Test Dashboards
        f_dash = get_farmer_dashboard(current_user=farmer_user, db=db)
        w_dash = get_worker_dashboard(current_user=worker_user, db=db)
        print(f"[9] Dashboards Verified: Farmer Active Postings={f_dash['stats']['active_postings']}, Worker Shifts={w_dash['stats']['completed_shifts']}")

        # 10. Direct Database Persistence Check in SQLite / PostgreSQL
        db_f = db.query(FarmerProfile).filter(FarmerProfile.user_id == farmer_user.id).first()
        db_w = db.query(WorkerProfile).filter(WorkerProfile.user_id == worker_user.id).first()
        db_ops = db.query(WorkerEquipmentOperation).filter(WorkerEquipmentOperation.worker_profile_id == db_w.id).all()
        db_owns = db.query(WorkerEquipmentOwnership).filter(WorkerEquipmentOwnership.worker_profile_id == db_w.id).all()

        assert db_f is not None and db_f.farm_details["total_acreage"] == 28.0
        assert db_w is not None and len(db_ops) == 2 and len(db_owns) == 1
        print(f"[10] Direct Database Verification: All records persisted across tables.")

        print("\n=================================================================")
        print("   ALL 10 API & DATABASE INTEGRATION TESTS COMPLETED SUCCESSFULLY! ")
        print("=================================================================\n")

    finally:
        db.close()

if __name__ == "__main__":
    run_direct_tests()
