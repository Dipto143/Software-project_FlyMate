# FlyMate — Smart Flight & Travel Planning Assistant

**Course:** Software Project Development Training (Full-Stack)
**Topic:** T-15 — Flight & Travel Planning Assistant
**Group:** 17
**Repository:** https://github.com/Dipto143/Software-project_FlyMate

## Team members

| No. | Student name | Student ID | Proposed primary responsibility |
| --- | --- | --- | --- |
| 1 | Abrar Abdullah | 202353080124 | Requirements, documentation and design review |
| 2 | Mahamud Nadem | 202353080023 | Backend REST API and database implementation |
| 3 | Sagor Anup Chandra | 202353080061 | Frontend UI/UX and API integration |
| 4 | Mondol Dipto | 202353080143 | Testing, repository management and deployment |

## Project overview

FlyMate is a full-stack web application that helps travelers search and compare flight records, save useful flights, plan trips and itineraries, record expenses and track trip budgets. Administrators manage the flight catalogue (flights, airlines, airports), user account status and aggregate statistics. Flight records and fares are sample demonstration data; real ticket purchase and live airline inventory are out of scope.

## Technology stack

- **Frontend:** React 18, Vite, Material UI (MUI 6), React Router, Axios
- **Backend:** Node.js 20, Express.js 4, JWT (`jsonwebtoken`), bcryptjs, Zod validation, Swagger UI
- **Database:** SQLite 3 (`better-sqlite3`) with `PRAGMA foreign_keys = ON`, 11 tables in 3NF (8 baseline + bookings/payments + policies), CHECK constraints and date-range triggers
- **Testing:** Vitest + Supertest (8 unit tests, 22 API test suites / 30 tests, 275 assertions; 26 functional test cases)

## Implemented features (Phase 3 — working app)

- **Authentication & RBAC:** Traveler registration, login with JWT, logout, password hashing with bcrypt, blocked-account protection, role and ownership checks.
- **Flight discovery:** **One way / Round trip** toggle (round trip adds return date validation and separate Outbound/Return result tabs); search by origin, destination and date; searchable airport dropdowns + one-click origin/destination swap; 7-day price calendar; filter by airline, cabin class and price; sort; pagination; smart fallback; 2–4 flight side-by-side comparison; save/remove saved flights.
- **Trip planning:** Trip CRUD with date validation; itinerary activity CRUD within trip dates; expense CRUD with non-negative amounts; automatic budget summary (`remaining = planned − expenses`).
- **Profile:** View and update own name/email; role and status changes rejected.
- **Demo booking & mock payment (optional extension):** clearly-labelled demo booking (passenger, 1–4 seats, total = fare × seats), mock checkout (card/bKash/PayPal/bank-transfer), simulated failure/retry, cancel, **cabin-based refund policy** (`RFD-…`), **flight change** (up to 2 changes, same route/currency, $0–$50 fee). No real charge, card data or ticket. Passenger details include **passport number, passport expiry (valid on/after departure) and nationality**, stored with the demo booking and shown in receipts/My Bookings. See `docs/DEMO_BOOKING_PAYMENT.md`.
- **Modern OTA-inspired features (demo data only — no live third-party API):** **Popular flight deals** strip on landing page, **7-day price calendar** on flight search, **Policy Center** (`/policies`, 5 seeded policies), refund & flight-change policies, and a **colourful blue/teal/green/purple/orange multi-accent theme matching the training requirement deck**. See `docs/OTA_INSPIRED_FEATURES.md`.
- **Profile photo upload (My Profile):** click the avatar / **Upload photo** button to pick a JPG/PNG/WebP/GIF (up to 3 MB); image is centre-cropped to a 256×256 square, previewed instantly, stored per account in `localStorage` (`flymate_avatar_<userId>`), shown in the profile card and in the top-bar avatar, with Change/Remove options and validation errors.
- **AI Travel Assistant (`/home` top section + `/ai-assistant` nav → `/assistant`):** enter origin, optional destination (or let AI pick an affordable destination), start date, trip length (days), budget (USD), travellers and interests — the built-in planner combines real FlyMate flight data with curated stays, areas and cost estimates to generate a flight recommendation (with alternatives to re-plan), budget breakdown (flights/stay/food/local transport/activities, within or over budget), hotel pick, day-by-day itinerary and tips. One click saves the whole plan as a trip with itinerary activities in **My Trips**.
- **Stay & Explore auto-suggestions:** destination guides auto-load for the searched route destination (Flight Search), destination summary (Booking/confirmation), selected trip destination (Trips), and inside AI plans. Each guide shows auto-suggested hotels (tier, area, rating, nightly rate, perks), interesting nearby areas/attractions (type, area, entry cost, duration, best time, why) and local food ideas, with **+ Add to itinerary** actions on the Trips page.
- **Transit/layover support:** flights can carry an optional transit airport + layover duration (`transit_airport_id`, `layover_minutes` on `flights`; included in `mapFlight` as `transit`). Seeded connecting flights (e.g. MU564 via PVG, CA102 via CTU, MU215 via PVG, MU2030 via KMG, CZ8318 via CAN, MU2824 via PVG) show a “1 stop · via …” chip and **Layover guide** button in search results. When selected, the same hotel/interesting-area suggestions are generated for the transit city (airport transit hotels with day-use starting prices, short nearby areas and layover time/visa advice) alongside destination suggestions. Public API: `GET /api/travel-guide?destination=&transit=&layover=`; AI planner: `POST /api/assistant/plan`.
- **Traveler Home page (`/home`):** Colourful homepage hero — **"Book Your Travel Assistant"** with airplane + travellers-with-luggage illustration, quick feature cards (search, saved, bookings, trips, expenses, policies) and popular flight deals. Traveler login lands here and **Home** is the first sidebar item.
- **Administration:** Admin dashboard with the colourful **"Book Your Travel Assistant"** homepage hero (airplane + travellers-with-luggage illustration), statistics overview, quick actions and scope note; flight CRUD with referential delete restrictions; airline and airport CRUD; user listing and block/unblock.
- **Colourful UI:** gradient hero, gradient primary buttons, violet/blue brand, colour-coded stat and budget cards, pastel badges, role-specific sidebar navigation, loading/empty/error states, dialogs for forms and destructive confirmations.
- **Profile settings (My Profile → Settings):** preference card with **Language** (English, বাংলা, हिन्दी, 中文, 日本語, العربية), **Country or Region** (10 countries with flag + dial code) and **Currency** (11 currencies with symbols). Saved per account in `localStorage` (`flymate_settings_<userId>`), with unsaved-changes indicator, Reset to defaults, saved-preference summary on the profile card, and dark-mode styling.
- **Welcome To FlyMate popup:** when the sign-in page opens, a colourful animated **“Welcome To FlyMate”** splash card appears for ~2 seconds with a flying-plane progress bar; it then fades out automatically, smoothly scrolls to the login section and pulses the login card to draw attention (click / Esc / Enter skips it early; `frontend/src/components/WelcomePopup.jsx`).
- **Dynamic travel-themed landing background:** layered sky gradient, animated colour orbs & sun glow, drifting clouds, floating hot-air balloons, dotted world map, flowing flight-route arcs, moving airplanes along curved paths, pulsing city pins (DAC/PEK/LHR/JFK/SYD), birds, sparkles and a slow-rotating compass rose (`frontend/src/components/TravelBackground.jsx` + CSS animations; respects `prefers-reduced-motion`).
- **Appearance settings — ☀️ White / 🌙 Dark mode:** compact toggle in the top-right of every top bar (Traveler & Admin app shell, landing page, policies page). Choice is persisted in `localStorage` (`flymate_theme_mode`), applied via `ThemeModeProvider` + `body.theme-dark`, with a full MUI light/dark theme (`createAppTheme(mode)`) and `frontend/src/dark.css` overrides for cards, tables, inputs, menus, dialogs, alerts and hero banners.
- **API docs:** all 55 REST endpoints (41 baseline + 12 extension endpoints + 2 AI Travel Assistant / Stay & Explore endpoints) documented in D-2 Design Report v1.1 / Swagger and explorable in Swagger UI at `/api/docs`.

## Quick start (local demo)

Prerequisites: **Node.js 20+** and npm. No separate database server is required (SQLite).

```bash
# 1. Install dependencies
cd backend && npm install && cd ..
cd frontend && npm install && cd ..

# 2. Create the demo database (4 users, 24 airlines, 86 airports, 500 flights, sample trips, 1 demo booking, 5 policies)
cd backend && npm run seed && cd ..

# 3. Start backend API (port 5050) and frontend (port 5173) in two terminals
cd backend && npm start          # http://localhost:5050
cd frontend && npm run dev       # http://127.0.0.1:5173
```

Or run `./start.sh` from the project root to start both servers (uses `/tmp/node20/bin` automatically if Node is not on PATH in this training environment).

> Port note: the API uses **5050** because macOS AirPlay Receiver occupies port 5000 by default. Override with `PORT` in `backend/.env` (copy `backend/.env.example`).

### Default credentials

| Role | Email | Password |
| --- | --- | --- |
| Administrator | `admin@flymate.com` | `Admin123!` |
| Demo Traveler (MONDOL DIPTO) | `dipto@example.com` | `Traveler123` |
| Demo Traveler | `mahamud@example.com` | `Traveler123` |
| Blocked demo account | `blocked@example.com` | `Traveler123` |

- Swagger UI: `http://localhost:5050/api/docs`
- Health check: `http://localhost:5050/api/health`
- Frontend routes: `/` landing/auth, `/flights`, `/flights/compare`, `/saved`, `/trips`, `/trips/:id/expenses`, `/profile`; admin routes `/admin`, `/admin/flights`, `/admin/catalogue`, `/admin/users`.

## Project structure

```
FlyMate/
├── backend/                 # Express REST API
│   ├── src/
│   │   ├── app.js, server.js, config.js, db.js, seed.js, swagger.js
│   │   ├── middleware/      # auth, validation, error handling
│   │   ├── routes/          # auth, profile, catalogue, flights, savedFlights, trips, bookings, policies, admin
│   │   ├── services/        # budget, flight mapping/query helpers, booking policy (refund/change)
│   │   └── utils/           # errors, validation helpers
│   ├── tests/               # Vitest unit tests + Supertest API tests
│   └── .env.example
├── frontend/                # React 18 + Vite + MUI SPA
│   ├── src/
│   │   ├── api/             # Axios client + interceptors
│   │   ├── components/      # Layout, ProtectedRoute, UI helpers
│   │   ├── contexts/        # AuthContext
│   │   ├── pages/           # Landing, FlightSearch, Compare, SavedFlights, Trips, Expenses, Profile, Bookings, ChangeFlight, Policies, Admin pages
│   │   ├── utils/           # formatting + constants
│   │   ├── theme.js, index.css, dark.css   # MUI light/dark theme + dark overrides
│   └── vite.config.js       # dev proxy /api -> http://localhost:5050
├── database/
│   ├── schema.sql           # 11-table 3NF SQLite schema (tested)
│   └── flymate.db           # generated by seed script (ignored by Git)
├── diagrams/                # use case, architecture and ER diagrams (SVG + PNG)
├── wireframes/              # 9 colourful desktop wireframes (PNG + HTML source)
├── docs/screenshots/        # 16 app screenshots at 1280 × 900 (refreshed 23 Dec 2026 with realistic labels)
├── docs/DEMO_BOOKING_PAYMENT.md # addendum for optional booking/payment extension
├── docs/OTA_INSPIRED_FEATURES.md # deals, price calendar, policies, refund/change, theme
├── FlyMate_D1_SRS.docx/.pdf           # Phase 1 D-1 SRS
├── FlyMate_D2_Design_Report.docx/.pdf # Phase 2 D-2 design report
├── FlyMate_D3_Test_Report.docx/.pdf   # Phase 4 D-3 test report
├── Phase3_Development_Report_Abrar_Abdullah.docx/.pdf
├── Phase3_Development_Report_Mahamud_Nadem.docx/.pdf
├── Phase3_Development_Report_Sagor_Anup_Chandra.docx/.pdf
├── Phase3_Development_Report_MONDOL_DIPTO.docx/.pdf
├── Day2_Work_Report_Mondol_Dipto.docx/.pdf
├── Day2_Work_Report_Abrar_Abdullah.docx/.pdf
├── start.sh
└── README.md
```

### Phase 3 individual development reports

Four individual **Phase 3 — Development** reports (Sessions 6–11, 12 hours) follow the Phase 3 Development slide deck slide-by-slide: database schema and seed, Express layered architecture, JWT and bcrypt security, CRUD/validation/pagination/search, unified responses and global error handling, React/MUI frontend architecture, Axios integration, forms/loading/error/empty states, end-to-end integration for both roles, and Git checkpoints. Each report is 19 pages (DOCX + PDF) and includes the member's 12-hour work log, deliverables, problems solved, reflection and sign-off:

| Member | Student ID | Phase 3 role | Report |
| --- | --- | --- | --- |
| Abrar Abdullah | 202353080124 | Requirements, documentation and design review | `Phase3_Development_Report_Abrar_Abdullah.docx/.pdf` |
| Mahamud Nadem | 202353080023 | Backend REST API and database implementation | `Phase3_Development_Report_Mahamud_Nadem.docx/.pdf` |
| Sagor Anup Chandra | 202353080061 | Frontend UI/UX and API integration | `Phase3_Development_Report_Sagor_Anup_Chandra.docx/.pdf` |
| Mondol Dipto | 202353080143 | Testing, repository management, integration & deployment | `Phase3_Development_Report_MONDOL_DIPTO.docx/.pdf` |

## Testing

```bash
cd backend
npm test        # 8 unit tests + 22 API test suites (30 tests, 275 assertions), all passing
```

Frontend production build:

```bash
cd frontend
npm run build
```

## Phase 1 deliverable (D-1 — Requirements)

Status: **Baseline v1.0 (complete)**.

| Artifact | File |
| --- | --- |
| Software Requirements Specification (13 pages) | `FlyMate_D1_SRS.docx` / `FlyMate_D1_SRS.pdf` |
| Working draft (archive) | `FlyMate_D1_SRS_Draft.docx` |
| Use case diagram (PNG / editable SVG) | `diagrams/flymate_use_case_diagram.png` / `.svg` |

The SRS contains document control, scope, 3 roles + permission matrix, 14 FR, 9 business rules, 10 NFR, 11 use cases with diagram and scenarios, 8-table data dictionary, glossary, checklist and traceability matrix.

## Phase 2 deliverable (D-2 — System Design)

Status: **v1.1 — updated to match the final implemented application** (11 tables, 53 endpoints, extension ER, passport/mock payment/refund/change/policies/deals/calendar design and final colourful UI).

| Artifact | File |
| --- | --- |
| System Design & Development Report (v1.1, 29 pages) | `FlyMate_D2_Design_Report.docx` / `FlyMate_D2_Design_Report.pdf` |
| Three-tier architecture diagram | `diagrams/flymate_architecture_diagram.png` / `.svg` |
| Logical ER diagram (8 baseline tables, 3NF) | `diagrams/flymate_er_diagram.png` / `.svg` |
| Extension ER diagram (bookings, payments, policies) | `diagrams/flymate_er_extension.png` / `.svg` |
| Physical SQLite schema | `database/schema.sql` |
| Nine colourful desktop wireframes (1280 × 900) | `wireframes/png/01_landing_login.png` … `09_admin_flights.png` |
| Editable wireframe sources | `wireframes/src/*.html` |

## Phase 4 deliverable (D-3 — Test Report)

Status: **Final v1.0 (complete)**.

| Artifact | File |
| --- | --- |
| Test Report (16 pages) | `FlyMate_D3_Test_Report.docx` / `FlyMate_D3_Test_Report.pdf` |
| UI evidence screenshots (1280 × 900) | `docs/screenshots/01_landing_login.jpeg` … `17_change_flight.jpeg` |

Test results: **28/28 automated tests passed** (8 unit tests with 34 assertions + 20 API test suites with 207 assertions), **26/26 functional test cases passed** (TC-01 to TC-26, including demo booking/refund/change and OTA-inspired deals/price calendar/policies), 14/14 functional requirements covered, NFR-04 performance target met (20/20 search requests within 2 s; average 3.3 ms, p95 4.2 ms on 500 seeded flights), 10 bugs logged (3 High fixed, 6 Low fixed, 1 Low accepted limitation), 0 open Critical/High defects. Database `PRAGMA integrity_check` = ok and no foreign key violations.

### Visual direction

The UI uses a **colourful multi-accent palette matching the training requirement PDF**: bright blue (`#2363EA`), teal (`#14B7A5`), green (`#0FBA82`), purple (`#8C5BF4`) and warm orange CTAs (`#F97216` / `#E8590C`), with radial blue/purple/teal/peach page washes, gradient page-title bars, gradient buttons, colour-coded stat/budget/policy cards and pastel badges (implemented in `frontend/src/theme.js` + `index.css`; see `docs/OTA_INSPIRED_FEATURES.md`).

## Notes for the live defense

- Demo flight data is clearly labelled on the landing page, search results and comparison screens.
- Default admin and traveler accounts are created by `npm run seed`; credentials are listed above and shown on the login card for convenience.
- Run the backend and frontend side by side; Vite proxies `/api` requests to port 5050, so the browser uses a single origin during the demo.
- Never commit `backend/.env` or database files; `.env.example` documents required variables.
