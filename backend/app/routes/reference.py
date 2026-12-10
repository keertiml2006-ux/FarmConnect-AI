from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Crop, Skill, AgriculturalTask, Equipment
from app.schemas_profile import CropSchema, SkillSchema, AgriculturalTaskSchema, EquipmentSchema

router = APIRouter(prefix="/api/reference", tags=["Reference Catalogs"])

@router.get("/crops", response_model=List[CropSchema])
def get_crops(db: Session = Depends(get_db)):
    """Return all standard crops in Karnataka and southern India."""
    return db.query(Crop).order_by(Crop.category, Crop.name).all()

@router.get("/skills", response_model=List[SkillSchema])
def get_skills(db: Session = Depends(get_db)):
    """Return agricultural workforce skills."""
    return db.query(Skill).order_by(Skill.category, Skill.name).all()

@router.get("/tasks", response_model=List[AgriculturalTaskSchema])
def get_agricultural_tasks(db: Session = Depends(get_db)):
    """Return agricultural tasks and field activities."""
    return db.query(AgriculturalTask).order_by(AgriculturalTask.category, AgriculturalTask.name).all()

@router.get("/equipment", response_model=List[EquipmentSchema])
def get_equipment_catalog(db: Session = Depends(get_db)):
    """Return farm machinery, implements, and drone equipment."""
    return db.query(Equipment).order_by(Equipment.category, Equipment.name).all()

@router.get("/karnataka-districts")
def get_karnataka_districts():
    """Return realistic districts and agricultural hubs in Karnataka."""
    return {
        "state": "Karnataka",
        "districts": [
            {"name": "Mandya", "hub": "Cauvery Basin (Paddy, Sugarcane)", "taluks": ["Pandavapura", "Srirangapatna", "Maddur", "Malavalli", "K.R. Pet", "Nagamangala"]},
            {"name": "Haveri", "hub": "Spices & Cotton Hub (Byadgi Chilli, Bt Cotton)", "taluks": ["Byadgi", "Ranebennur", "Haveri", "Hangal", "Hirekerur", "Shiggaon"]},
            {"name": "Belagavi", "hub": "Northern Sugarcane & Vegetable Belt", "taluks": ["Athani", "Bailhongal", "Chikkodi", "Gokak", "Hukkeri", "Raibag", "Saundatti"]},
            {"name": "Dharwad", "hub": "Pulses & University of Agricultural Sciences", "taluks": ["Dharwad", "Hubballi", "Kalghatgi", "Kundgol", "Navalgund"]},
            {"name": "Shivamogga", "hub": "Arecanut & Paddy Malnad Zone", "taluks": ["Thirthahalli", "Sagara", "Shikaripura", "Bhadravathi", "Soraba", "Hosanagara"]},
            {"name": "Chikkamagaluru", "hub": "Coffee & Black Pepper Estate Belt", "taluks": ["Mudigere", "Koppa", "N.R. Pura", "Tarikere", "Kadur", "Sringeri"]},
            {"name": "Bagalkote", "hub": "Ghataprabha Basin (Sugarcane, Pomegranate, Turmeric)", "taluks": ["Jamkhandi", "Mudhol", "Badami", "Bilgi", "Hunagund"]},
            {"name": "Raichur", "hub": "Tungabhadra Rice Bowl & Cotton", "taluks": ["Sindhanur", "Manvi", "Devadurga", "Lingsugur"]},
            {"name": "Davanagere", "hub": "Maize & Paddy Corridor", "taluks": ["Harihar", "Honnali", "Channagiri", "Jagalur"]},
            {"name": "Mysuru", "hub": "Silk, Banana & Tobacco Zone", "taluks": ["Nanjangud", "Hunsur", "Periyapatna", "T. Narasipura", "H.D. Kote"]},
            {"name": "Tumakuru", "hub": "Coconut & Ragi Heartland", "taluks": ["Tiptur", "Kunigal", "Gubbi", "Madhugiri", "Sira", "Turuvekere"]},
            {"name": "Hassan", "hub": "Potato, Ginger, Maize & Coffee", "taluks": ["Alur", "Arkalgud", "Arsikere", "Belur", "Channarayapatna", "Sakleshpur"]},
            {"name": "Kolar", "hub": "Precision Tomato & Dairy Zone", "taluks": ["Mulbagal", "Bangarapet", "Srinivaspur", "Malur"]},
            {"name": "Vijayapura", "hub": "Grapes, Lime & Bengal Gram", "taluks": ["Indi", "Muddebihal", "Sindgi", "Basavana Bagewadi"]}
        ]
    }
