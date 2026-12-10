from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app import config
from app.database import engine, Base, SessionLocal, active_db_type
from app.models import *
from app.seed_data import seed_karnataka_reference_data
from app.routes import auth, dashboard, reference, profiles, jobs, applications, bookings, matching, attendance, payments, assistant, equipment

# Initialize tables automatically on startup
Base.metadata.create_all(bind=engine)

# Seed Karnataka agricultural reference catalog
db = SessionLocal()
try:
    seed_karnataka_reference_data(db)
finally:
    db.close()

app = FastAPI(
    title="FarmConnect AI API",
    description="Intelligent Agricultural Workforce Management Platform API with Complete Karnataka Agricultural Catalog",
    version="1.4.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=config.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API Routers
app.include_router(auth.router)
app.include_router(dashboard.router)
app.include_router(reference.router)
app.include_router(profiles.router)
app.include_router(jobs.router)
app.include_router(applications.router)
app.include_router(bookings.router)
app.include_router(matching.router)
app.include_router(attendance.router)
app.include_router(payments.router)
app.include_router(assistant.router)
app.include_router(equipment.router)

@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "service": "FarmConnect AI Backend",
        "database_engine": active_db_type,
        "region": "Karnataka Agricultural Grid",
        "version": "1.1.0"
    }
