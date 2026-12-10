import secrets
from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import or_, func

from app import config
from app.database import get_db
from app.models import User, PasswordResetToken, WorkerProfile, WorkerAvailability, EquipmentProviderProfile
from app.schemas import (
    UserRegisterRequest,
    UserLoginRequest,
    UserResponse,
    TokenResponse,
    ForgotPasswordRequest,
    ResetPasswordRequest,
    AdminCreateRequest,
    UserPreferencesUpdateRequest
)
from app.security import (
    get_password_hash,
    verify_password,
    create_access_token,
    get_current_user
)

router = APIRouter(prefix="/api/auth", tags=["Authentication"])

@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register_user(req: UserRegisterRequest, db: Session = Depends(get_db)):
    """
    Public registration is reserved for farmer, worker, and equipment provider roles.
    Public registration of admin accounts is strictly rejected.
    """
    cleaned_email = req.email.strip().lower()
    cleaned_mobile = req.mobile_number.strip()

    # Reject admin role if somehow passed
    if req.role.lower() not in ["farmer", "worker", "equipment_provider"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Public registration is only available for farmer, worker, or equipment provider roles."
        )
    if req.role == "equipment_provider" and not req.provider_business_name:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Business or provider name is required for equipment providers."
        )

    # Check for existing email
    existing_user_email = db.query(User).filter(func.lower(User.email) == cleaned_email).first()
    if existing_user_email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email address already exists. Please log in."
        )

    # Check for existing mobile number
    existing_user_phone = db.query(User).filter(User.mobile_number == cleaned_mobile).first()
    if existing_user_phone:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this mobile number already exists. Please log in."
        )

    # Hash password and create user
    hashed = get_password_hash(req.password)
    user = User(
        full_name=req.full_name.strip(),
        email=cleaned_email,
        mobile_number=cleaned_mobile,
        hashed_password=hashed,
        village=req.village.strip(),
        district=req.district.strip(),
        state=req.state.strip(),
        preferred_language=req.preferred_language,
        role=req.role.lower(),
        is_active=True
    )
    if user.role == "worker":
        user.worker_profile = WorkerProfile(
            name=user.full_name,
            mobile_number=user.mobile_number,
            village=user.village,
            district=user.district,
            state=user.state or "Karnataka",
            expected_wage=f"₹{req.expected_wage:g} / day",
            work_categories=req.work_categories,
            availability=WorkerAvailability(available_days=req.available_days),
        )
    elif user.role == "equipment_provider":
        user.equipment_provider_profile = EquipmentProviderProfile(
            business_name=req.provider_business_name,
            business_type="Individual provider",
        )

    db.add(user)
    db.commit()
    db.refresh(user)

    # Generate access token
    expires_delta = timedelta(minutes=config.ACCESS_TOKEN_EXPIRE_MINUTES)
    token = create_access_token(
        data={"sub": str(user.id), "role": user.role, "email": user.email},
        expires_delta=expires_delta
    )

    return TokenResponse(
        access_token=token,
        token_type="bearer",
        user=UserResponse.model_validate(user),
        expires_in=int(expires_delta.total_seconds())
    )


@router.post("/login", response_model=TokenResponse)
def login_user(req: UserLoginRequest, db: Session = Depends(get_db)):
    """
    Login with either registered email address or mobile number, with password and remember me option.
    """
    identifier_clean = req.identifier.strip()

    # Find user by email (case-insensitive) OR mobile number
    user = db.query(User).filter(
        or_(
            func.lower(User.email) == identifier_clean.lower(),
            User.mobile_number == identifier_clean
        )
    ).first()

    if not user or not verify_password(req.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials. Please verify your email/mobile number and password."
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your account has been deactivated. Please contact support."
        )

    # Set expiration based on remember_me option
    if req.remember_me:
        expires_delta = timedelta(days=config.REMEMBER_ME_EXPIRE_DAYS)
    else:
        expires_delta = timedelta(minutes=config.ACCESS_TOKEN_EXPIRE_MINUTES)

    token = create_access_token(
        data={"sub": str(user.id), "role": user.role, "email": user.email},
        expires_delta=expires_delta
    )

    return TokenResponse(
        access_token=token,
        token_type="bearer",
        user=UserResponse.model_validate(user),
        expires_in=int(expires_delta.total_seconds())
    )


@router.get("/me", response_model=UserResponse)
def get_current_user_profile(current_user: User = Depends(get_current_user)):
    """Return the profile of the currently authenticated user."""
    return UserResponse.model_validate(current_user)


@router.put("/preferences", response_model=UserResponse)
def update_user_preferences(
    req: UserPreferencesUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    current_user.preferred_language = req.preferred_language
    db.commit()
    db.refresh(current_user)
    return UserResponse.model_validate(current_user)


@router.post("/forgot-password")
def forgot_password(req: ForgotPasswordRequest, db: Session = Depends(get_db)):
    """
    Generate a password reset token for the given email or mobile number.
    In production this would email/SMS the reset link; for development it returns the token.
    """
    identifier_clean = req.identifier.strip()
    user = db.query(User).filter(
        or_(
            func.lower(User.email) == identifier_clean.lower(),
            User.mobile_number == identifier_clean
        )
    ).first()

    if not user:
        # Avoid user enumeration by returning standard positive notice
        return {
            "message": "If an account matching this identifier exists, password reset instructions have been dispatched.",
            "success": True
        }

    # Generate secure reset token
    token = secrets.token_urlsafe(32)
    expires_at = datetime.now(timezone.utc) + timedelta(hours=1)

    reset_record = PasswordResetToken(
        user_id=user.id,
        token=token,
        expires_at=expires_at,
        is_used=False
    )
    db.add(reset_record)
    db.commit()

    return {
        "message": f"Password reset token generated for {user.full_name}.",
        "reset_token": token,
        "instructions": "Use this token on the Reset Password page to configure a new password.",
        "success": True
    }


@router.post("/reset-password")
def reset_password(req: ResetPasswordRequest, db: Session = Depends(get_db)):
    """Validate reset token and update password."""
    now = datetime.now(timezone.utc)
    token_record = db.query(PasswordResetToken).filter(
        PasswordResetToken.token == req.token.strip(),
        PasswordResetToken.is_used == False
    ).first()

    if not token_record:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or already used password reset token."
        )

    # Convert expires_at to aware if needed
    record_expiry = token_record.expires_at
    if record_expiry.tzinfo is None:
        record_expiry = record_expiry.replace(tzinfo=timezone.utc)

    if record_expiry < now:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This password reset token has expired. Please request a new one."
        )

    user = db.query(User).filter(User.id == token_record.user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Associated user account not found."
        )

    # Update password and invalidate token
    user.hashed_password = get_password_hash(req.new_password)
    token_record.is_used = True
    db.commit()

    return {
        "message": "Your password has been successfully reset. You may now log in with your new credentials.",
        "success": True
    }


@router.post("/admin-setup", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def setup_admin_user(req: AdminCreateRequest, db: Session = Depends(get_db)):
    """
    Controlled setup endpoint for creating initial Administrator accounts.
    Requires the ADMIN_SETUP_SECRET environment key.
    """
    if req.admin_secret != config.ADMIN_SETUP_SECRET:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access forbidden: Invalid admin setup secret key."
        )

    cleaned_email = req.email.strip().lower()
    cleaned_mobile = req.mobile_number.strip()

    existing = db.query(User).filter(
        or_(
            func.lower(User.email) == cleaned_email,
            User.mobile_number == cleaned_mobile
        )
    ).first()

    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email or mobile number already exists."
        )

    admin_user = User(
        full_name=req.full_name.strip(),
        email=cleaned_email,
        mobile_number=cleaned_mobile,
        hashed_password=get_password_hash(req.password),
        village=req.village.strip(),
        district=req.district.strip(),
        state=req.state.strip(),
        role="admin",
        is_active=True
    )
    db.add(admin_user)
    db.commit()
    db.refresh(admin_user)

    return UserResponse.model_validate(admin_user)
