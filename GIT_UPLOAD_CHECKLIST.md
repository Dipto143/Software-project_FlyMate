# FlyMate — Git Upload Checklist (System Code)

Repository: `https://github.com/Dipto143/Software-project_FlyMate`

> Teacher asked for the **system code**. Upload the full code structure below (same folder paths).

> **Fastest method:** `git push` from the local repo uploads everything at once. If uploading manually through the GitHub website, drag-and-drop these folders/files or use this checklist.


## 1) MUST upload — System code (74 files)

### Root / database

- [ ] `database/schema.sql`
- [ ] `start.sh`

### `backend/` — Express REST API + tests (31 files)

- [ ] `backend/.env.example`
- [ ] `backend/package-lock.json`
- [ ] `backend/package.json`
- [ ] `backend/src/app.js`
- [ ] `backend/src/config.js`
- [ ] `backend/src/db.js`
- [ ] `backend/src/middleware/auth.js`
- [ ] `backend/src/middleware/error.js`
- [ ] `backend/src/middleware/validate.js`
- [ ] `backend/src/routes/admin.js`
- [ ] `backend/src/routes/assistant.js`
- [ ] `backend/src/routes/auth.js`
- [ ] `backend/src/routes/bookings.js`
- [ ] `backend/src/routes/catalogue.js`
- [ ] `backend/src/routes/flights.js`
- [ ] `backend/src/routes/policies.js`
- [ ] `backend/src/routes/profile.js`
- [ ] `backend/src/routes/savedFlights.js`
- [ ] `backend/src/routes/trips.js`
- [ ] `backend/src/seed.js`
- [ ] `backend/src/server.js`
- [ ] `backend/src/services/bookingPolicy.js`
- [ ] `backend/src/services/budget.js`
- [ ] `backend/src/services/flights.js`
- [ ] `backend/src/services/travelGuide.js`
- [ ] `backend/src/services/travelPlanner.js`
- [ ] `backend/src/swagger.js`
- [ ] `backend/src/utils/errors.js`
- [ ] `backend/src/utils/validation.js`
- [ ] `backend/tests/api.test.js`
- [ ] `backend/tests/unit.test.js`

### `frontend/` — React + Vite + MUI UI (41 files)

- [ ] `frontend/index.html`
- [ ] `frontend/package-lock.json`
- [ ] `frontend/package.json`
- [ ] `frontend/public/travel-hero.svg`
- [ ] `frontend/src/App.jsx`
- [ ] `frontend/src/api/client.js`
- [ ] `frontend/src/components/AIAssistantPanel.jsx`
- [ ] `frontend/src/components/Layout.jsx`
- [ ] `frontend/src/components/ProtectedRoute.jsx`
- [ ] `frontend/src/components/SearchableSelect.jsx`
- [ ] `frontend/src/components/ThemeModeSwitch.jsx`
- [ ] `frontend/src/components/TravelBackground.jsx`
- [ ] `frontend/src/components/TravelGuidePanel.jsx`
- [ ] `frontend/src/components/UI.jsx`
- [ ] `frontend/src/components/WelcomePopup.jsx`
- [ ] `frontend/src/contexts/AuthContext.jsx`
- [ ] `frontend/src/contexts/ThemeModeContext.jsx`
- [ ] `frontend/src/dark.css`
- [ ] `frontend/src/index.css`
- [ ] `frontend/src/main.jsx`
- [ ] `frontend/src/pages/AdminCataloguePage.jsx`
- [ ] `frontend/src/pages/AdminDashboardPage.jsx`
- [ ] `frontend/src/pages/AdminFlightsPage.jsx`
- [ ] `frontend/src/pages/AdminUsersPage.jsx`
- [ ] `frontend/src/pages/AssistantPage.jsx`
- [ ] `frontend/src/pages/BookingPage.jsx`
- [ ] `frontend/src/pages/ChangeFlightPage.jsx`
- [ ] `frontend/src/pages/ComparePage.jsx`
- [ ] `frontend/src/pages/ExpensesPage.jsx`
- [ ] `frontend/src/pages/FlightSearchPage.jsx`
- [ ] `frontend/src/pages/LandingPage.jsx`
- [ ] `frontend/src/pages/MyBookingsPage.jsx`
- [ ] `frontend/src/pages/PoliciesPage.jsx`
- [ ] `frontend/src/pages/ProfilePage.jsx`
- [ ] `frontend/src/pages/SavedFlightsPage.jsx`
- [ ] `frontend/src/pages/TravelerHomePage.jsx`
- [ ] `frontend/src/pages/TripsPage.jsx`
- [ ] `frontend/src/theme.js`
- [ ] `frontend/src/utils/avatar.js`
- [ ] `frontend/src/utils/format.js`
- [ ] `frontend/vite.config.js`

## 2) Recommended root files (not code, but GitHub project needs them)

- [ ] `README.md`
- [ ] `.gitignore`

## 3) Optional — design / docs / reports (upload if teacher wants full package)

- [ ] `diagrams/`
- [ ] `wireframes/`
- [ ] `docs/`
- [ ] `FlyMate_D1_SRS.pdf`
- [ ] `FlyMate_D2_Design_Report.pdf`
- [ ] `FlyMate_D3_Test_Report.pdf`
- [ ] `FlyMate_Final_Report.pdf`
- [ ] `FlyMate_D4_Presentation_Slides.pptx`
- [ ] `FlyMate_D4_Presentation_Slides.pdf`
- [ ] `FlyMate_D4_Live_Demo_30s.mp4`

## 4) NEVER upload

- `node_modules/` (both `backend/` and `frontend/`)
- `backend/.env`, `frontend/.env` (secrets)
- `database/*.db`, `database/*.db-wal`, `database/*.db-shm`, `*.sqlite`
- `frontend/dist/`, `docs/d4_build/out/`, `*.log`, `.DS_Store`, `~$*` temp files


## 5) Quick check before upload

- [ ] `backend/package.json`, `backend/package-lock.json`, `backend/.env.example` included
- [ ] `frontend/package.json`, `frontend/package-lock.json`, `frontend/index.html`, `frontend/vite.config.js` included
- [ ] `database/schema.sql` included (DB file not needed — `npm run seed` creates it)
- [ ] No `node_modules/` or `.env` included
