from datetime import datetime, timezone
from sqlalchemy import (
    Column, Integer, String, Boolean, DateTime, ForeignKey, Text, Table, Float, JSON, UniqueConstraint
)
from sqlalchemy.orm import relationship
from app.database import Base

# Association Tables
worker_skills = Table(
    "worker_skills",
    Base.metadata,
    Column("worker_profile_id", Integer, ForeignKey("worker_profiles.id", ondelete="CASCADE"), primary_key=True),
    Column("skill_id", Integer, ForeignKey("skills.id", ondelete="CASCADE"), primary_key=True)
)

worker_tasks = Table(
    "worker_tasks",
    Base.metadata,
    Column("worker_profile_id", Integer, ForeignKey("worker_profiles.id", ondelete="CASCADE"), primary_key=True),
    Column("task_id", Integer, ForeignKey("agricultural_tasks.id", ondelete="CASCADE"), primary_key=True)
)

worker_crops = Table(
    "worker_crops",
    Base.metadata,
    Column("worker_profile_id", Integer, ForeignKey("worker_profiles.id", ondelete="CASCADE"), primary_key=True),
    Column("crop_id", Integer, ForeignKey("crops.id", ondelete="CASCADE"), primary_key=True)
)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(120), nullable=False)
    email = Column(String(150), unique=True, index=True, nullable=False)
    mobile_number = Column(String(20), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    village = Column(String(100), nullable=False)
    district = Column(String(100), nullable=False)
    state = Column(String(100), nullable=False)
    preferred_language = Column(String(5), nullable=False, default="en")
    role = Column(String(20), nullable=False, index=True)  # 'farmer', 'worker', 'admin'
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    reset_tokens = relationship("PasswordResetToken", back_populates="user", cascade="all, delete-orphan")
    farmer_profile = relationship("FarmerProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    worker_profile = relationship("WorkerProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    equipment_provider_profile = relationship("EquipmentProviderProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    equipment_listings = relationship("EquipmentListing", back_populates="provider", cascade="all, delete-orphan")
    equipment_booking_requests = relationship("EquipmentBookingRequest", back_populates="farmer", cascade="all, delete-orphan")
    job_postings = relationship("JobPosting", back_populates="farmer", cascade="all, delete-orphan")
    farmer_activities = relationship("FarmerActivity", back_populates="farmer", cascade="all, delete-orphan")
    worker_applications = relationship("JobApplication", foreign_keys="JobApplication.worker_id", back_populates="worker", cascade="all, delete-orphan")
    worker_bookings = relationship("WorkerBooking", foreign_keys="WorkerBooking.worker_id", back_populates="worker", cascade="all, delete-orphan")
    farmer_bookings = relationship("WorkerBooking", foreign_keys="WorkerBooking.farmer_id", back_populates="farmer", cascade="all, delete-orphan")
    worker_attendances = relationship("Attendance", foreign_keys="Attendance.worker_id", back_populates="worker", cascade="all, delete-orphan")
    farmer_attendances = relationship("Attendance", foreign_keys="Attendance.farmer_id", back_populates="farmer", cascade="all, delete-orphan")
    worker_wage_payments = relationship("WagePayment", foreign_keys="WagePayment.worker_id", back_populates="worker", cascade="all, delete-orphan")
    farmer_wage_payments = relationship("WagePayment", foreign_keys="WagePayment.farmer_id", back_populates="farmer", cascade="all, delete-orphan")
    notifications = relationship("ApplicationNotification", back_populates="user", cascade="all, delete-orphan")

    def __repr__(self):
        return f"<User id={self.id} email={self.email} role={self.role}>"


class PasswordResetToken(Base):
    __tablename__ = "password_reset_tokens"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    token = Column(String(100), unique=True, index=True, nullable=False)
    expires_at = Column(DateTime, nullable=False)
    is_used = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    user = relationship("User", back_populates="reset_tokens")


class FarmerProfile(Base):
    __tablename__ = "farmer_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False, index=True)
    name = Column(String(120), nullable=False)
    profile_photo = Column(String(500), nullable=True)
    mobile_number = Column(String(20), nullable=False)
    village = Column(String(100), nullable=False)
    district = Column(String(100), nullable=False)
    state = Column(String(100), nullable=False, default="Karnataka")
    farm_location = Column(String(255), nullable=True)  # Survey no, landmark, taluk, coordinates
    farm_details = Column(JSON, nullable=True)          # Acreage, soil type, water source, crops grown, etc.
    bio = Column(Text, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc), nullable=False)

    user = relationship("User", back_populates="farmer_profile")


class WorkerProfile(Base):
    __tablename__ = "worker_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False, index=True)
    name = Column(String(120), nullable=False)
    profile_photo = Column(String(500), nullable=True)
    mobile_number = Column(String(20), nullable=False)
    village = Column(String(100), nullable=False)
    district = Column(String(100), nullable=False)
    state = Column(String(100), nullable=False, default="Karnataka")
    years_of_experience = Column(Float, default=0.0, nullable=False)
    expected_wage = Column(String(100), default="₹550 / day", nullable=False)
    preferred_working_distance = Column(Integer, default=15, nullable=False)  # in km
    qualifications_certifications = Column(JSON, default=list, nullable=False) # Certificates list
    work_categories = Column(JSON, default=list, nullable=False)
    bio = Column(Text, nullable=True)
    is_crew_leader = Column(Boolean, default=False)
    crew_size = Column(Integer, default=1)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc), nullable=False)

    user = relationship("User", back_populates="worker_profile")
    skills = relationship("Skill", secondary=worker_skills, back_populates="workers")
    agricultural_activities = relationship("AgriculturalTask", secondary=worker_tasks, back_populates="workers")
    crop_experience = relationship("Crop", secondary=worker_crops, back_populates="workers")
    
    # IMPORTANT: Operating skills stored separately from Equipment Ownership/Access
    equipment_operations = relationship("WorkerEquipmentOperation", back_populates="worker", cascade="all, delete-orphan")
    equipment_ownerships = relationship("WorkerEquipmentOwnership", back_populates="worker", cascade="all, delete-orphan")
    
    availability = relationship("WorkerAvailability", back_populates="worker", uselist=False, cascade="all, delete-orphan")
    experiences = relationship("WorkerExperience", back_populates="worker", cascade="all, delete-orphan")


class Skill(Base):
    __tablename__ = "skills"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False, index=True)
    category = Column(String(50), nullable=False)  # Cultivation, Machinery, Irrigation, Harvesting
    kannada_name = Column(String(100), nullable=True)
    description = Column(Text, nullable=True)

    workers = relationship("WorkerProfile", secondary=worker_skills, back_populates="skills")


class AgriculturalTask(Base):
    __tablename__ = "agricultural_tasks"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), unique=True, nullable=False, index=True)
    category = Column(String(50), nullable=False)
    kannada_name = Column(String(120), nullable=True)
    season = Column(String(50), nullable=True)  # Kharif, Rabi, Summer, Perennial

    workers = relationship("WorkerProfile", secondary=worker_tasks, back_populates="agricultural_activities")


class Crop(Base):
    __tablename__ = "crops"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False, index=True)
    category = Column(String(50), nullable=False)
    local_kannada_name = Column(String(100), nullable=True)
    major_districts_in_karnataka = Column(String(255), nullable=True)

    workers = relationship("WorkerProfile", secondary=worker_crops, back_populates="crop_experience")


class Equipment(Base):
    __tablename__ = "equipment"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), unique=True, nullable=False, index=True)
    category = Column(String(50), nullable=False)  # Heavy Machinery, Implements, Drone Tech, Handheld Powered
    requires_license = Column(Boolean, default=False)
    description = Column(Text, nullable=True)

    operating_workers = relationship("WorkerEquipmentOperation", back_populates="equipment")
    owning_workers = relationship("WorkerEquipmentOwnership", back_populates="equipment")


class EquipmentProviderProfile(Base):
    __tablename__ = "equipment_provider_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False, index=True)
    business_name = Column(String(150), nullable=False)
    business_type = Column(String(80), nullable=False, default="Individual provider")
    service_description = Column(Text, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc), nullable=False)

    user = relationship("User", back_populates="equipment_provider_profile")


class EquipmentListing(Base):
    __tablename__ = "equipment_listings"

    id = Column(Integer, primary_key=True, index=True)
    provider_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    name = Column(String(150), nullable=False)
    equipment_type = Column(String(100), nullable=False)
    make_model = Column(String(150), nullable=True)
    description = Column(Text, nullable=True)
    charge_amount = Column(Float, nullable=False)
    charge_unit = Column(String(30), nullable=False, default="day")
    availability_days = Column(JSON, nullable=False, default=list)
    is_available = Column(Boolean, nullable=False, default=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc), nullable=False)

    provider = relationship("User", back_populates="equipment_listings")
    booking_requests = relationship("EquipmentBookingRequest", back_populates="listing", cascade="all, delete-orphan")


class EquipmentBookingRequest(Base):
    __tablename__ = "equipment_booking_requests"

    id = Column(Integer, primary_key=True, index=True)
    listing_id = Column(Integer, ForeignKey("equipment_listings.id", ondelete="CASCADE"), nullable=False, index=True)
    farmer_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    work_date = Column(String(50), nullable=False)
    start_time = Column(String(50), nullable=False)
    duration = Column(String(100), nullable=False)
    work_location = Column(String(255), nullable=False)
    message = Column(Text, nullable=True)
    status = Column(String(30), nullable=False, default="Pending")
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc), nullable=False)

    listing = relationship("EquipmentListing", back_populates="booking_requests")
    farmer = relationship("User", back_populates="equipment_booking_requests")


class WorkerEquipmentOperation(Base):
    """Stores a worker's ability, license, and proficiency to OPERATE equipment."""
    __tablename__ = "worker_equipment_operations"

    id = Column(Integer, primary_key=True, index=True)
    worker_profile_id = Column(Integer, ForeignKey("worker_profiles.id", ondelete="CASCADE"), nullable=False)
    equipment_id = Column(Integer, ForeignKey("equipment.id", ondelete="CASCADE"), nullable=False)
    proficiency_level = Column(String(50), default="Skilled", nullable=False)  # Beginner, Skilled, Expert
    has_license = Column(Boolean, default=False, nullable=False)
    license_number = Column(String(100), nullable=True)
    years_operating = Column(Float, default=1.0, nullable=False)

    worker = relationship("WorkerProfile", back_populates="equipment_operations")
    equipment = relationship("Equipment", back_populates="operating_workers")


class WorkerEquipmentOwnership(Base):
    """Stores equipment OWNED by or ACCESSED by the worker (separate from ability)."""
    __tablename__ = "worker_equipment_ownership"

    id = Column(Integer, primary_key=True, index=True)
    worker_profile_id = Column(Integer, ForeignKey("worker_profiles.id", ondelete="CASCADE"), nullable=False)
    equipment_id = Column(Integer, ForeignKey("equipment.id", ondelete="CASCADE"), nullable=False)
    ownership_type = Column(String(50), default="Sole Owner", nullable=False)  # Sole Owner, Family Owned, Cooperative Access, Rental Access
    make_model = Column(String(120), nullable=True)                           # e.g. Mahindra 575 DI (2022)
    year_of_manufacture = Column(Integer, nullable=True)
    available_for_hire = Column(Boolean, default=True, nullable=False)

    worker = relationship("WorkerProfile", back_populates="equipment_ownerships")
    equipment = relationship("Equipment", back_populates="owning_workers")


class WorkerAvailability(Base):
    __tablename__ = "worker_availability"

    id = Column(Integer, primary_key=True, index=True)
    worker_profile_id = Column(Integer, ForeignKey("worker_profiles.id", ondelete="CASCADE"), unique=True, nullable=False)
    available_days = Column(JSON, default=list, nullable=False)  # ["Monday", "Tuesday", ...]
    shift_preference = Column(String(50), default="Full Day (8 hrs)", nullable=False)
    is_available_now = Column(Boolean, default=True, nullable=False)
    max_travel_distance_km = Column(Integer, default=15, nullable=False)

    worker = relationship("WorkerProfile", back_populates="availability")


class WorkerExperience(Base):
    __tablename__ = "worker_experience"

    id = Column(Integer, primary_key=True, index=True)
    worker_profile_id = Column(Integer, ForeignKey("worker_profiles.id", ondelete="CASCADE"), nullable=False)
    farm_name = Column(String(150), nullable=False)
    crop_name = Column(String(100), nullable=False)
    task_performed = Column(String(150), nullable=False)
    location = Column(String(150), nullable=False)  # e.g. Mandya Taluk, Pandavapura
    duration_description = Column(String(100), nullable=False) # e.g. "2 Harvest Seasons (2024-2025)"
    supervisor_contact = Column(String(50), nullable=True)

    worker = relationship("WorkerProfile", back_populates="experiences")


class JobPosting(Base):
    __tablename__ = "job_postings"

    id = Column(Integer, primary_key=True, index=True)
    farmer_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(150), nullable=False)
    crop_type = Column(String(100), nullable=False)      # Paddy, Sugarcane, Cotton, Maize, Coconut, Vegetables, Other
    activity = Column(String(100), nullable=False)       # Ploughing, Sowing, Transplanting, Weeding, Spraying, Irrigation, Harvesting, Packing, Livestock Care
    description = Column(Text, nullable=False)
    field_condition = Column(Text, nullable=True)
    scope_of_work = Column(Text, nullable=True)
    expected_age = Column(String(50), nullable=True)
    expected_deliverables = Column(Text, nullable=True)
    amenities_provisions = Column(Text, nullable=True)
    required_skills = Column(JSON, default=list, nullable=False)
    required_experience_years = Column(Float, default=0.0, nullable=False)
    workers_required = Column(Integer, nullable=False, default=1)
    workers_hired = Column(Integer, nullable=False, default=0)
    work_location = Column(String(255), nullable=False)
    work_date = Column(String(50), nullable=False)
    start_time = Column(String(50), nullable=False)
    duration = Column(String(100), nullable=False)
    wage_per_worker = Column(Float, nullable=False)
    wage_type = Column(String(50), nullable=False, default="Daily") # Daily, Hourly, Fixed
    required_equipment = Column(JSON, default=list, nullable=False)
    equipment_arrangement = Column(String(100), nullable=False, default="Farmer provides") # Farmer provides, Worker provides, Rental required
    special_requirements = Column(Text, nullable=True)
    safety_requirements = Column(Text, nullable=True)
    status = Column(String(50), nullable=False, default="Active")   # Active, In Progress, Completed, Cancelled
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc), nullable=False)

    farmer = relationship("User", back_populates="job_postings")
    applications = relationship("JobApplication", back_populates="job", cascade="all, delete-orphan")
    bookings = relationship("WorkerBooking", back_populates="job", cascade="all, delete-orphan")
    attendances = relationship("Attendance", back_populates="job", cascade="all, delete-orphan")
    wage_payments = relationship("WagePayment", back_populates="job", cascade="all, delete-orphan")


class JobApplication(Base):
    __tablename__ = "job_applications"

    id = Column(Integer, primary_key=True, index=True)
    job_id = Column(Integer, ForeignKey("job_postings.id", ondelete="CASCADE"), nullable=False, index=True)
    worker_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    experience_summary = Column(Text, nullable=True)
    expected_wage = Column(Float, nullable=False, default=0.0)
    status = Column(String(50), default="Pending", nullable=False) # 'Pending', 'Accepted', 'Rejected', 'Withdrawn'
    cover_note = Column(Text, nullable=True)
    applied_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc), nullable=False)

    __table_args__ = (
        UniqueConstraint("job_id", "worker_id", name="uq_job_worker_application"),
    )

    job = relationship("JobPosting", back_populates="applications")
    worker = relationship("User", foreign_keys=[worker_id], back_populates="worker_applications")
    booking = relationship("WorkerBooking", back_populates="application", uselist=False, cascade="all, delete-orphan")


class WorkerBooking(Base):
    __tablename__ = "worker_bookings"

    id = Column(Integer, primary_key=True, index=True)
    job_id = Column(Integer, ForeignKey("job_postings.id", ondelete="CASCADE"), nullable=False, index=True)
    application_id = Column(Integer, ForeignKey("job_applications.id", ondelete="CASCADE"), unique=True, nullable=False)
    worker_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    farmer_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    agreed_wage = Column(Float, nullable=False)
    wage_type = Column(String(50), nullable=False, default="Daily")
    work_date = Column(String(50), nullable=False)
    duration = Column(String(100), nullable=False)
    work_location = Column(String(255), nullable=False)
    status = Column(String(50), default="Confirmed", nullable=False) # 'Confirmed', 'In Progress', 'Completed', 'Cancelled'
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc), nullable=False)

    job = relationship("JobPosting", back_populates="bookings")
    application = relationship("JobApplication", back_populates="booking")
    worker = relationship("User", foreign_keys=[worker_id], back_populates="worker_bookings")
    farmer = relationship("User", foreign_keys=[farmer_id], back_populates="farmer_bookings")
    attendance_records = relationship("Attendance", back_populates="booking", cascade="all, delete-orphan")
    wage_payment = relationship("WagePayment", back_populates="booking", uselist=False, cascade="all, delete-orphan")


class ApplicationNotification(Base):
    __tablename__ = "application_notifications"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(150), nullable=False)
    message = Column(Text, nullable=False)
    notification_type = Column(String(50), nullable=False) # e.g. "application_received", "application_accepted", "application_rejected", "booking_created"
    is_read = Column(Boolean, default=False, nullable=False)
    related_job_id = Column(Integer, nullable=True)
    related_application_id = Column(Integer, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    user = relationship("User", back_populates="notifications")


class FarmerActivity(Base):
    __tablename__ = "farmer_activities"

    id = Column(Integer, primary_key=True, index=True)
    farmer_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    action = Column(String(100), nullable=False)  # "Created Job Posting", "Updated Job", "Cancelled Job", etc.
    details = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    farmer = relationship("User", back_populates="farmer_activities")


class Attendance(Base):
    """
    Worker Attendance Model for tracking daily farm attendance.
    Prevents duplicate attendance for the same worker booking on the same date.
    """
    __tablename__ = "attendances"

    id = Column(Integer, primary_key=True, index=True)
    booking_id = Column(Integer, ForeignKey("worker_bookings.id", ondelete="CASCADE"), nullable=False, index=True)
    job_id = Column(Integer, ForeignKey("job_postings.id", ondelete="CASCADE"), nullable=False, index=True)
    worker_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    farmer_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    attendance_date = Column(String(50), nullable=False, index=True) # Format: YYYY-MM-DD
    status = Column(String(50), default="Pending", nullable=False)   # 'Present', 'Absent', 'Pending'
    marked_at = Column(DateTime, nullable=True)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc), nullable=False)
    remarks = Column(Text, nullable=True)

    __table_args__ = (
        UniqueConstraint("booking_id", "attendance_date", name="uq_booking_attendance_date"),
    )

    booking = relationship("WorkerBooking", back_populates="attendance_records")
    job = relationship("JobPosting", back_populates="attendances")
    worker = relationship("User", foreign_keys=[worker_id], back_populates="worker_attendances")
    farmer = relationship("User", foreign_keys=[farmer_id], back_populates="farmer_attendances")


class WagePayment(Base):
    """
    Wage & Payment record for an agricultural worker booking.
    Calculates payable amount dynamically based on attendance and agreed rate.
    Tracks paid amount, pending amount, and payment status.
    """
    __tablename__ = "wage_payments"

    id = Column(Integer, primary_key=True, index=True)
    booking_id = Column(Integer, ForeignKey("worker_bookings.id", ondelete="CASCADE"), unique=True, nullable=False, index=True)
    job_id = Column(Integer, ForeignKey("job_postings.id", ondelete="CASCADE"), nullable=False, index=True)
    worker_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    farmer_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    
    wage_type = Column(String(50), nullable=False, default="Daily") # 'Daily', 'Hourly', 'Fixed' / 'Per-job'
    agreed_rate = Column(Float, nullable=False)
    
    # Calculation audit details
    units_worked = Column(Float, default=0.0, nullable=False) # e.g. days present or hours worked
    days_present = Column(Integer, default=0, nullable=False)
    days_absent = Column(Integer, default=0, nullable=False)
    calculation_formula = Column(String(255), nullable=True) # e.g. "3 Days Present × ₹650.00/Daily"
    calculation_details = Column(JSON, default=dict, nullable=True) # breakdown dict
    
    payable_amount = Column(Float, nullable=False, default=0.0)
    paid_amount = Column(Float, nullable=False, default=0.0)
    pending_amount = Column(Float, nullable=False, default=0.0)
    payment_status = Column(String(50), default="Pending", nullable=False) # 'Pending', 'Partially Paid', 'Paid'
    
    latest_payment_date = Column(String(50), nullable=True)
    payment_method = Column(String(50), nullable=True) # 'Cash', 'UPI', 'Bank Transfer', 'Cheque'
    transaction_reference = Column(String(100), nullable=True)
    notes = Column(Text, nullable=True)
    
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc), nullable=False)

    __table_args__ = (
        UniqueConstraint("booking_id", name="uq_booking_wage_payment"),
    )

    booking = relationship("WorkerBooking", back_populates="wage_payment")
    job = relationship("JobPosting", back_populates="wage_payments")
    worker = relationship("User", foreign_keys=[worker_id], back_populates="worker_wage_payments")
    farmer = relationship("User", foreign_keys=[farmer_id], back_populates="farmer_wage_payments")
    transactions = relationship("PaymentTransaction", back_populates="wage_payment", cascade="all, delete-orphan")


class PaymentTransaction(Base):
    """
    Records an individual payment installment transaction against a WagePayment record.
    Preserves complete settlement history.
    """
    __tablename__ = "payment_transactions"

    id = Column(Integer, primary_key=True, index=True)
    wage_payment_id = Column(Integer, ForeignKey("wage_payments.id", ondelete="CASCADE"), nullable=False, index=True)
    amount = Column(Float, nullable=False)
    payment_date = Column(String(50), nullable=False) # YYYY-MM-DD
    payment_method = Column(String(50), nullable=False, default="Cash") # 'Cash', 'UPI', 'Bank Transfer', 'Cheque'
    transaction_reference = Column(String(100), nullable=True)
    notes = Column(Text, nullable=True)
    recorded_by_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    wage_payment = relationship("WagePayment", back_populates="transactions")
    recorded_by = relationship("User")


