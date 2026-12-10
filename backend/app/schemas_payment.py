from typing import List, Optional, Dict, Any
from datetime import datetime
from pydantic import BaseModel, Field, field_validator


class WageCalculationBreakdown(BaseModel):
    booking_id: int
    worker_id: int
    worker_name: str
    job_id: int
    job_title: str
    wage_type: str
    agreed_rate: float
    days_present: int
    days_absent: int
    units_worked: float
    payable_amount: float
    calculation_formula: str
    calculation_details: Dict[str, Any] = {}


class WageCalculationRequest(BaseModel):
    booking_id: Optional[int] = Field(None, description="Specific booking ID to calculate wage for")
    job_id: Optional[int] = Field(None, description="Job ID to calculate wages for all booked workers")


class PaymentRecordRequest(BaseModel):
    wage_payment_id: int = Field(..., description="ID of the wage payment record")
    amount: float = Field(..., gt=0, description="Amount paid to the worker in INR")
    payment_date: str = Field(..., description="Date of payment in YYYY-MM-DD format")
    payment_method: str = Field(..., description="Payment method: 'Cash', 'UPI', 'Bank Transfer', or 'Cheque'")
    transaction_reference: Optional[str] = Field(None, max_length=100, description="Reference ID (e.g. UPI Ref / Cash voucher number)")
    notes: Optional[str] = Field(None, max_length=500, description="Optional payment notes or remarks")

    @field_validator("payment_method")
    def validate_method(cls, v: str) -> str:
        clean = v.strip().title() if v else "Cash"
        allowed = {"Cash", "Upi", "Bank Transfer", "Cheque"}
        if clean.upper() == "UPI":
            return "UPI"
        if clean not in allowed:
            raise ValueError(f"Payment method must be one of Cash, UPI, Bank Transfer, or Cheque. Received '{v}'")
        return "UPI" if clean == "Upi" else clean


class PaymentTransactionResponse(BaseModel):
    id: int
    wage_payment_id: int
    amount: float
    payment_date: str
    payment_method: str
    transaction_reference: Optional[str] = None
    notes: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class WagePaymentResponse(BaseModel):
    id: int
    booking_id: int
    job_id: int
    job_title: str
    crop_type: str
    worker_id: int
    worker_name: str
    worker_mobile: Optional[str] = None
    worker_village: Optional[str] = None
    worker_district: Optional[str] = None
    farmer_id: int
    farmer_name: str
    wage_type: str
    agreed_rate: float
    units_worked: float
    days_present: int
    days_absent: int
    calculation_formula: Optional[str] = None
    calculation_details: Optional[Dict[str, Any]] = None
    payable_amount: float
    paid_amount: float
    pending_amount: float
    payment_status: str
    latest_payment_date: Optional[str] = None
    payment_method: Optional[str] = None
    transaction_reference: Optional[str] = None
    notes: Optional[str] = None
    transactions: List[PaymentTransactionResponse] = []
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class FarmerPaymentSummaryResponse(BaseModel):
    total_bookings_count: int
    total_payable_amount: float
    total_paid_amount: float
    total_pending_amount: float
    paid_count: int
    partially_paid_count: int
    pending_count: int


class WorkerEarningsSummaryResponse(BaseModel):
    total_jobs_completed: int
    total_earnings: float
    total_paid: float
    total_pending: float
    completed_payments_count: int
    pending_payments_count: int
