import os
import secrets
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent

ENVIRONMENT = os.getenv("ENVIRONMENT", "development").strip().lower()
IS_PRODUCTION = ENVIRONMENT == "production"

DATABASE_URL = os.getenv("DATABASE_URL")

# SQLite is a local development fallback only. Production uses managed PostgreSQL.
SQLITE_URL = os.getenv("SQLITE_URL", f"sqlite:///{BASE_DIR}/farmconnect_ai.db")

SECRET_KEY = os.getenv("SECRET_KEY")
ADMIN_SETUP_SECRET = os.getenv("ADMIN_SETUP_SECRET")
if IS_PRODUCTION:
    missing_settings = [
        name
        for name, value in (
            ("DATABASE_URL", DATABASE_URL),
            ("SECRET_KEY", SECRET_KEY),
            ("ADMIN_SETUP_SECRET", ADMIN_SETUP_SECRET),
            ("CORS_ORIGINS", os.getenv("CORS_ORIGINS")),
        )
        if not value
    ]
    if missing_settings:
        raise RuntimeError(
            "Missing required production environment settings: "
            + ", ".join(missing_settings)
        )
else:
    SECRET_KEY = SECRET_KEY or secrets.token_urlsafe(32)
    ADMIN_SETUP_SECRET = ADMIN_SETUP_SECRET or secrets.token_urlsafe(32)

ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24  # 24 Hours
REMEMBER_ME_EXPIRE_DAYS = 30           # 30 Days

# CORS Allowed Origins; production origins are supplied as a comma-separated environment value.
default_cors_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]
CORS_ORIGINS = [
    origin.strip().rstrip("/")
    for origin in os.getenv("CORS_ORIGINS", ",".join(default_cors_origins)).split(",")
    if origin.strip()
]

AI_API_URL = os.getenv("AI_API_URL", "").strip()
AI_API_KEY = os.getenv("AI_API_KEY", "").strip()
AI_MODEL = os.getenv("AI_MODEL", "").strip()
