import re
from datetime import date, timedelta
from typing import Optional, Tuple

import httpx
from sqlalchemy.orm import Session

from app import config
from app.models import Crop, Equipment, JobPosting, User
from app.schemas_assistant import AssistantChatRequest, AssistantChatResponse
from app.services.matching_service import matching_engine


LANGUAGE_NAMES = {
    "en": "English",
    "kn": "Kannada",
    "hi": "Hindi",
    "te": "Telugu",
}

FALLBACK_GUIDANCE = {
    "en": {
        "registration": "To register, choose Farmer, Worker, or Equipment Provider, enter your details, and follow the steps on the form.",
        "post_job": "To create a job, open the farmer dashboard and choose Post a Job. Add the activity, crop, location, date, workers, wage, and any machinery needed.",
        "find_jobs": "To find work, open Find Jobs. Review the location, date, wage, and requirements, then choose Apply Now.",
        "wage": "The job card shows the wage and whether it is daily, hourly, or fixed. Confirm the amount and work duration with the farmer before accepting.",
        "matching": "Worker match scores are calculated from skills, location, experience, availability, wage, equipment, and crop/task history. They are not random.",
        "status": "Check My Applications for Pending, Accepted, or Rejected status. An accepted application creates a booking shown in My Bookings.",
        "notifications": "Open Notifications in your dashboard to review job applications, decisions, and booking updates.",
        "equipment": "Equipment providers can add machinery, set a service charge and availability, then review and respond to booking requests.",
        "farming": "For reliable crop advice, share the crop, its growth stage, your soil or water conditions, and the symptoms you see. Prefer soil-test guidance and follow product labels and local agricultural extension advice.",
        "activity": "Ploughing loosens soil; sowing places seeds; transplanting moves seedlings; weeding removes competing plants; spraying applies crop-protection products; irrigation supplies water; harvesting gathers mature crops. Follow local extension advice and product labels.",
        "ask_activity": "Which farm activity do you need workers for, such as ploughing, weeding, or harvesting?",
        "ask_wage": "What daily wage are you offering? I need it to compare worker wage expectations fairly.",
        "no_workers": "I couldn't find active, available worker profiles matching those criteria. Try another activity, location, or wage.",
        "worker_matches": "I found {count} registered worker profile(s) matching {activity} near {location}. The cards below show their real profile and match details.",
        "worker_jobs": "I found {count} active agricultural job(s) from the database that match your profile.",
        "no_jobs": "There are no active available jobs matching your profile right now. Check again later.",
        "role_farmer": "Sign in with a farmer account to search registered workers.",
        "role_worker": "Sign in with a worker account to see jobs matched to your profile.",
        "assistant_unavailable": "The configured AI service is unavailable. I’m showing FarmConnect’s basic guidance instead.",
        "default": "I can help with agricultural work, wages, job applications, matching, equipment, and using FarmConnect. Ask a short question or choose the speaker to hear my answer.",
    },
    "kn": {
        "registration": "ನೋಂದಣಿಗೆ ರೈತ, ಕಾರ್ಮಿಕ ಅಥವಾ ಯಂತ್ರೋಪಕರಣ ಒದಗಿಸುವವರನ್ನು ಆಯ್ಕೆ ಮಾಡಿ, ವಿವರಗಳನ್ನು ತುಂಬಿ ಮತ್ತು ಹಂತಗಳನ್ನು ಅನುಸರಿಸಿ.",
        "post_job": "ಕೆಲಸ ಪ್ರಕಟಿಸಲು ರೈತರ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ನಲ್ಲಿ ಕೆಲಸ ಪ್ರಕಟಿಸಿ ಆಯ್ಕೆಮಾಡಿ. ಕೆಲಸ, ಬೆಳೆ, ಸ್ಥಳ, ದಿನಾಂಕ, ಕಾರ್ಮಿಕರು, ಕೂಲಿ ಮತ್ತು ಯಂತ್ರೋಪಕರಣದ ವಿವರ ನೀಡಿ.",
        "find_jobs": "ಕೆಲಸ ಹುಡುಕಲು ಕೆಲಸ ಹುಡುಕಿ ತೆರೆಯಿರಿ. ಸ್ಥಳ, ದಿನಾಂಕ, ಕೂಲಿ ಮತ್ತು ಅವಶ್ಯಕತೆಗಳನ್ನು ನೋಡಿ ಈಗಲೇ ಅರ್ಜಿ ಮಾಡಿ ಆಯ್ಕೆಮಾಡಿ.",
        "wage": "ಕೆಲಸದ ಕಾರ್ಡ್‌ನಲ್ಲಿ ಕೂಲಿ ಮತ್ತು ಅದು ದಿನ, ಗಂಟೆ ಅಥವಾ ನಿಗದಿತ ದರವೇ ಎಂದು ಕಾಣುತ್ತದೆ. ಒಪ್ಪುವ ಮೊದಲು ರೈತರೊಂದಿಗೆ ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.",
        "matching": "ಹೊಂದಾಣಿಕೆ ಅಂಕವು ಕೌಶಲ್ಯ, ಸ್ಥಳ, ಅನುಭವ, ಲಭ್ಯತೆ, ಕೂಲಿ, ಯಂತ್ರೋಪಕರಣ ಮತ್ತು ಬೆಳೆ/ಕೆಲಸದ ಅನುಭವದಿಂದ ಲೆಕ್ಕಿಸಲಾಗುತ್ತದೆ.",
        "status": "ನನ್ನ ಅರ್ಜಿಗಳಲ್ಲಿ ಬಾಕಿ, ಅಂಗೀಕೃತ ಅಥವಾ ತಿರಸ್ಕೃತ ಸ್ಥಿತಿಯನ್ನು ನೋಡಿ. ಅಂಗೀಕೃತ ಅರ್ಜಿ ನನ್ನ ಬುಕ್ಕಿಂಗ್‌ಗಳಲ್ಲಿ ಕಾಣುತ್ತದೆ.",
        "notifications": "ಕೆಲಸದ ಅರ್ಜಿ ಮತ್ತು ಬುಕ್ಕಿಂಗ್ ಮಾಹಿತಿಗಾಗಿ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ನ ಸೂಚನೆಗಳನ್ನು ತೆರೆಯಿರಿ.",
        "equipment": "ಯಂತ್ರೋಪಕರಣ ಒದಗಿಸುವವರು ಯಂತ್ರದ ವಿವರ, ಬಾಡಿಗೆ ದರ ಮತ್ತು ಲಭ್ಯತೆಯನ್ನು ಸೇರಿಸಿ ವಿನಂತಿಗಳಿಗೆ ಉತ್ತರಿಸಬಹುದು.",
        "farming": "ಬೆಳೆ ಸಲಹೆಗೆ ಬೆಳೆ, ಬೆಳವಣಿಗೆಯ ಹಂತ, ಮಣ್ಣು ಅಥವಾ ನೀರಿನ ಸ್ಥಿತಿ ಮತ್ತು ಲಕ್ಷಣಗಳನ್ನು ತಿಳಿಸಿ. ಮಣ್ಣಿನ ಪರೀಕ್ಷೆ ಮತ್ತು ಸ್ಥಳೀಯ ಕೃಷಿ ವಿಸ್ತರಣಾ ಸಲಹೆ ಅನುಸರಿಸಿ; ಉತ್ಪನ್ನದ ಲೇಬಲ್ ಸೂಚನೆ ಪಾಲಿಸಿ.",
        "activity": "ಉಳುಮೆ ಮಣ್ಣನ್ನು ಸಡಿಲಗೊಳಿಸುತ್ತದೆ; ಬಿತ್ತನೆ ಬೀಜಗಳನ್ನು ನೆಡುತ್ತದೆ; ನಾಟಿ ಸಸಿಗಳನ್ನು ಸ್ಥಳಾಂತರಿಸುತ್ತದೆ; ಕಳೆ ತೆಗೆಯುವುದು ಬೆಳೆಗಳ ಸ್ಪರ್ಧೆಯನ್ನು ಕಡಿಮೆ ಮಾಡುತ್ತದೆ; ನೀರಾವರಿ ನೀರು ಒದಗಿಸುತ್ತದೆ; ಕೊಯ್ಲು ಬೆಳೆದ ಬೆಳೆಯನ್ನು ಸಂಗ್ರಹಿಸುತ್ತದೆ. ಸ್ಥಳೀಯ ಕೃಷಿ ಸಲಹೆ ಮತ್ತು ಉತ್ಪನ್ನದ ಲೇಬಲ್ ಪಾಲಿಸಿ.",
        "ask_activity": "ಯಾವ ಕೃಷಿ ಕೆಲಸಕ್ಕೆ ಕಾರ್ಮಿಕರು ಬೇಕು? ಉದಾಹರಣೆಗೆ ಉಳುಮೆ, ಕಳೆ ತೆಗೆಯುವುದು ಅಥವಾ ಕೊಯ್ಲು.",
        "ask_wage": "ನೀವು ನೀಡುವ ದಿನದ ಕೂಲಿ ಎಷ್ಟು? ನ್ಯಾಯಯುತ ಹೊಂದಾಣಿಕೆಗೆ ಕೂಲಿ ಮಾಹಿತಿ ಬೇಕು.",
        "no_workers": "ಈ ಕೆಲಸಕ್ಕೆ ಲಭ್ಯವಿರುವ ಸಕ್ರಿಯ ಕಾರ್ಮಿಕರ ವಿವರಗಳು ಸಿಗಲಿಲ್ಲ. ಕೆಲಸ, ಸ್ಥಳ ಅಥವಾ ಕೂಲಿಯನ್ನು ಬದಲಿಸಿ ಪ್ರಯತ್ನಿಸಿ.",
        "worker_matches": "{location} ಹತ್ತಿರ {activity} ಕೆಲಸಕ್ಕೆ ಹೊಂದುವ {count} ನೋಂದಾಯಿತ ಕಾರ್ಮಿಕರ ವಿವರ ಸಿಕ್ಕಿವೆ. ಕೆಳಗಿನ ಕಾರ್ಡ್‌ಗಳಲ್ಲಿ ನಿಜವಾದ ವಿವರಗಳಿವೆ.",
        "worker_jobs": "ನಿಮ್ಮ ಪ್ರೊಫೈಲ್‌ಗೆ ಹೊಂದುವ {count} ಸಕ್ರಿಯ ಕೃಷಿ ಕೆಲಸಗಳು ಡೇಟಾಬೇಸ್‌ನಲ್ಲಿ ಸಿಕ್ಕಿವೆ.",
        "no_jobs": "ಈಗ ನಿಮ್ಮ ಪ್ರೊಫೈಲ್‌ಗೆ ಹೊಂದುವ ಸಕ್ರಿಯ ಕೆಲಸಗಳಿಲ್ಲ. ನಂತರ ಮತ್ತೆ ನೋಡಿ.",
        "role_farmer": "ನೋಂದಾಯಿತ ಕಾರ್ಮಿಕರನ್ನು ಹುಡುಕಲು ರೈತ ಖಾತೆಯಿಂದ ಸೈನ್ ಇನ್ ಮಾಡಿ.",
        "role_worker": "ನಿಮ್ಮ ಪ್ರೊಫೈಲ್‌ಗೆ ಹೊಂದುವ ಕೆಲಸಗಳನ್ನು ನೋಡಲು ಕಾರ್ಮಿಕ ಖಾತೆಯಿಂದ ಸೈನ್ ಇನ್ ಮಾಡಿ.",
        "assistant_unavailable": "AI ಸೇವೆ ಲಭ್ಯವಿಲ್ಲ. ಈಗ FarmConnect ಮೂಲ ಸಹಾಯವನ್ನು ತೋರಿಸುತ್ತಿದೆ.",
        "default": "ಕೃಷಿ ಕೆಲಸ, ಕೂಲಿ, ಅರ್ಜಿ, ಹೊಂದಾಣಿಕೆ, ಯಂತ್ರೋಪಕರಣ ಮತ್ತು FarmConnect ಬಳಕೆಗೆ ನಾನು ಸಹಾಯ ಮಾಡುತ್ತೇನೆ. ಚಿಕ್ಕ ಪ್ರಶ್ನೆ ಕೇಳಿ.",
    },
    "hi": {
        "registration": "पंजीकरण के लिए किसान, श्रमिक या मशीनरी प्रदाता चुनें, अपनी जानकारी भरें और निर्देशों का पालन करें।",
        "post_job": "काम पोस्ट करने के लिए किसान डैशबोर्ड में नया काम पोस्ट करें चुनें। गतिविधि, फसल, स्थान, तारीख, श्रमिक, मजदूरी और मशीनरी भरें।",
        "find_jobs": "काम खोजने के लिए काम खोजें खोलें। स्थान, तारीख, मजदूरी और आवश्यकताएँ देखकर अभी आवेदन करें चुनें।",
        "wage": "काम के कार्ड में मजदूरी और दैनिक, प्रति घंटा या निश्चित दर दिखाई देती है। स्वीकार करने से पहले किसान से पुष्टि करें।",
        "matching": "मैच स्कोर कौशल, स्थान, अनुभव, उपलब्धता, मजदूरी, उपकरण और फसल/काम के अनुभव से गणना होता है; यह यादृच्छिक नहीं है।",
        "status": "मेरे आवेदन में लंबित, स्वीकृत या अस्वीकृत स्थिति देखें। स्वीकृत आवेदन मेरी बुकिंग में दिखाई देगा।",
        "notifications": "आवेदन और बुकिंग अपडेट देखने के लिए डैशबोर्ड में सूचनाएँ खोलें।",
        "equipment": "मशीनरी प्रदाता मशीन, किराया और उपलब्धता जोड़कर बुकिंग अनुरोधों का जवाब दे सकते हैं।",
        "farming": "सटीक सलाह के लिए फसल, उसकी अवस्था, मिट्टी या पानी की स्थिति और लक्षण बताएँ। मिट्टी जाँच और स्थानीय कृषि विस्तार सलाह लें; उत्पाद के लेबल का पालन करें।",
        "activity": "जुताई मिट्टी को भुरभुरी करती है; बुवाई में बीज डाले जाते हैं; रोपाई में पौधे लगाए जाते हैं; निराई में खरपतवार हटाए जाते हैं; सिंचाई से पानी मिलता है; कटाई में पकी फसल इकट्ठी होती है। स्थानीय कृषि सलाह और उत्पाद के लेबल का पालन करें।",
        "ask_activity": "किस कृषि काम के लिए श्रमिक चाहिए, जैसे जुताई, निराई या कटाई?",
        "ask_wage": "आप कितनी दैनिक मजदूरी दे रहे हैं? मजदूरी की सही तुलना के लिए यह जानकारी चाहिए।",
        "no_workers": "इन मानदंडों से मेल खाते सक्रिय और उपलब्ध श्रमिक प्रोफ़ाइल नहीं मिले। काम, स्थान या मजदूरी बदलकर देखें।",
        "worker_matches": "{location} के पास {activity} के लिए {count} पंजीकृत श्रमिक प्रोफ़ाइल मिलीं। नीचे वास्तविक प्रोफ़ाइल और मिलान विवरण हैं।",
        "worker_jobs": "आपकी प्रोफ़ाइल से मेल खाने वाले {count} सक्रिय कृषि काम डेटाबेस में मिले।",
        "no_jobs": "अभी आपकी प्रोफ़ाइल से मेल खाने वाले सक्रिय काम उपलब्ध नहीं हैं। बाद में देखें।",
        "role_farmer": "पंजीकृत श्रमिक खोजने के लिए किसान खाते से साइन इन करें।",
        "role_worker": "अपनी प्रोफ़ाइल से मेल खाने वाले काम देखने के लिए श्रमिक खाते से साइन इन करें।",
        "assistant_unavailable": "कॉन्फ़िगर की गई AI सेवा उपलब्ध नहीं है। FarmConnect की बुनियादी सहायता दिखाई जा रही है।",
        "default": "मैं कृषि कार्य, मजदूरी, आवेदन, मैचिंग, मशीनरी और FarmConnect इस्तेमाल करने में मदद कर सकता हूँ। छोटा सवाल पूछें।",
    },
    "te": {
        "registration": "నమోదు కోసం రైతు, కార్మికుడు లేదా యంత్ర పరికరాల ప్రదాతను ఎంచుకుని వివరాలు నమోదు చేయండి.",
        "post_job": "పని ప్రకటించడానికి రైతు డ్యాష్‌బోర్డ్‌లో కొత్త పని ప్రకటించండి ఎంచుకోండి. పంట, ప్రదేశం, తేదీ, కూలీలు, వేతనం, యంత్రాల వివరాలు ఇవ్వండి.",
        "find_jobs": "పనులు కనుగొనడానికి పనులు వెతకండి తెరవండి. ప్రదేశం, తేదీ, వేతనం, అవసరాలు చూసి దరఖాస్తు చేయండి.",
        "wage": "పని కార్డులో వేతనం మరియు రోజువారీ, గంటవారీ లేదా స్థిర రేటు ఉంటుంది. అంగీకరించే ముందు రైతుతో నిర్ధారించండి.",
        "matching": "మ్యాచ్ శాతం నైపుణ్యాలు, ప్రదేశం, అనుభవం, లభ్యత, వేతనం, పరికరాలు, పంట/పని అనుభవం ఆధారంగా లెక్కించబడుతుంది.",
        "status": "నా దరఖాస్తుల్లో పెండింగ్, ఆమోదం లేదా తిరస్కరణ స్థితిని చూడండి. ఆమోదించిన దరఖాస్తు నా బుకింగ్‌లలో కనిపిస్తుంది.",
        "notifications": "దరఖాస్తులు మరియు బుకింగ్ సమాచారానికి డ్యాష్‌బోర్డ్‌లో నోటిఫికేషన్లు తెరవండి.",
        "equipment": "పరికరాల ప్రదాతలు యంత్రం, ఛార్జీ, లభ్యతను జోడించి బుకింగ్ అభ్యర్థనలకు స్పందించవచ్చు.",
        "farming": "సరైన పంట సలహా కోసం పంట, పెరుగుదల దశ, నేల లేదా నీటి పరిస్థితి, కనిపించే లక్షణాలను చెప్పండి. నేల పరీక్ష మరియు స్థానిక వ్యవసాయ సలహాలను అనుసరించండి; ఉత్పత్తి లేబుల్ సూచనలను పాటించండి.",
        "activity": "దున్నడం నేలను మెత్తగా చేస్తుంది; విత్తడం విత్తనాలను నాటుతుంది; నాటడం మొక్కలను పొలానికి మారుస్తుంది; కలుపు తీయడం పోటీ మొక్కలను తొలగిస్తుంది; నీటిపారుదల నీటిని అందిస్తుంది; కోత పండిన పంటను సేకరిస్తుంది. స్థానిక వ్యవసాయ సలహాలు, ఉత్పత్తి లేబుళ్లను పాటించండి.",
        "ask_activity": "దున్నడం, కలుపు తీయడం లేదా కోత వంటి ఏ పనికి కూలీలు కావాలి?",
        "ask_wage": "మీరు రోజుకు ఎంత వేతనం ఇస్తారు? సరైన పోలిక కోసం ఈ సమాచారం అవసరం.",
        "no_workers": "ఈ వివరాలకు సరిపోయే చురుకైన, అందుబాటులో ఉన్న కార్మికుల ప్రొఫైళ్లు కనబడలేదు. పని, ప్రదేశం లేదా వేతనాన్ని మార్చి చూడండి.",
        "worker_matches": "{location} దగ్గర {activity} కోసం {count} నమోదు చేసిన కార్మికుల ప్రొఫైళ్లు సరిపోతున్నాయి. కింద నిజమైన ప్రొఫైల్ వివరాలు ఉన్నాయి.",
        "worker_jobs": "మీ ప్రొఫైల్‌కు సరిపోయే {count} చురుకైన వ్యవసాయ పనులు డేటాబేస్‌లో ఉన్నాయి.",
        "no_jobs": "ప్రస్తుతం మీ ప్రొఫైల్‌కు సరిపోయే చురుకైన పనులు లేవు. తర్వాత మళ్లీ చూడండి.",
        "role_farmer": "నమోదైన కార్మికులను వెతకడానికి రైతు ఖాతాతో సైన్ ఇన్ చేయండి.",
        "role_worker": "మీ ప్రొఫైల్‌కు సరిపోయే పనులు చూడటానికి కార్మిక ఖాతాతో సైన్ ఇన్ చేయండి.",
        "assistant_unavailable": "కాన్ఫిగర్ చేసిన AI సేవ అందుబాటులో లేదు. FarmConnect ప్రాథమిక సహాయాన్ని చూపిస్తోంది.",
        "default": "వ్యవసాయ పని, వేతనం, దరఖాస్తులు, మ్యాచ్‌లు, పరికరాలు మరియు FarmConnect ఉపయోగంలో నేను సహాయపడతాను.",
    },
}

PROMPTS = {
    "en": "You are FarmConnect AI. Give short, practical help about agricultural work and using this app. Never invent a user's job, booking, wage, or account status. Reply in simple English.",
    "kn": "ನೀವು FarmConnect AI ಸಹಾಯಕರು. ಕೃಷಿ ಕೆಲಸ ಮತ್ತು ಈ ಆಪ್ ಬಳಕೆಗೆ ಚಿಕ್ಕ, ಸರಳ ಕನ್ನಡದಲ್ಲಿ ಸಹಾಯ ಮಾಡಿ. ಬಳಕೆದಾರರ ಕೆಲಸ ಅಥವಾ ಖಾತೆಯ ಮಾಹಿತಿಯನ್ನು ಊಹಿಸಬೇಡಿ.",
    "hi": "आप FarmConnect AI सहायक हैं। कृषि कार्य और ऐप के उपयोग में सरल, छोटे हिंदी उत्तर दें। उपयोगकर्ता की नौकरी या खाते की स्थिति का अनुमान न लगाएँ।",
    "te": "మీరు FarmConnect AI సహాయకులు. వ్యవసాయ పని మరియు యాప్ వాడకంపై సరళమైన చిన్న సమాధానాలు ఇవ్వండి. ఖాతా వివరాలను ఊహించవద్దు.",
}


ACTIVITY_TERMS = {
    "Ploughing": ("plough", "plow", "ಉಳುಮೆ", "ಜೋತೆ", "जुताई", "हल चलाना", "దున్నడం"),
    "Sowing": ("sowing", "sow", "seeding", "ಬಿತ್ತನೆ", "ಬಿತ್ತುವುದು", "बुवाई", "విత్తడం"),
    "Transplanting": ("transplant", "planting seedlings", "ನಾಟಿ", "ನೆಡುವುದು", "रोपाई", "నాటడం"),
    "Weeding": ("weeding", "weed", "ಕಳೆ", "ಕಳೆ ತೆಗೆಯ", "निराई", "ಕಳೆ ಕೀಳ", "కలుపు"),
    "Spraying": ("spraying", "spray", "ಸಿಂಪಡ", "छिड़काव", "పిచికారీ"),
    "Irrigation": ("irrigation", "watering", "ನೀರಾವರಿ", "ನೀರು ಹಾಯಿಸ", "सिंचाई", "నీటిపారుదల"),
    "Harvesting": ("harvesting", "harvest", "cutting crop", "ಕೊಯ್ಲು", "ಕಟಾವು", "कटाई", "కోత"),
    "Post-harvest processing": ("post-harvest", "threshing", "packing", "ಸಂಸ್ಕರಣೆ", "ಕೊಯ್ಲಿನ ನಂತರ", "प्रसंस्करण", "నూర్పిడి"),
}


def _detect_language(message: str, requested_language: str) -> str:
    if re.search(r"[\u0c80-\u0cff]", message):
        return "kn"
    if re.search(r"[\u0900-\u097f]", message):
        return "hi"
    if re.search(r"[\u0c00-\u0c7f]", message):
        return "te"
    words = set(re.findall(r"[a-z]+", message.casefold()))
    english_words = {"the", "a", "an", "how", "find", "farm", "work", "wage", "job", "jobs", "workers", "please", "help"}
    if words & english_words:
        return "en"
    return requested_language


def _intent(message: str, role: Optional[str]) -> Tuple[str, Optional[str]]:
    text = message.casefold()
    if any(word in text for word in ("find workers", "need workers", "search workers", "workers for", "workers needed", "labour", "labor", "श्रमिक", "ಕಾರ್ಮಿಕ", "ಕೂಲಿಗ", "मजदूर", "कामगार")):
        return "find_workers", None
    if any(word in text for word in ("find job", "find agricultural jobs", "find jobs", "find work", "search job", "available jobs", "काम खोज", "काम चाहिए", "ಕೆಲಸ ಹುಡು", "ಕೆಲಸ ಬೇಕು", "పని వెత", "పని కావాలి")):
        return "find_jobs", "find_jobs" if role == "worker" else None
    if any(word in text for word in ("register", "sign up", "registration", "ನೋಂದಣಿ", "पंजीकरण", "నమోదు")):
        return "registration", None
    if any(word in text for word in ("post job", "create job", "new job", "ಕೆಲಸ ಪ್ರಕಟ", "काम पोस्ट", "పని ప్రకట")):
        return "post_job", "post_job" if role == "farmer" else None
    if any(word in text for word in ("wage", "salary", "pay", "ಕೂಲಿ", "ವೇತನ", "मजदूरी", "वेतन", "వేతనం")):
        return "wage", None
    if any(word in text for word in ("match", "matching", "score", "ಹೊಂದಾಣಿಕೆ", "मिलान", "మ్యాచ్")):
        return "matching", None
    if any(word in text for word in ("status", "application", "ಅರ್ಜಿ", "ಸ್ಥಿತಿ", "आवेदन", "स्थिति", "దరఖాస్తు")):
        return "status", None
    if any(word in text for word in ("notification", "ನೋಟಿಫಿಕೇಶನ್", "ಸೂಚನೆ", "सूचना", "నోటిఫికేషన్")):
        return "notifications", None
    if any(word in text for word in ("equipment", "machinery", "machine", "ಯಂತ್ರ", "मशीन", "యంత్ర")):
        return "equipment", None
    if any(word in text for word in ("farm", "crop", "soil", "irrigat", "pest", "fertiliz", "ಬೆಳೆ", "ಮಣ್ಣು", "ನೀರು", "ಕೀಟ", "फसल", "मिट्टी", "सिंचाई", "कीट", "పంట", "నేల", "నీరు", "తెగులు")):
        return "farming", None
    if _extract_activity(message):
        return "activity", None
    return "default", None


def _fallback_reply(
    message: str,
    language: str,
    role: Optional[str],
    notice: Optional[str] = None,
) -> AssistantChatResponse:
    intent, action = _intent(message, role)
    if intent == "find_workers":
        intent = "role_farmer" if role != "farmer" else "ask_activity"
    elif intent == "find_jobs" and role not in (None, "worker"):
        intent = "role_worker"
    return AssistantChatResponse(
        reply=FALLBACK_GUIDANCE[language][intent],
        provider="fallback",
        language=language,
        notice=notice,
        suggested_action=action,
    )


def _extract_activity(message: str) -> Optional[str]:
    text = message.casefold()
    for activity, terms in ACTIVITY_TERMS.items():
        if any(term.casefold() in text for term in terms):
            return activity
    return None


def _extract_wage(message: str) -> Optional[float]:
    match = re.search(
        r"(?:₹|rs\.?\s*|rupees?\s*)([\d,]+)"
        r"|([\d,]+)\s*(?:rs\.?|rupees?|per day|daily)"
        r"|(?:at|budget|offering|paying)\s*₹?\s*([\d,]+)",
        message,
        re.IGNORECASE,
    )
    if not match:
        return None
    amount = next(group for group in match.groups() if group).replace(",", "")
    try:
        return float(amount)
    except ValueError:
        return None


def _extract_work_date(message: str) -> str:
    iso_date = re.search(r"\b(20\d{2}-\d{2}-\d{2})\b", message)
    if iso_date:
        try:
            return date.fromisoformat(iso_date.group(1)).isoformat()
        except ValueError:
            pass
    today = date.today()
    if any(word in message.casefold() for word in ("tomorrow", "ನಾಳೆ", "कल", "రేపు")):
        return (today + timedelta(days=1)).isoformat()
    return today.isoformat()


def _extract_experience(message: str) -> float:
    match = re.search(r"(\d+(?:\.\d+)?)\s*(?:years?|yrs?|ವರ್ಷ|ಸಾಲ|साल|वर्ष|సంవత్సర)", message, re.IGNORECASE)
    return float(match.group(1)) if match else 0.0


def _extract_location(message: str, user: User, db: Session) -> str:
    known_locations = {
        row[0].strip()
        for row in db.query(User.village).filter(User.village.isnot(None)).distinct().all()
        if row[0] and row[0].strip()
    }
    known_locations.update(
        row[0].strip()
        for row in db.query(User.district).filter(User.district.isnot(None)).distinct().all()
        if row[0] and row[0].strip()
    )
    known_locations.update(value for value in (user.village, user.district) if value)
    normalized_message = message.casefold()
    for location in sorted(known_locations, key=len, reverse=True):
        if location.casefold() in normalized_message:
            return location
    return ", ".join(value for value in (user.village, user.district) if value)


def _search_workers(
    message: str,
    language: str,
    user: User,
    db: Session,
) -> AssistantChatResponse:
    activity = _extract_activity(message)
    if not activity:
        return AssistantChatResponse(
            reply=FALLBACK_GUIDANCE[language]["ask_activity"],
            provider="fallback",
            language=language,
        )
    wage = _extract_wage(message)
    if wage is None:
        return AssistantChatResponse(
            reply=FALLBACK_GUIDANCE[language]["ask_wage"],
            provider="fallback",
            language=language,
        )

    location = _extract_location(message, user, db)
    equipment_terms = db.query(Equipment).all()
    requested_equipment = [
        item.name for item in equipment_terms
        if item.name and item.name.casefold() in message.casefold()
    ]
    crop_names = db.query(Crop.name).all()
    crop_type = next(
        (name for (name,) in crop_names if name and name.casefold() in message.casefold()),
        "Other Crops",
    )
    search_job = JobPosting(
        id=-1,
        farmer_id=user.id,
        title=f"{activity} worker search",
        crop_type=crop_type,
        activity=activity,
        description="Assistant search criteria; not a posted job.",
        required_skills=[activity],
        required_experience_years=_extract_experience(message),
        workers_required=1,
        workers_hired=0,
        work_location=location,
        work_date=_extract_work_date(message),
        start_time="08:00",
        duration="1 day",
        wage_per_worker=wage,
        wage_type="Daily",
        required_equipment=requested_equipment,
        status="Active",
    )
    matches = matching_engine.rank_workers_for_job(search_job, db, limit=10)
    matches = [
        match for match in matches
        if match.availability_status == "Available"
        and match.score_breakdown.skills > 0
    ]
    reply = (
        FALLBACK_GUIDANCE[language]["worker_matches"].format(
            count=len(matches), activity=activity, location=location
        )
        if matches
        else FALLBACK_GUIDANCE[language]["no_workers"]
    )
    return AssistantChatResponse(
        reply=reply,
        provider="database",
        language=language,
        suggested_action="post_job",
        worker_matches=matches,
    )


def _search_jobs(language: str, user: User, db: Session) -> AssistantChatResponse:
    matches = matching_engine.rank_jobs_for_worker(user, db, limit=10)
    reply = (
        FALLBACK_GUIDANCE[language]["worker_jobs"].format(count=len(matches))
        if matches
        else FALLBACK_GUIDANCE[language]["no_jobs"]
    )
    return AssistantChatResponse(
        reply=reply,
        provider="database",
        language=language,
        suggested_action="find_jobs",
        job_matches=matches,
    )


async def respond(
    payload: AssistantChatRequest,
    user: Optional[User],
    db: Session,
) -> AssistantChatResponse:
    latest_message = payload.messages[-1].content
    language = _detect_language(latest_message, payload.language)
    user_messages = "\n".join(
        message.content for message in payload.messages if message.role == "user"
    )
    intent, action = _intent(latest_message, user.role if user else None)
    if (
        intent == "default"
        and user
        and user.role == "farmer"
        and len(payload.messages) > 1
        and payload.messages[-2].role == "assistant"
        and payload.messages[-2].content in {
            guidance[key]
            for guidance in FALLBACK_GUIDANCE.values()
            for key in ("ask_activity", "ask_wage")
        }
    ):
        intent = "find_workers"

    if intent == "find_workers":
        if not user or user.role != "farmer":
            return _fallback_reply(user_messages, language, user.role if user else None)
        return _search_workers(user_messages, language, user, db)
    if intent == "find_jobs":
        if not user or user.role != "worker":
            return _fallback_reply(user_messages, language, user.role if user else None)
        return _search_jobs(language, user, db)

    if not (config.AI_API_URL and config.AI_API_KEY and config.AI_MODEL and user):
        return _fallback_reply(user_messages, language, user.role if user else None)

    request_messages = [{"role": "system", "content": PROMPTS[language]}]
    request_messages.extend(
        {"role": item.role, "content": item.content}
        for item in payload.messages[-12:]
    )
    try:
        async with httpx.AsyncClient(timeout=20.0) as client:
            response = await client.post(
                config.AI_API_URL,
                headers={"Authorization": f"Bearer {config.AI_API_KEY}"},
                json={"model": config.AI_MODEL, "messages": request_messages, "temperature": 0.3},
            )
            response.raise_for_status()
            answer = response.json()["choices"][0]["message"]["content"].strip()
            if not answer:
                raise ValueError("The configured assistant service returned an empty response.")
    except httpx.TimeoutException:
        return _fallback_reply(user_messages, language, user.role, FALLBACK_GUIDANCE[language]["assistant_unavailable"])
    except (httpx.HTTPStatusError, httpx.RequestError):
        return _fallback_reply(user_messages, language, user.role, FALLBACK_GUIDANCE[language]["assistant_unavailable"])
    except (KeyError, IndexError, TypeError, ValueError, AttributeError):
        return _fallback_reply(user_messages, language, user.role, FALLBACK_GUIDANCE[language]["assistant_unavailable"])

    return AssistantChatResponse(
        reply=answer[:4000],
        provider="configured_ai",
        language=language,
        suggested_action=action,
    )
