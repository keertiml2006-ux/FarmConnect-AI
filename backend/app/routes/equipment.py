from datetime import datetime, timezone
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import (
    ApplicationNotification,
    EquipmentBookingRequest,
    EquipmentListing,
    EquipmentProviderProfile,
    User,
)
from app.schemas_equipment import (
    EquipmentBookingRequestCreate,
    EquipmentBookingRequestResponse,
    EquipmentBookingRequestStatusUpdate,
    EquipmentListingCreate,
    EquipmentListingResponse,
    EquipmentListingUpdate,
)
from app.security import get_current_user, require_roles

router = APIRouter(prefix="/api/equipment", tags=["Equipment Marketplace"])


def serialize_listing(listing: EquipmentListing) -> EquipmentListingResponse:
    provider = listing.provider
    profile = provider.equipment_provider_profile if provider else None
    return EquipmentListingResponse(
        id=listing.id,
        provider_id=listing.provider_id,
        provider_name=profile.business_name if profile else (provider.full_name if provider else "Provider"),
        provider_village=provider.village if provider else "",
        provider_district=provider.district if provider else "",
        name=listing.name,
        equipment_type=listing.equipment_type,
        make_model=listing.make_model,
        description=listing.description,
        charge_amount=listing.charge_amount,
        charge_unit=listing.charge_unit,
        availability_days=listing.availability_days or [],
        is_available=listing.is_available,
        created_at=listing.created_at,
    )


def serialize_request(request: EquipmentBookingRequest) -> EquipmentBookingRequestResponse:
    listing = request.listing
    provider = listing.provider if listing else None
    provider_profile = provider.equipment_provider_profile if provider else None
    return EquipmentBookingRequestResponse(
        id=request.id,
        listing_id=request.listing_id,
        equipment_name=listing.name if listing else "Equipment",
        equipment_type=listing.equipment_type if listing else "",
        provider_id=listing.provider_id if listing else 0,
        provider_name=provider_profile.business_name if provider_profile else (provider.full_name if provider else ""),
        farmer_id=request.farmer_id,
        farmer_name=request.farmer.full_name if request.farmer else "Farmer",
        farmer_mobile=request.farmer.mobile_number if request.farmer else "",
        work_date=request.work_date,
        start_time=request.start_time,
        duration=request.duration,
        work_location=request.work_location,
        charge_amount=listing.charge_amount if listing else 0,
        charge_unit=listing.charge_unit if listing else "day",
        message=request.message,
        status=request.status,
        created_at=request.created_at,
        updated_at=request.updated_at,
    )


@router.get("/listings", response_model=List[EquipmentListingResponse])
def list_equipment(
    equipment_type: Optional[str] = Query(None, max_length=100),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(EquipmentListing).join(EquipmentListing.provider).filter(
        User.role == "equipment_provider",
        User.is_active.is_(True),
    )
    if current_user.role == "equipment_provider":
        query = query.filter(EquipmentListing.provider_id == current_user.id)
    else:
        query = query.filter(EquipmentListing.is_available.is_(True))
    if equipment_type:
        query = query.filter(EquipmentListing.equipment_type.ilike(f"%{equipment_type.strip()}%"))
    return [serialize_listing(row) for row in query.order_by(EquipmentListing.created_at.desc()).all()]


@router.post("/listings", response_model=EquipmentListingResponse, status_code=status.HTTP_201_CREATED)
def create_equipment_listing(
    payload: EquipmentListingCreate,
    current_user: User = Depends(require_roles(["equipment_provider"])),
    db: Session = Depends(get_db),
):
    listing = EquipmentListing(provider_id=current_user.id, **payload.model_dump())
    db.add(listing)
    db.commit()
    db.refresh(listing)
    return serialize_listing(listing)


@router.put("/listings/{listing_id}", response_model=EquipmentListingResponse)
def update_equipment_listing(
    listing_id: int,
    payload: EquipmentListingUpdate,
    current_user: User = Depends(require_roles(["equipment_provider"])),
    db: Session = Depends(get_db),
):
    listing = db.query(EquipmentListing).filter(EquipmentListing.id == listing_id).first()
    if not listing:
        raise HTTPException(status_code=404, detail="Equipment listing not found.")
    if listing.provider_id != current_user.id:
        raise HTTPException(status_code=403, detail="You can only update your own equipment listings.")
    for field, value in payload.model_dump().items():
        setattr(listing, field, value)
    listing.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(listing)
    return serialize_listing(listing)


@router.get("/requests", response_model=List[EquipmentBookingRequestResponse])
def list_equipment_requests(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(EquipmentBookingRequest).join(EquipmentBookingRequest.listing)
    if current_user.role == "farmer":
        query = query.filter(EquipmentBookingRequest.farmer_id == current_user.id)
    elif current_user.role == "equipment_provider":
        query = query.filter(EquipmentListing.provider_id == current_user.id)
    elif current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Equipment requests are available to farmers and providers.")
    return [
        serialize_request(row)
        for row in query.order_by(EquipmentBookingRequest.created_at.desc()).all()
    ]


@router.post("/requests", response_model=EquipmentBookingRequestResponse, status_code=status.HTTP_201_CREATED)
def create_equipment_request(
    payload: EquipmentBookingRequestCreate,
    current_user: User = Depends(require_roles(["farmer"])),
    db: Session = Depends(get_db),
):
    listing = db.query(EquipmentListing).join(EquipmentListing.provider).filter(
        EquipmentListing.id == payload.listing_id,
        EquipmentListing.is_available.is_(True),
        EquipmentListing.provider_id != current_user.id,
        User.role == "equipment_provider",
        User.is_active.is_(True),
    ).first()
    if not listing:
        raise HTTPException(status_code=404, detail="Available equipment listing not found.")

    request = EquipmentBookingRequest(farmer_id=current_user.id, **payload.model_dump())
    db.add(request)
    db.flush()
    db.add(ApplicationNotification(
        user_id=listing.provider_id,
        title="New machinery booking request",
        message=f"{current_user.full_name} requested {listing.name} for {request.work_date} in {request.work_location}.",
        notification_type="equipment_booking_request",
        created_at=datetime.now(timezone.utc),
    ))
    db.commit()
    db.refresh(request)
    return serialize_request(request)


@router.patch("/requests/{request_id}", response_model=EquipmentBookingRequestResponse)
def update_equipment_request(
    request_id: int,
    payload: EquipmentBookingRequestStatusUpdate,
    current_user: User = Depends(require_roles(["equipment_provider"])),
    db: Session = Depends(get_db),
):
    request = db.query(EquipmentBookingRequest).filter(
        EquipmentBookingRequest.id == request_id
    ).first()
    if not request:
        raise HTTPException(status_code=404, detail="Equipment booking request not found.")
    if request.listing.provider_id != current_user.id:
        raise HTTPException(status_code=403, detail="You can only respond to requests for your own equipment.")
    if request.status != "Pending":
        raise HTTPException(status_code=400, detail="Only pending equipment requests can be updated.")
    if payload.status == "Accepted":
        conflicting_request = db.query(EquipmentBookingRequest).filter(
            EquipmentBookingRequest.listing_id == request.listing_id,
            EquipmentBookingRequest.work_date == request.work_date,
            EquipmentBookingRequest.status == "Accepted",
            EquipmentBookingRequest.id != request.id,
        ).first()
        if conflicting_request:
            raise HTTPException(status_code=409, detail="This equipment already has an accepted request for that date.")

    request.status = payload.status
    request.updated_at = datetime.now(timezone.utc)
    db.add(ApplicationNotification(
        user_id=request.farmer_id,
        title=f"Machinery request {payload.status.lower()}",
        message=f"The provider {current_user.full_name} {payload.status.lower()} your request for {request.listing.name}.",
        notification_type=f"equipment_booking_{payload.status.lower()}",
        created_at=datetime.now(timezone.utc),
    ))
    db.commit()
    db.refresh(request)
    return serialize_request(request)
