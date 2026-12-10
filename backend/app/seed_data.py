from sqlalchemy.orm import Session
from app.models import Crop, Skill, AgriculturalTask, Equipment

def seed_karnataka_reference_data(db: Session):
    """Seed authentic Karnataka crops, skills, agricultural tasks, and equipment."""
    
    # 1. Crops
    crops_data = [
        {"name": "Sona Masoori Paddy", "category": "Cereals", "local_kannada_name": "ಸೋನಾ ಮಸೂರಿ ಭತ್ತ", "major_districts_in_karnataka": "Mandya, Raichur, Gangavathi, Davanagere"},
        {"name": "Ragi (Finger Millet)", "category": "Millets", "local_kannada_name": "ರಾಗಿ", "major_districts_in_karnataka": "Mandya, Tumakuru, Hassan, Ramanagara, Kolar"},
        {"name": "Sugarcane (Co 86032)", "category": "Cash Crops", "local_kannada_name": "ಕಬ್ಬು", "major_districts_in_karnataka": "Mandya, Belagavi, Bagalkote, Mysuru"},
        {"name": "Byadgi Chilli", "category": "Spices", "local_kannada_name": "ಬ್ಯಾಡಗಿ ಮೆಣಸಿನಕಾಯಿ", "major_districts_in_karnataka": "Haveri, Dharwad, Gadag, Ballari"},
        {"name": "Arecanut (Supari)", "category": "Plantation", "local_kannada_name": "ಅಡಿಕೆ", "major_districts_in_karnataka": "Shivamogga, Chikkamagaluru, Davanagere, Dakshina Kannada"},
        {"name": "Arabica & Robusta Coffee", "category": "Plantation", "local_kannada_name": "ಕಾಫಿ", "major_districts_in_karnataka": "Chikkamagaluru, Kodagu, Hassan"},
        {"name": "Cotton (Bt Cotton)", "category": "Fibre Crops", "local_kannada_name": "ಹತ್ತಿ", "major_districts_in_karnataka": "Haveri, Dharwad, Raichur, Kalaburagi"},
        {"name": "Maize (Corn)", "category": "Cereals", "local_kannada_name": "ಮೆಕ್ಕೆಜೋಳ", "major_districts_in_karnataka": "Davanagere, Haveri, Belagavi, Chikkamagaluru"},
        {"name": "Bengal Gram (Chickpea)", "category": "Pulses", "local_kannada_name": "ಕಡಲೆ", "major_districts_in_karnataka": "Dharwad, Vijayapura, Kalaburagi, Bagalkote"},
        {"name": "Kolar Tomato", "category": "Vegetables", "local_kannada_name": "ಟೊಮೇಟೊ", "major_districts_in_karnataka": "Kolar, Chikkaballapura, Belagavi"},
    ]
    for c in crops_data:
        if not db.query(Crop).filter(Crop.name == c["name"]).first():
            db.add(Crop(**c))

    # 2. Skills
    skills_data = [
        {"name": "Manual Paddy Transplanting", "category": "Cultivation", "kannada_name": "ಭತ್ತದ ನಾಟಿ ಕಾರ್ಯ", "description": "Quick synchronized manual paddy sapling transplantation in puddled fields."},
        {"name": "Tractor Plowing & Leveling", "category": "Machinery", "kannada_name": "ಟ್ರ್ಯಾಕ್ಟರ್ ಉಳುಮೆ ಮತ್ತು ಮಟ್ಟ ಮಾಡುವುದು", "description": "Primary and secondary deep tillage using 40-50 HP tractors and rotavators."},
        {"name": "Sugarcane Harvesting & Loading", "category": "Harvesting", "kannada_name": "ಕಬ್ಬು ಕಡಿಯುವುದು ಮತ್ತು ಲೋಡಿಂಗ್", "description": "Manual knife cutting, detragging, bunding, and trolley stacking."},
        {"name": "Arecanut Plucking & Processing", "category": "Plantation", "kannada_name": "ಅಡಿಕೆ ಕೊಯ್ಲು ಮತ್ತು ಸುಲಿಯುವುದು", "description": "Skilled tree climbing or bamboo pole sickle plucking and de-husking."},
        {"name": "Precision Drone Piloting", "category": "Drone Tech", "kannada_name": "ಕೃಷಿ ಡ್ರೋನ್ ಚಾಲನೆ", "description": "Autonomous flight path planning and ultra-low volume foliar spraying."},
        {"name": "Drip Irrigation & Fertigation", "category": "Irrigation", "kannada_name": "ಹನಿ ನೀರಾವರಿ ನಿರ್ವಹಣೆ", "description": "Venturi fertilizer injection, sub-main line flushing, and lateral emitter repair."},
        {"name": "Combine Harvester Operation", "category": "Machinery", "kannada_name": "ಕಂಬೈನ್ ಹಾರ್ವೆಸ್ಟರ್ ಚಾಲನೆ", "description": "Operating multi-crop self-propelled track or wheel combine harvesters."},
        {"name": "Manual Weed Eradication", "category": "Cultivation", "kannada_name": "ಕಳೆ ಕೀಳುವುದು", "description": "Selective hoeing and inter-crop weeding without damaging root systems."},
        {"name": "Coffee Bean Picking", "category": "Plantation", "kannada_name": "ಕಾಫಿ ಹಣ್ಣು ಕೀಳುವುದು", "description": "Selective harvesting of fully ripe red coffee berries in shade canopy."},
        {"name": "Cotton Boll Picking", "category": "Harvesting", "kannada_name": "ಹತ್ತಿ ಕೀಳುವುದು", "description": "Clean dry boll picking free of bracts and foreign trash."},
    ]
    for s in skills_data:
        if not db.query(Skill).filter(Skill.name == s["name"]).first():
            db.add(Skill(**s))

    # 3. Agricultural Tasks
    tasks_data = [
        {"name": "Paddy Field Puddling & Bunding", "category": "Land Preparation", "kannada_name": "ಭತ್ತದ ಗದ್ದೆ ಹಸನು ಮಾಡುವುದು", "season": "Kharif / Rabi"},
        {"name": "Sugarcane Planting & Ridge Making", "category": "Sowing", "kannada_name": "ಕಬ್ಬು ನೆಡುವುದು", "season": "Kharif / Annual"},
        {"name": "Byadgi Chilli Harvesting & Sun Drying", "category": "Harvesting", "kannada_name": "ಮೆಣಸಿನಕಾಯಿ ಕೊಯ್ಲು ಮತ್ತು ಒಣಗಿಸುವುದು", "season": "Rabi"},
        {"name": "Pesticide & Fungicide Spraying", "category": "Crop Protection", "kannada_name": "ಕೀಟನಾಶಕ ಸಿಂಪಡಣೆ", "season": "All Seasons"},
        {"name": "Arecanut Spraying with Bordeaux Mixture", "category": "Disease Prevention", "kannada_name": "ಬೋರ್ಡೋ ದ್ರಾವಣ ಸಿಂಪಡಣೆ", "season": "Pre-Monsoon"},
        {"name": "Ragi Harvesting & Threshing", "category": "Harvesting", "kannada_name": "ರಾಗಿ ಕೊಯ್ಲು ಮತ್ತು ಒಕ್ಕಣೆ", "season": "Kharif Post-Monsoon"},
        {"name": "Maize De-husking & Bagging", "category": "Post-Harvest", "kannada_name": "ಮೆಕ್ಕೆಜೋಳ ಸುಲಿಯುವುದು", "season": "Kharif / Rabi"},
        {"name": "Tractor Deep Summer Plowing", "category": "Land Preparation", "kannada_name": "ಬೇಸಿಗೆ ಆಳ ಉಳುಮೆ", "season": "Summer"},
    ]
    for t in tasks_data:
        if not db.query(AgriculturalTask).filter(AgriculturalTask.name == t["name"]).first():
            db.add(AgriculturalTask(**t))

    # 4. Equipment
    equipment_data = [
        {"name": "Mahindra 575 DI Tractor (45 HP)", "category": "Heavy Machinery", "requires_license": True, "description": "Standard 4-cylinder farm tractor widely used across Karnataka."},
        {"name": "John Deere 5050 D Tractor (50 HP)", "category": "Heavy Machinery", "requires_license": True, "description": "Heavy-duty fuel efficient tractor with power steering."},
        {"name": "Kubota DC-68G Combine Harvester", "category": "Heavy Machinery", "requires_license": True, "description": "Rubber crawler track harvester optimal for wet Mandya paddy fields."},
        {"name": "VST Shakti 130 DI Power Tiller (13 HP)", "category": "Implements", "requires_license": False, "description": "Ideal for smallholder horticulture, inter-cultivation, and wetland preparation."},
        {"name": "Kisan Agri Drone Sprayer (16 Litre)", "category": "Drone Tech", "requires_license": True, "description": "DGCA compliant agricultural spraying drone with dual radar sensors."},
        {"name": "Shaktiman Regular Light Rotavator (6 Feet)", "category": "Implements", "requires_license": False, "description": "Multi-speed gearbox rotavator for fine seedbed preparation."},
        {"name": "Yanmar 4-Row Paddy Transplanter", "category": "Machinery", "requires_license": False, "description": "Walk-behind mechanised rice sapling transplanter."},
        {"name": "Aspee Battery Knapsack Sprayer (16L)", "category": "Handheld Powered", "requires_license": False, "description": "Rechargeable 12V battery chemical/organic sprayer."},
    ]
    for e in equipment_data:
        if not db.query(Equipment).filter(Equipment.name == e["name"]).first():
            db.add(Equipment(**e))

    db.commit()
