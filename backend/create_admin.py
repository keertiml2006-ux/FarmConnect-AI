import sys
import argparse
import getpass
from pathlib import Path

# Add backend directory to sys.path so app modules import cleanly
sys.path.insert(0, str(Path(__file__).resolve().parent))

from app.database import SessionLocal, engine, Base
from app.models import User
from app.security import get_password_hash

def create_admin(full_name: str, email: str, mobile_number: str, password: str, village: str, district: str, state: str):
    # Ensure database schema exists/
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    try:
        cleaned_email = email.strip().lower()
        cleaned_mobile = mobile_number.strip()

        existing = db.query(User).filter(User.email == cleaned_email).first()
        if existing:
            if existing.role == "admin":
                print(f"[*] Admin account with email '{cleaned_email}' already exists.")
                return existing
            else:
                print(f"[!] An account with email '{cleaned_email}' already exists with role '{existing.role}'. Upgrading to admin...")
                existing.role = "admin"
                existing.hashed_password = get_password_hash(password)
                db.commit()
                print(f"[+] User upgraded to Administrator successfully.")
                return existing

        admin = User(
            full_name=full_name.strip(),
            email=cleaned_email,
            mobile_number=cleaned_mobile,
            hashed_password=get_password_hash(password),
            village=village.strip(),
            district=district.strip(),
            state=state.strip(),
            role="admin",
            is_active=True
        )
        db.add(admin)
        db.commit()
        db.refresh(admin)
        print(f"[+] Admin account created successfully:")
        print(f"    - ID: {admin.id}")
        print(f"    - Name: {admin.full_name}")
        print(f"    - Email: {admin.email}")
        print(f"    - Mobile: {admin.mobile_number}")
        print(f"    - Role: {admin.role}")
        return admin
    finally:
        db.close()

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Secure Admin Creation Tool for FarmConnect AI")
    parser.add_argument("--name", default="FarmConnect SuperAdmin", help="Admin Full Name")
    parser.add_argument("--email", default="admin@farmconnect.ai", help="Admin Email")
    parser.add_argument("--mobile", default="+919999900001", help="Admin Mobile Number")
    parser.add_argument("--password", help="Admin password (omit to enter it securely)")
    parser.add_argument("--village", default="HQ Complex", help="Village")
    parser.add_argument("--district", default="Central Tech", help="District")
    parser.add_argument("--state", default="AgriHub", help="State")

    args = parser.parse_args()

    password = args.password
    if password is None:
        password = getpass.getpass("Admin password: ")
        if password != getpass.getpass("Confirm admin password: "):
            parser.error("The passwords do not match.")
    if not password:
        parser.error("The admin password must not be empty.")

    print("[*] Initializing controlled Admin setup...")
    create_admin(
        full_name=args.name,
        email=args.email,
        mobile_number=args.mobile,
        password=password,
        village=args.village,
        district=args.district,
        state=args.state
    )
