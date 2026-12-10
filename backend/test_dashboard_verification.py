import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))

from fastapi.testclient import TestClient
from app.main import app
from app.database import SessionLocal, engine, Base
from app.models import User, FarmerProfile, WorkerProfile
from app.seed_data import seed_karnataka_reference_data
from app.security import get_password_hash

def test_all_dashboards_and_blank_screen_apis():
    print("=== TESTING DASHBOARD APIS & AUTH FLOW FOR BLANK SCREEN PREVENTION ===")
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    seed_karnataka_reference_data(db)

    # 1. Ensure test users exist with known credentials
    farmer = db.query(User).filter(User.email == "devagouda.mandya@farm.demo").first()
    if not farmer:
        farmer = User(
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
        db.add(farmer)
        db.commit()
        db.refresh(farmer)

    worker = db.query(User).filter(User.email == "manjunath.operator@work.demo").first()
    if not worker:
        worker = User(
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
        db.add(worker)
        db.commit()
        db.refresh(worker)

    admin = db.query(User).filter(User.email == "admin@farmconnect.ai").first()
    if not admin:
        admin = User(
            full_name="FarmConnect SuperAdmin",
            email="admin@farmconnect.ai",
            mobile_number="+919999900001",
            hashed_password=get_password_hash("Admin@FarmConnect2026!"),
            village="Bengaluru",
            district="Bengaluru Urban",
            state="Karnataka",
            role="admin",
            is_active=True
        )
        db.add(admin)
        db.commit()
        db.refresh(admin)

    db.close()

    client = TestClient(app)

    # TEST 1: Farmer Login & Farmer Dashboard APIs
    print("\n[1] Testing Farmer Authentication & Dashboard APIs...")
    res = client.post("/api/auth/login", json={
        "identifier": "devagouda.mandya@farm.demo",
        "password": "MandyaFarmer2026!",
        "remember_me": True
    })
    assert res.status_code == 200, f"Farmer login failed: {res.text}"
    farmer_token = res.json()["access_token"]
    assert res.json()["user"]["role"] == "farmer"
    farmer_headers = {"Authorization": f"Bearer {farmer_token}"}

    # Verify /api/auth/me
    me_res = client.get("/api/auth/me", headers=farmer_headers)
    assert me_res.status_code == 200
    assert me_res.json()["email"] == "devagouda.mandya@farm.demo"
    print(f"  [✓] Farmer Authenticated: {me_res.json()['full_name']} (Role: {me_res.json()['role']})")

    # Verify Farmer Dashboard Summary API (which FarmerDashboard component calls on mount)
    summary_res = client.get("/api/jobs/summary/farmer", headers=farmer_headers)
    assert summary_res.status_code == 200, f"Farmer summary failed: {summary_res.text}"
    summary_data = summary_res.json()
    print(f"  [✓] GET /api/jobs/summary/farmer: Total Jobs={summary_data['total_jobs_posted']}, Active={summary_data['active_jobs']}, Hired={summary_data['workers_hired']}")

    # Verify Attendance Summary API
    att_res = client.get("/api/attendance/farmer/summary", headers=farmer_headers)
    assert att_res.status_code == 200
    print(f"  [✓] GET /api/attendance/farmer/summary: Total Booked={att_res.json()['total_booked_workers']}, Present={att_res.json()['present_workers']}")

    # Verify Payments Summary API
    pay_res = client.get("/api/payments/summary/farmer", headers=farmer_headers)
    assert pay_res.status_code == 200
    print(f"  [✓] GET /api/payments/summary/farmer: Total Payable=₹{pay_res.json()['total_payable_amount']}, Disbursed=₹{pay_res.json()['total_paid_amount']}")


    # TEST 2: Worker Login & Worker Dashboard APIs
    print("\n[2] Testing Worker Authentication & Dashboard APIs...")
    res = client.post("/api/auth/login", json={
        "identifier": "manjunath.operator@work.demo",
        "password": "OperatorWorker2026!",
        "remember_me": True
    })
    assert res.status_code == 200, f"Worker login failed: {res.text}"
    worker_token = res.json()["access_token"]
    assert res.json()["user"]["role"] == "worker"
    worker_headers = {"Authorization": f"Bearer {worker_token}"}

    # Verify /api/dashboard/worker-summary, used by the worker dashboard client.
    w_sum_res = client.get("/api/dashboard/worker-summary", headers=worker_headers)
    assert w_sum_res.status_code == 200, f"Worker summary failed: {w_sum_res.text}"
    w_data = w_sum_res.json()
    print(f"  [✓] GET /api/dashboard/worker-summary: Available Jobs={w_data['total_available_jobs']}, Applied={w_data['applied_jobs']}, Earnings=₹{w_data['total_earnings']}")

    # Verify Worker AI recommendations
    rec_res = client.get("/api/matching/worker/recommended-jobs", headers=worker_headers)
    assert rec_res.status_code == 200
    print(f"  [✓] GET /api/matching/worker/recommended-jobs: {len(rec_res.json())} recommendations returned")


    # TEST 3: Admin Login & Admin Dashboard APIs
    print("\n[3] Testing Admin Authentication & Dashboard APIs...")
    res = client.post("/api/auth/login", json={
        "identifier": "admin@farmconnect.ai",
        "password": "Admin@FarmConnect2026!",
        "remember_me": True
    })
    assert res.status_code == 200, f"Admin login failed: {res.text}"
    admin_token = res.json()["access_token"]
    assert res.json()["user"]["role"] == "admin"
    admin_headers = {"Authorization": f"Bearer {admin_token}"}

    # Verify /api/dashboard/admin
    adm_res = client.get("/api/dashboard/admin", headers=admin_headers)
    assert adm_res.status_code == 200, f"Admin console failed: {adm_res.text}"
    print(f"  [✓] GET /api/dashboard/admin: Telemetry loaded successfully (Total users: {adm_res.json()['metrics']['total_users']})")


    # TEST 4: Security & Role Isolation
    print("\n[4] Testing Role Isolation & Access Control...")
    # Worker attempting to access farmer summary
    unauth_farmer = client.get("/api/jobs/summary/farmer", headers=worker_headers)
    assert unauth_farmer.status_code == 403, f"Expected 403, got {unauth_farmer.status_code}"
    print("  [✓] Worker blocked from Farmer Dashboard API (403 Forbidden)")

    # Farmer attempting to access admin dashboard
    unauth_admin = client.get("/api/dashboard/admin", headers=farmer_headers)
    assert unauth_admin.status_code == 403, f"Expected 403, got {unauth_admin.status_code}"
    print("  [✓] Farmer blocked from Admin Dashboard API (403 Forbidden)")

    print("\n=== ALL DASHBOARD BACKEND APIS VERIFIED 100% OPERATIONAL ===")

if __name__ == "__main__":
    test_all_dashboards_and_blank_screen_apis()
