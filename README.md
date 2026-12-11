# FarmConnect AI - Agricultural Workforce Management Platform

An AI-assisted agricultural workforce and equipment matching platform connecting farmers with skilled farm laborers, harvesting squads, machinery operators, and drone equipment providers.

---

## 🌾 Technology Stack

### Frontend
- **Framework**: React.js (v18.3) with Vite (v6.4)
- **Styling**: Tailwind CSS (v3.4) with custom agricultural theme
- **Icons**: Lucide React
- **Routing**: React Router (v6.28)
- **State & Auth**: React Context API (`AuthContext`) with automatic Bearer token handling

### Backend
- **Framework**: Python FastAPI
- **Database ORM**: SQLAlchemy 2.0 with declarative models
- **Database Engine**: PostgreSQL support (`psycopg2-binary`) with seamless local SQLite fallback
- **Authentication**: JWT (`pyjwt`) with configurable expiry & remember-me extension
- **Security**: Cryptographic password hashing (`bcrypt` with salt rounds = 12)
- **Validation**: Pydantic v2 schemas and custom validators

---

## 🎨 Design System & Palette

- **Forest Green**: `#1B5E20` (`bg-forest-700`, `text-forest-900`)
- **Fresh Green**: `#4CAF50` (`bg-fresh-500`, `text-fresh-600`)
- **Cream Background**: `#F8FAF5` (`bg-cream-100`)
- **White**: `#FFFFFF` with glassmorphic cards and subtle drop shadows

---

## 📂 Project Structure

```
farmconnect-ai/
├── backend/
│   ├── app/
│   │   ├── config.py              # Environment configuration (DB, JWT, Secrets)
│   │   ├── database.py            # SQLAlchemy engine, session maker, DB fallback
│   │   ├── models.py              # Complete database models (Users, FarmerProfiles, WorkerProfiles, Skills, etc.)
│   │   ├── schemas.py             # Auth & user Pydantic schemas with validation
│   │   ├── schemas_profile.py     # Profile & catalog Pydantic schemas
│   │   ├── security.py            # Bcrypt hashing, JWT generation, and role dependencies
│   │   ├── seed_data.py           # Authentic Karnataka crops, skills, tasks, and equipment
│   │   ├── routes/
│   │   │   ├── auth.py            # Registration, Login, language preferences, and account security
│   │   │   ├── dashboard.py       # Role-protected Farmer, Worker, and Admin dashboard data
│   │   │   ├── profiles.py        # Farmer & Worker profile viewing, editing, and worker search
│   │   │   └── reference.py       # Karnataka crops, skills, tasks, equipment, and districts
│   │   └── main.py                # FastAPI entry point, CORS, startup migrations & seeding
│   ├── create_admin.py            # Controlled CLI tool for secure administrator account creation
│   ├── test_routes_direct.py      # End-to-end integration and database persistence regression test suite
│   ├── test_database_profiles.py  # Model relationships and separate equipment storage test
│   └── requirements.txt           # Python dependencies
├── src/
│   ├── components/
│   │   ├── auth/
│   │   │   ├── AuthModal.jsx      # Modal for quick login & register demo triggers
│   │   │   └── ProtectedRoute.jsx # Role-based route guard
│   │   ├── common/
│   │   │   ├── Navbar.jsx         # Sticky navigation with authentication awareness
│   │   │   ├── Footer.jsx         # Footer with contact details and platform navigation
│   │   │   ├── Button.jsx         # Button variants
│   │   │   ├── Badge.jsx          # Category and status badges
│   │   │   └── SectionHeader.jsx  # Consistent section typography
│   │   └── landing/               # Phase 1 complete landing page sections
│   ├── context/
│   │   └── AuthContext.jsx        # Global authentication state, JWT storage, and session handler
│   ├── pages/
│   │   ├── LandingPage.jsx        # Landing page
│   │   ├── auth/
│   │   │   ├── LoginPage.jsx      # Login page (Email/Mobile, Password, Remember Me, Demo Autofill)
│   │   │   ├── RegisterPage.jsx   # Farmer, Worker, and Equipment Provider registration
│   │   │   └── ForgotPasswordPage.jsx # Password recovery flow
│   │   ├── dashboard/
│   │   │   ├── FarmerDashboard.jsx# Farmer dashboard (Postings, Workers, Escrow, AI Recommendations)
│   │   │   ├── WorkerDashboard.jsx# Worker dashboard (Shifts, Geofence check-in, Earnings, Jobs)
│   │   │   ├── AdminDashboard.jsx # System metrics, DB engine status, and user registry
│   │   │   └── EquipmentProviderDashboard.jsx # Machinery listings and booking requests
│   │   ├── equipment/
│   │   │   └── EquipmentMarketplacePage.jsx # Farmer equipment search and booking requests
│   │   └── profile/
│   │       ├── FarmerProfilePage.jsx # View and edit farm location, land acreage, and soil details
│   │       └── WorkerProfilePage.jsx # View and edit skills, machinery operating ability, and equipment ownership
│   ├── services/
│   │   └── api.js                 # Centralized API service client
│   ├── App.jsx                    # Application routing
│   └── index.css                  # Tailwind styles and custom utilities
├── tailwind.config.js             # Theme tokens
├── vite.config.js                 # Vite development server
└── README.md
```

---

## 🗄️ Database Tables & Structure

| Table | Purpose & Details |
|---|---|
| `users` | Core identity, hashed password, preferred language, location, and role (`farmer`, `worker`, `equipment_provider`, `admin`). |
| `farmer_profiles` | Farm owner profile: farm location (survey number/landmark), farm details (acreage, soil type, irrigation source, primary crops, storage), bio. |
| `worker_profiles` | Worker experience, expected wage, agricultural work categories, preferred travel radius, qualifications, and crew details. |
| `skills` | Standard agricultural skills (e.g., Manual Paddy Transplanting / ಭತ್ತದ ನಾಟಿ, Tractor Plowing, Drone Piloting). |
| `agricultural_tasks` | Seasonal field activities (e.g., Land Preparation, Kharif Sowing, Harvesting, Threshing). |
| `crops` | Authentic Indian / Karnataka crops (e.g., Sona Masoori Paddy, Byadgi Chilli, Sugarcane Co 86032, Ragi, Arecanut, Coffee). |
| `equipment` | Catalog of machinery (e.g., Mahindra 575 DI Tractor, Kubota Combine Harvester, Kisan Drone Sprayer). |
| `worker_equipment_operations` | **Stored Separately**: Worker's ability, proficiency level, license number, and years of experience to **OPERATE** machinery. |
| `worker_equipment_ownership` | **Stored Separately**: Worker's **OWNERSHIP OR ACCESS** to machinery (Sole Owner, Family Owned, Cooperative Access, Rental Access, make/model, hire availability). |
| `worker_availability` | Weekly schedule, available days (Mon-Sat), shift preference, and real-time availability status. |
| `worker_experience` | Work history entries with farm name, crop, task performed, location, duration, and supervisor contact. |
| `password_reset_tokens` | Secure temporary tokens for forgot password recovery. |
| `equipment_provider_profiles` | Machinery-provider business name and service profile. |
| `equipment_listings` | Provider-owned machinery, charges, availability, and listing state. |
| `equipment_booking_requests` | Farmer requests and provider acceptance/rejection status for machinery. |

## Languages, Voice Assistance, and Equipment Marketplace

- Registration and the language selector support Kannada, English, Hindi, and Telugu; the selection is stored on the user's profile.
- Browser speech recognition and speech playback depend on browser support, microphone permission, and a secure context (HTTPS or localhost).
- The floating assistant detects Kannada, English, Hindi, and Telugu text, reads replies in the detected language, and labels each reply as database-backed, basic fallback, or configured AI.
- `POST /api/assistant/chat` uses the existing matching engine for authenticated farmer worker searches and worker job searches. Search criteria are temporary and do not create or modify job records; returned profiles and jobs come from the active database.
- If the configured OpenAI-compatible service is unavailable, the assistant returns localized guidance and a visible fallback notice. Configure `AI_API_URL`, `AI_API_KEY`, and `AI_MODEL` only in the backend environment; never set the key in Vite/Vercel variables.
- Workers register their agricultural activities, expected daily wage, and weekly availability. These saved activity categories are part of the existing deterministic worker matching score.
- Equipment providers can register machinery listings and respond to farmer requests; booking changes create in-app notifications.
- SMS/OTP verification is not enabled because no SMS provider is configured. Phone numbers are collected but are not OTP-verified.
- Matching currently compares village/district location similarity; it does not calculate geographic distance because profiles do not collect coordinates.

---

## 🚀 How to Run the Project

### 1. Start the Backend API (FastAPI)
```powershell
# Open a terminal in the project directory
python -m uvicorn app.main:app --app-dir backend --reload --port 8000
```
- API Documentation (Swagger UI): `http://localhost:8000/docs`
- Health check: `http://localhost:8000/api/health`

### 2. Start the Frontend (Vite + React)
```powershell
# In a second terminal window
npm run dev
```
- Open browser: `http://localhost:5173`

### 3. Run Automated Tests
```powershell
# Install the test runner if needed
python -m pip install pytest

# Point tests at a disposable SQLite database, never the local development database
$testDb = Join-Path $env:TEMP 'farmconnect-tests.sqlite'
$env:SQLITE_URL = 'sqlite:///' + ($testDb -replace '\\', '/')
try {
  python -m pytest backend
} finally {
  Remove-Item -LiteralPath $testDb -Force -ErrorAction SilentlyContinue
  Remove-Item Env:SQLITE_URL -ErrorAction SilentlyContinue
}
```

### 4. Create an Administrator Account
```powershell
python backend/create_admin.py --name "FarmConnect Administrator" --email "admin@example.com"
```
The administrator password is entered through a secure terminal prompt. Do not pass production passwords as command-line arguments.

---

## Deploying the Existing Application

The deployment configuration is already in this repository: `vercel.json` for Vercel and `render.yaml` for the Render API and managed PostgreSQL database. SQLite remains a local-development fallback; production startup requires PostgreSQL.

### Before connecting hosting

1. Push this existing project to a GitHub repository. Include the root frontend files, `backend/`, `render.yaml`, and `vercel.json`.
2. Keep `.env`, `.env.*` (except the checked-in examples), database files, and credentials out of Git. `.gitignore` already excludes these files. Never commit production `DATABASE_URL`, `SECRET_KEY`, `ADMIN_SETUP_SECRET`, or an AI API key.
3. This workspace has no configured Git remote or hosting credentials. Create/import the GitHub repository and authorize Vercel and Render using your own accounts.

### Deploy in this order

1. **Create the Vercel project.** Import the GitHub repository with the repository root as the Vercel project root. The included configuration uses `npm run build`, outputs `dist`, and supports client-side routes. Deploy once to obtain the real Vercel domain; API requests will not work until the API URL is configured.
2. **Create the Render Blueprint.** In Render, create a Blueprint from the same repository using `render.yaml`. It defines a FastAPI service rooted at `backend/`, installs `backend/requirements.txt`, runs Uvicorn on Render's `$PORT`, and provisions managed PostgreSQL. Review current database pricing and availability before creating it.
3. **Set Render's CORS variable.** `render.yaml` allows the current frontend origin, `https://farm-connect-ai-nu.vercel.app`. When using a custom frontend domain or Vercel preview domain, update `CORS_ORIGINS` to that exact HTTPS origin (without a trailing slash) in Render and redeploy the backend.
4. **Keep backend credentials on Render.** The Blueprint generates `SECRET_KEY` and `ADMIN_SETUP_SECRET`. Keep these and the PostgreSQL connection string only in Render's environment settings. Optional `AI_API_URL`, `AI_API_KEY`, and `AI_MODEL` belong there too; the assistant has basic fallback guidance without them.
5. **Wait for the Render deploy.** Open `https://<your-real-render-service-domain>/api/health`. Continue only when it reports `"status": "healthy"` and `"database_engine": "PostgreSQL"`.
6. **Connect Vercel to Render.** In Vercel Project Settings → Environment Variables, set `VITE_API_URL` to `https://farmconnect-ai-9zpe.onrender.com` for Production and Preview as appropriate. Use only the backend origin, without `/api` or a trailing slash. This API URL is public configuration, not a secret. Redeploy the frontend after setting it. Production API requests require this value and reject localhost or the Vercel frontend origin, so requests cannot silently fall back to the static site and return 405.
7. **Verify CORS and API connectivity.** Confirm the browser site's origin exactly matches an entry in Render's `CORS_ORIGINS`. If using a custom domain, add its origin and redeploy/restart the Render service.

### Verify before sharing the public link

- Visit the deployed website over HTTPS, then check `https://<your-real-render-service-domain>/api/health`.
- From the site, register and log in with a test farmer and separate test worker. Post a job as the farmer, find and apply as the worker, then check the application from the farmer account.
- Send a message to the assistant. Without AI provider credentials it should return built-in guidance; database-backed searches require a signed-in farmer or worker.
- Test from a phone using mobile data, not only from the computer's local network. Browser voice input depends on browser support and microphone permission.
- Do not describe the app as online until both services are deployed and these checks pass.

### Existing local records

Creating the Render database does not copy data from the laptop's SQLite database. Local records remain in that database and are not deleted by these deployment settings. If existing users or jobs must also be online, take a verified backup and perform a separately planned SQLite-to-PostgreSQL migration before production use; do not point production at the local SQLite file or overwrite an existing production database.

Vercel and Render assign public URLs during deployment. They cannot be supplied in advance, and no deployment has been run from this workspace.
