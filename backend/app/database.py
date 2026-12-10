import logging
from sqlalchemy import create_engine, inspect, text
from sqlalchemy.orm import declarative_base, sessionmaker
from app import config

logger = logging.getLogger("farmconnect.database")
logging.basicConfig(level=logging.INFO)

# Use PostgreSQL in production. SQLite fallback is limited to local development.
engine = None
active_db_type = "unknown"

if config.DATABASE_URL:
    try:
        pg_engine = create_engine(
            config.DATABASE_URL,
            pool_pre_ping=True,
            connect_args={"connect_timeout": 2}
        )
        with pg_engine.connect():
            logger.info("Successfully connected to the configured PostgreSQL database.")
            engine = pg_engine
            active_db_type = "PostgreSQL"
    except Exception:
        if config.IS_PRODUCTION:
            logger.error("Could not connect to the configured production PostgreSQL database.")
            raise RuntimeError(
                "Could not connect to the configured production PostgreSQL database."
            ) from None
        logger.warning("Could not connect to PostgreSQL; using the local SQLite fallback.")

if engine is None:
    if config.IS_PRODUCTION:
        raise RuntimeError("A production PostgreSQL database is required.")
    engine = create_engine(
        config.SQLITE_URL,
        connect_args={"check_same_thread": False}
    )
    active_db_type = "SQLite"

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# Safe migration check on engine initialization
try:
    with engine.begin() as conn:
        inspector = inspect(conn)
        if "users" in inspector.get_table_names():
            columns = {c["name"] for c in inspector.get_columns("users")}
            if "preferred_language" not in columns:
                conn.execute(
                    text("ALTER TABLE users ADD COLUMN preferred_language VARCHAR(5) NOT NULL DEFAULT 'en'")
                )
        if "worker_profiles" in inspector.get_table_names():
            columns = {c["name"] for c in inspector.get_columns("worker_profiles")}
            if "work_categories" not in columns:
                conn.execute(
                    text("ALTER TABLE worker_profiles ADD COLUMN work_categories JSON NOT NULL DEFAULT '[]'")
                )
        if "job_applications" in inspector.get_table_names():
            columns = [c["name"] for c in inspector.get_columns("job_applications")]
            if "experience_summary" not in columns:
                conn.execute(text("ALTER TABLE job_applications ADD COLUMN experience_summary TEXT"))
            if "expected_wage" not in columns:
                conn.execute(text("ALTER TABLE job_applications ADD COLUMN expected_wage FLOAT DEFAULT 0.0"))
            if "updated_at" not in columns:
                conn.execute(text("ALTER TABLE job_applications ADD COLUMN updated_at TIMESTAMP"))
        if "job_postings" in inspector.get_table_names():
            columns = {c["name"] for c in inspector.get_columns("job_postings")}
            for name, column_type in (
                ("field_condition", "TEXT"),
                ("scope_of_work", "TEXT"),
                ("expected_age", "VARCHAR(50)"),
                ("expected_deliverables", "TEXT"),
                ("amenities_provisions", "TEXT"),
            ):
                if name not in columns:
                    conn.execute(text(f"ALTER TABLE job_postings ADD COLUMN {name} {column_type}"))
except Exception:
    logger.exception("Database schema migration failed")
    raise

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
