import uuid
from datetime import date

import httpx
from fastapi.testclient import TestClient

from app import config
from app.database import SessionLocal
from app.main import app
from app.models import (
    ApplicationNotification,
    EquipmentBookingRequest,
    EquipmentListing,
    EquipmentProviderProfile,
    JobPosting,
    User,
    WorkerAvailability,
    WorkerProfile,
)
from app.security import verify_password
from app.services.matching_service import matching_engine


client = TestClient(app)


def test_farmer_and_worker_registration_persists_and_allows_login():
    suffix = uuid.uuid4().hex[:12]
    mobile_seed = uuid.uuid4().int % 10_000_000_000
    password = "RegisterPass12!"

    for index, role in enumerate(("farmer", "worker")):
        email = f"{role}.{suffix}@farmconnect.test"
        mobile = f"+91{(mobile_seed + index):010d}"
        payload = {
            "full_name": f"Test {role.title()}",
            "email": email,
            "mobile_number": mobile,
            "password": password,
            "village": "Pandavapura",
            "district": "Mandya",
            "state": "Karnataka",
            "role": role,
        }
        if role == "worker":
            payload.update({
                "work_categories": ["Ploughing", "Harvesting"],
                "expected_wage": 675,
                "available_days": ["Monday", "Sunday"],
                "preferred_language": "kn",
            })

        response = client.post("/api/auth/register", json=payload)
        assert response.status_code == 201, response.text
        assert response.json()["user"]["role"] == role

        with SessionLocal() as db:
            stored_user = db.query(User).filter(User.email == email).one_or_none()
            assert stored_user is not None
            assert stored_user.role == role
            assert stored_user.full_name == payload["full_name"]
            assert stored_user.mobile_number == mobile
            assert stored_user.preferred_language == payload.get("preferred_language", "en")
            assert stored_user.hashed_password != password
            assert verify_password(password, stored_user.hashed_password)
            if role == "worker":
                worker_profile = (
                    db.query(WorkerProfile)
                    .filter(WorkerProfile.user_id == stored_user.id)
                    .one_or_none()
                )
                assert worker_profile is not None
                assert worker_profile.name == stored_user.full_name
                assert worker_profile.mobile_number == stored_user.mobile_number
                assert worker_profile.work_categories == ["Ploughing", "Harvesting"]
                assert worker_profile.expected_wage == "₹675 / day"
                availability = (
                    db.query(WorkerAvailability)
                    .filter(WorkerAvailability.worker_profile_id == worker_profile.id)
                    .one()
                )
                assert availability.available_days == ["Monday", "Sunday"]

        login_response = client.post(
            "/api/auth/login",
            json={"identifier": email, "password": password},
        )
        assert login_response.status_code == 200, login_response.text
        assert login_response.json()["user"]["role"] == role
        assert login_response.json()["user"]["preferred_language"] == payload.get("preferred_language", "en")
        if role == "worker":
            profile_response = client.get(
                "/api/profiles/worker/me",
                headers={"Authorization": f"Bearer {login_response.json()['access_token']}"},
            )
            assert profile_response.status_code == 200, profile_response.text
            assert profile_response.json()["name"] == payload["full_name"]
            assert profile_response.json()["work_categories"] == ["Ploughing", "Harvesting"]
            with SessionLocal() as db:
                farmer = db.query(User).filter(User.email == f"farmer.{suffix}@farmconnect.test").one()
                worker = db.query(User).filter(User.email == email).one()
                job = JobPosting(
                    farmer_id=farmer.id,
                    title="Ploughing work",
                    crop_type="Paddy",
                    activity="Ploughing",
                    description="Prepare the field.",
                    required_skills=["Ploughing"],
                    work_location="Pandavapura, Mandya",
                    work_date="2026-07-13",
                    start_time="08:00",
                    duration="1 day",
                    wage_per_worker=675,
                )
                db.add(job)
                db.commit()
                db.refresh(job)
                match = matching_engine.evaluate_worker_for_job(worker, job, db)
                assert match is not None
                assert match.score_breakdown.skills == 100
                assert "Ploughing" in match.skills

        duplicate_response = client.post(
            "/api/auth/register",
            json={**payload, "mobile_number": f"+9199{(mobile_seed + index + 10):010d}"},
        )
        assert duplicate_response.status_code == 400
        assert "email address already exists" in duplicate_response.json()["detail"]


def test_equipment_provider_registration_marketplace_and_booking_notifications():
    suffix = uuid.uuid4().hex[:12]
    mobile_seed = uuid.uuid4().int % 10_000_000_000
    password = "ProviderPass12!"

    def register_and_login(role, index, **extra):
        email = f"{role}.{suffix}@farmconnect.test"
        mobile = f"+91{(mobile_seed + index):010d}"
        payload = {
            "full_name": f"Test {role.replace('_', ' ').title()}",
            "email": email,
            "mobile_number": mobile,
            "password": password,
            "village": "Pandavapura",
            "district": "Mandya",
            "state": "Karnataka",
            "role": role,
            **extra,
        }
        response = client.post("/api/auth/register", json=payload)
        assert response.status_code == 201, response.text
        token = client.post(
            "/api/auth/login",
            json={"identifier": email, "password": password},
        )
        assert token.status_code == 200, token.text
        return email, {"Authorization": f"Bearer {token.json()['access_token']}"}

    provider_email, provider_headers = register_and_login(
        "equipment_provider",
        3,
        provider_business_name="Mandya Farm Machinery",
    )
    farmer_email, farmer_headers = register_and_login("farmer", 4)

    with SessionLocal() as db:
        provider = db.query(User).filter(User.email == provider_email).one()
        assert provider.equipment_provider_profile.business_name == "Mandya Farm Machinery"

    listing_response = client.post(
        "/api/equipment/listings",
        headers=provider_headers,
        json={
            "name": "Small Tractor",
            "equipment_type": "Tractor",
            "make_model": "Farm Model 2026",
            "description": "Available for field work.",
            "charge_amount": 800,
            "charge_unit": "day",
            "availability_days": ["Monday", "Tuesday"],
            "is_available": True,
        },
    )
    assert listing_response.status_code == 201, listing_response.text
    listing_id = listing_response.json()["id"]

    market_response = client.get("/api/equipment/listings", headers=farmer_headers)
    assert market_response.status_code == 200, market_response.text
    assert any(item["id"] == listing_id for item in market_response.json())

    request_response = client.post(
        "/api/equipment/requests",
        headers=farmer_headers,
        json={
            "listing_id": listing_id,
            "work_date": "2026-07-14",
            "start_time": "08:00",
            "duration": "1 day",
            "work_location": "Pandavapura, Mandya",
            "message": "Please bring the tractor.",
        },
    )
    assert request_response.status_code == 201, request_response.text
    request_id = request_response.json()["id"]
    assert request_response.json()["status"] == "Pending"

    provider_requests = client.get("/api/equipment/requests", headers=provider_headers)
    assert provider_requests.status_code == 200, provider_requests.text
    assert any(item["id"] == request_id for item in provider_requests.json())

    accepted_response = client.patch(
        f"/api/equipment/requests/{request_id}",
        headers=provider_headers,
        json={"status": "Accepted"},
    )
    assert accepted_response.status_code == 200, accepted_response.text
    assert accepted_response.json()["status"] == "Accepted"

    farmer_requests = client.get("/api/equipment/requests", headers=farmer_headers)
    assert farmer_requests.status_code == 200, farmer_requests.text
    assert next(item for item in farmer_requests.json() if item["id"] == request_id)["status"] == "Accepted"

    with SessionLocal() as db:
        assert db.query(EquipmentListing).filter(EquipmentListing.id == listing_id).one_or_none()
        assert db.query(EquipmentBookingRequest).filter(EquipmentBookingRequest.id == request_id).one_or_none()
        assert db.query(ApplicationNotification).filter(
            ApplicationNotification.notification_type == "equipment_booking_request"
        ).count() >= 1
        assert db.query(ApplicationNotification).filter(
            ApplicationNotification.notification_type == "equipment_booking_accepted"
        ).count() >= 1


def test_assistant_uses_localized_fallback_without_provider_credentials():
    response = client.post(
        "/api/assistant/chat",
        json={
            "language": "hi",
            "messages": [{"role": "user", "content": "मुझे काम खोजने में मदद करें"}],
        },
    )
    assert response.status_code == 200, response.text
    result = response.json()
    assert result["provider"] == "fallback"
    assert "काम खोजने" in result["reply"]
    assert result["suggested_action"] is None

    activity_response = client.post(
        "/api/assistant/chat",
        json={
            "language": "en",
            "messages": [{"role": "user", "content": "ಕಳೆ ತೆಗೆಯುವುದು ಎಂದರೇನು?"}],
        },
    )
    assert activity_response.status_code == 200, activity_response.text
    activity_result = activity_response.json()
    assert activity_result["language"] == "kn"
    assert "ಕಳೆ ತೆಗೆಯುವುದು" in activity_result["reply"]


def test_assistant_uses_fallback_when_configured_ai_is_unavailable(monkeypatch):
    suffix = uuid.uuid4().hex[:12]
    mobile = f"+91{(uuid.uuid4().int % 10_000_000_000):010d}"
    email = f"assistant.{suffix}@farmconnect.test"
    password = "AssistantPass12!"
    registration = client.post(
        "/api/auth/register",
        json={
            "full_name": "Assistant User",
            "email": email,
            "mobile_number": mobile,
            "password": password,
            "village": "Pandavapura",
            "district": "Mandya",
            "state": "Karnataka",
            "role": "worker",
        },
    )
    assert registration.status_code == 201, registration.text
    login = client.post(
        "/api/auth/login",
        json={"identifier": email, "password": password},
    )
    assert login.status_code == 200, login.text

    monkeypatch.setattr(config, "AI_API_URL", "https://assistant.test/v1/chat/completions")
    monkeypatch.setattr(config, "AI_API_KEY", "test-key")
    monkeypatch.setattr(config, "AI_MODEL", "test-model")

    async def fail_request(self, *args, **kwargs):
        raise httpx.ConnectError("offline")

    monkeypatch.setattr(httpx.AsyncClient, "post", fail_request)
    response = client.post(
        "/api/assistant/chat",
        headers={"Authorization": f"Bearer {login.json()['access_token']}"},
        json={
            "language": "en",
            "messages": [{"role": "user", "content": "How do I use FarmConnect?"}],
        },
    )
    assert response.status_code == 200, response.text
    result = response.json()
    assert result["provider"] == "fallback"
    assert result["notice"]
    assert result["reply"]


def test_assistant_returns_real_worker_and_job_matches():
    suffix = uuid.uuid4().hex[:12]
    mobile_seed = uuid.uuid4().int % 10_000_000_000
    password = "AssistantPass12!"

    def register_and_login(role, index, **extra):
        email = f"{role}.{suffix}@farmconnect.test"
        response = client.post(
            "/api/auth/register",
            json={
                "full_name": f"Assistant {role.title()}",
                "email": email,
                "mobile_number": f"+91{(mobile_seed + index):010d}",
                "password": password,
                "village": "Pandavapura",
                "district": "Mandya",
                "state": "Karnataka",
                "role": role,
                **extra,
            },
        )
        assert response.status_code == 201, response.text
        login = client.post(
            "/api/auth/login",
            json={"identifier": email, "password": password},
        )
        assert login.status_code == 200, login.text
        return {"Authorization": f"Bearer {login.json()['access_token']}"}

    farmer_headers = register_and_login("farmer", 1)
    worker_headers = register_and_login(
        "worker",
        2,
        work_categories=["Weeding"],
        expected_wage=600,
        available_days=["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    )

    with SessionLocal() as db:
        farmer = db.query(User).filter(User.email == f"farmer.{suffix}@farmconnect.test").one()
        job = JobPosting(
            farmer_id=farmer.id,
            title="Weeding in Mandya",
            crop_type="Paddy",
            activity="Weeding",
            description="Remove weeds from the field.",
            required_skills=["Weeding"],
            work_location="Pandavapura, Mandya",
            work_date=date.today().isoformat(),
            start_time="08:00",
            duration="1 day",
            wage_per_worker=600,
        )
        db.add(job)
        db.commit()
        db.refresh(job)
        job_id = job.id
        jobs_before_search = db.query(JobPosting).count()

    worker_search = client.post(
        "/api/assistant/chat",
        headers=farmer_headers,
        json={
            "language": "en",
            "messages": [{"role": "user", "content": "Find workers for weeding in Mandya at ₹600/day"}],
        },
    )
    assert worker_search.status_code == 200, worker_search.text
    worker_result = worker_search.json()
    assert worker_result["provider"] == "database"
    assert worker_result["language"] == "en"
    assert any(match["name"] == "Assistant Worker" for match in worker_result["worker_matches"])
    assert all(match["matching_percentage"] > 0 for match in worker_result["worker_matches"])

    kannada_search = client.post(
        "/api/assistant/chat",
        headers=farmer_headers,
        json={
            "language": "en",
            "messages": [{"role": "user", "content": "ಮಂಡ್ಯದಲ್ಲಿ ₹600 ದಿನಗೂಲಿಗೆ ಕಳೆ ತೆಗೆಯುವ ಕಾರ್ಮಿಕರನ್ನು ಹುಡುಕಿ"}],
        },
    )
    assert kannada_search.status_code == 200, kannada_search.text
    assert kannada_search.json()["language"] == "kn"
    assert kannada_search.json()["worker_matches"]

    job_search = client.post(
        "/api/assistant/chat",
        headers=worker_headers,
        json={
            "language": "en",
            "messages": [{"role": "user", "content": "Find agricultural jobs for me"}],
        },
    )
    assert job_search.status_code == 200, job_search.text
    job_result = job_search.json()
    assert job_result["provider"] == "database"
    assert any(match["job_id"] == job_id for match in job_result["job_matches"])

    restricted_search = client.post(
        "/api/assistant/chat",
        headers=worker_headers,
        json={
            "language": "en",
            "messages": [{"role": "user", "content": "Find workers for weeding at ₹600/day"}],
        },
    )
    assert restricted_search.status_code == 200, restricted_search.text
    assert restricted_search.json()["provider"] == "fallback"
    assert restricted_search.json()["worker_matches"] == []

    with SessionLocal() as db:
        assert db.query(JobPosting).count() == jobs_before_search
