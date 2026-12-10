from datetime import datetime
from typing import List, Literal, Optional
from pydantic import BaseModel, Field


class EquipmentListingCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=150)
    equipment_type: str = Field(..., min_length=2, max_length=100)
    make_model: Optional[str] = Field(None, max_length=150)
    description: Optional[str] = Field(None, max_length=2000)
    charge_amount: float = Field(..., gt=0, le=10000000)
    charge_unit: Literal["hour", "day", "job"] = "day"
    availability_days: List[str] = Field(default_factory=list, max_length=7)
    is_available: bool = True


class EquipmentListingUpdate(EquipmentListingCreate):
    pass


class EquipmentListingResponse(BaseModel):
    id: int
    provider_id: int
    provider_name: str
    provider_village: str
    provider_district: str
    name: str
    equipment_type: str
    make_model: Optional[str] = None
    description: Optional[str] = None
    charge_amount: float
    charge_unit: str
    availability_days: List[str]
    is_available: bool
    created_at: datetime


class EquipmentBookingRequestCreate(BaseModel):
    listing_id: int
    work_date: str = Field(..., min_length=4, max_length=50)
    start_time: str = Field(..., min_length=2, max_length=50)
    duration: str = Field(..., min_length=2, max_length=100)
    work_location: str = Field(..., min_length=3, max_length=255)
    message: Optional[str] = Field(None, max_length=1000)


class EquipmentBookingRequestStatusUpdate(BaseModel):
    status: Literal["Accepted", "Rejected"]


class EquipmentBookingRequestResponse(BaseModel):
    id: int
    listing_id: int
    equipment_name: str
    equipment_type: str
    provider_id: int
    provider_name: str
    farmer_id: int
    farmer_name: str
    farmer_mobile: str
    work_date: str
    start_time: str
    duration: str
    work_location: str
    charge_amount: float
    charge_unit: str
    message: Optional[str] = None
    status: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
