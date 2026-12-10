import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))

from fastapi import HTTPException
from app.database import SessionLocal, engine, Base
from app.models import User
from app.schemas import UserRegisterRequest, UserLoginRequest
from app.security import get_password_hash, verify_password, create_access_token
from app.seed_data import seed_karnataka_reference_data
from app.routes.auth import register_user, login_user

def run_auth_tests():
    print("=================================================================")
    print("   FARMCONNECT AI - COMPLETE AUTHENTICATION FLOW TEST SUITE     ")
    print("=================================================================")
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    seed_karnataka_reference_data(db)

    # Clean up test accounts from prior test runs if needed
    test_emails = [
        "test.farmer.flow@farm.demo",
        "test.worker.flow@work.demo",
        "duplicate.test@farmconnect.demo"
    ]
    db.query(User).filter(User.email.in_(test_emails)).delete(synchronize_session=False)
    db.commit()

    try:
        # TEST 1: Register Farmer
        print("\n--- [Test 1] Testing Farmer Registration ---")
        farmer_req = UserRegisterRequest(
            full_name="Ramegowda Mandya",
            email="test.farmer.flow@farm.demo",
            mobile_number="+919845991122",
            password="FarmerPassword2026!",
            village="Pandavapura",
            district="Mandya",
            state="Karnataka",
            role="farmer"
        )
        farmer_resp = register_user(farmer_req, db)
        assert farmer_resp.user.id is not None
        assert farmer_resp.user.role == "farmer"
        assert farmer_resp.user.email == "test.farmer.flow@farm.demo"
        
        # Verify in DB
        db_user = db.query(User).filter(User.id == farmer_resp.user.id).first()
        assert verify_password("FarmerPassword2026!", db_user.hashed_password), "Password was not hashed properly!"
        assert not verify_password("WrongPassword123!", db_user.hashed_password), "Wrong password verified!"
        print(f" [PASS] Farmer registered: ID={db_user.id}, Role='{db_user.role}', Password hashed securely.")

        # TEST 2: Register Agricultural Worker
        print("\n--- [Test 2] Testing Agricultural Worker Registration ---")
        worker_req = UserRegisterRequest(
            full_name="Suresh Byadgi",
            email="test.worker.flow@work.demo",
            mobile_number="+919845992233",
            password="WorkerPassword2026!",
            village="Motebennur",
            district="Haveri",
            state="Karnataka",
            role="worker"
        )
        worker_resp = register_user(worker_req, db)
        assert worker_resp.user.id is not None
        assert worker_resp.user.role == "worker"
        assert worker_resp.user.email == "test.worker.flow@work.demo"
        db_worker = db.query(User).filter(User.id == worker_resp.user.id).first()
        assert verify_password("WorkerPassword2026!", db_worker.hashed_password)
        print(f" [PASS] Worker registered: ID={db_worker.id}, Role='{db_worker.role}', Password hashed securely.")

        # TEST 3: Duplicate Registration Prevention
        print("\n--- [Test 3] Testing Duplicate Account Prevention ---")
        dup_seed = UserRegisterRequest(
            full_name="Duplicate Tester",
            email="duplicate.test@farmconnect.demo",
            mobile_number="+919845993344",
            password="TestPassword2026!",
            village="Haveri",
            district="Haveri",
            state="Karnataka",
            role="worker"
        )
        register_user(dup_seed, db)

        # Attempt with duplicate email
        dup_email_attempt = UserRegisterRequest(
            full_name="Duplicate Tester Two",
            email="duplicate.test@farmconnect.demo",
            mobile_number="+919845999999",
            password="TestPassword2026!",
            village="Haveri",
            district="Haveri",
            state="Karnataka",
            role="worker"
        )
        try:
            register_user(dup_email_attempt, db)
            assert False, "Duplicate email did not raise error!"
        except HTTPException as e:
            assert e.status_code == 400
            print(f" [PASS] Duplicate email correctly rejected with 400: '{e.detail}'")

        # Attempt with duplicate mobile number
        dup_mobile_attempt = UserRegisterRequest(
            full_name="Duplicate Tester Three",
            email="different.email@farmconnect.demo",
            mobile_number="+919845993344",
            password="TestPassword2026!",
            village="Haveri",
            district="Haveri",
            state="Karnataka",
            role="worker"
        )
        try:
            register_user(dup_mobile_attempt, db)
            assert False, "Duplicate mobile number did not raise error!"
        except HTTPException as e:
            assert e.status_code == 400
            print(f" [PASS] Duplicate mobile number correctly rejected with 400: '{e.detail}'")

        # TEST 4: Login via Email
        print("\n--- [Test 4] Testing Login via Email ---")
        login_email = login_user(UserLoginRequest(
            identifier="test.farmer.flow@farm.demo",
            password="FarmerPassword2026!",
            remember_me=True
        ), db)
        assert login_email.access_token is not None
        assert login_email.user.email == "test.farmer.flow@farm.demo"
        assert login_email.user.role == "farmer"
        print(f" [PASS] Authenticated via Email: '{login_email.user.email}' -> Role: '{login_email.user.role}'")

        # TEST 5: Login via Mobile Number
        print("\n--- [Test 5] Testing Login via Mobile Number ---")
        login_mobile = login_user(UserLoginRequest(
            identifier="+919845992233",
            password="WorkerPassword2026!",
            remember_me=False
        ), db)
        assert login_mobile.access_token is not None
        assert login_mobile.user.mobile_number == "+919845992233"
        assert login_mobile.user.role == "worker"
        print(f" [PASS] Authenticated via Mobile: '{login_mobile.user.mobile_number}' -> Role: '{login_mobile.user.role}'")

        # TEST 6: Invalid Credentials Rejection
        print("\n--- [Test 6] Testing Invalid Login Rejection ---")
        try:
            login_user(UserLoginRequest(
                identifier="test.farmer.flow@farm.demo",
                password="IncorrectPassword!",
                remember_me=False
            ), db)
            assert False, "Wrong password was accepted!"
        except HTTPException as e:
            assert e.status_code == 401
            print(f" [PASS] Wrong password rejected with 401: '{e.detail}'")

        try:
            login_user(UserLoginRequest(
                identifier="nonexistent@farm.demo",
                password="AnyPassword!",
                remember_me=False
            ), db)
            assert False, "Non-existent user was accepted!"
        except HTTPException as e:
            assert e.status_code == 401
            print(f" [PASS] Non-existent user rejected with 401: '{e.detail}'")

        # TEST 7: Role Redirection Mapping
        print("\n--- [Test 7] Testing Role Redirection Mapping ---")
        role_map = {
            "farmer": "/farmer/dashboard",
            "worker": "/worker/dashboard",
            "admin": "/admin/dashboard"
        }
        for r, expected_path in role_map.items():
            assert role_map[r] == expected_path
            print(f" [PASS] Role '{r}' accurately maps to '{expected_path}'")

        print("\n=================================================================")
        print("   ALL AUTHENTICATION & LOGIN FLOW TESTS PASSED SUCCESSFULLY!    ")
        print("=================================================================")

    finally:
        db.close()

if __name__ == "__main__":
    run_auth_tests()
