# FlyMate — Smart Flight & Travel Planning Assistant

**Course:** Software Project Development Training (Full-Stack)
**Topic:** T-15 — Flight & Travel Planning Assistant
**Group:** 17
**Repository:** https://github.com/Dipto143/Software-project_FlyMate

## Team members

| No. | Student name | Student ID | Proposed primary responsibility |
| --- | --- | --- | --- |
| 1 | Abrar Abdullah | 202353080124 | Model-based system design and documentation review |
| 2 | Mahamud Nadem | 202353080023 | Backend REST API and database implementation |
| 3 | Sagor Anup Chandra | 202353080061 | Frontend UI/UX and API integration |
| 4 | Mondol Dipto | 202353080143 | Testing, repository management and deployment |

## Project overview

FlyMate is a full-stack web application that helps travelers search and compare flight records, save useful flights, plan trips and itineraries, record expenses and track trip budgets, book flights with cabin-based refund/flight-change rules, and explore hotels and interesting areas at their destination. An **AI Travel Assistant** builds a complete budget/time/date-aware trip plan — flight, stay, areas, day-by-day itinerary and layover guidance — that can be saved as a trip in one click. Administrators manage the flight catalogue (flights with optional transit/layover data, airlines, airports), user account status and aggregate statistics.

All flight, stay, area and price records are locally seeded/curated planning data for this course project — not live airline or hotel inventory. Booking/payment is a locally processed extension (no real payment gateway, card data or airline ticket), and AI suggestions/estimates are indicative planning outputs; confirm real rates, visas and availability before any real travel.

## Technology stack

- **Frontend:** React 18, Vite, Material UI (MUI 6), React Router, Axios
- **Backend:** Node.js 20, Express.js 4, JWT (`jsonwebtoken`), bcryptjs, Zod validation, Swagger UI
- **Database:** SQLite 3 (`better-sqlite3`) with `PRAGMA foreign_keys = ON`, 11 tables in 3NF (8 baseline + bookings/payments + policies), optional flight transit airport + layover minutes (`transit_airport_id`, `layover_minutes`), CHECK constraints, indexes, date-range triggers and additive `ensureMigrations()` upgrades
- **Testing:** Vitest + Supertest (**33/33 tests pass — 8 unit tests + 25 API test suites / 286 assertions**), **34/34 functional test cases**, **16/16 browser E2E flows**, 4 Phase 4 defects fixed & verified

## Implemented features (final application)

- **Authentication & RBAC:** Traveler registration, login with JWT, logout, password hashing with bcrypt, blocked-account protection, role and ownership checks.
- **Flight discovery:** **One way / Round trip** toggle (round trip adds return date validation and separate Outbound/Return result tabs); search by origin, destination and date; searchable airport dropdowns + one-click origin/destination swap; 7-day price calendar; filter by airline, cabin class and price; sort; pagination; smart fallback; 2–4 flight side-by-side comparison; save/remove saved flights.
- **Trip planning:** Trip CRUD with date validation; itinerary activity CRUD within trip dates; expense CRUD with non-negative amounts; automatic budget summary (`remaining = planned − expenses`).
- **Profile:** View and update own name/email; role and status changes rejected.
- **Booking, payment, refund & flight change (optional extension):** passenger details including **passport number, passport expiry (valid on/after departure) and nationality**, 1–4 seats, total = base fare × seats, payment methods (Credit/Debit Card, bKash, PayPal, Bank Transfer — stored as payment method labels only; no real card data, OTP or credentials collected), payment attempt history (`TXN-…` reference on success, failed attempt retained for retry), cancellation, **cabin-based refund policy** (`RFD-…` refund reference; First 0%, Business 10%, Premium Economy 20%, Economy 30% fee), and **flight change** (up to 2 per booking, same route/currency, First $0 / Business $20 / Premium Economy $35 / Economy $50 fee). No real charge or airline ticket is issued. See `docs/DEMO_BOOKING_PAYMENT.md`.
- **OTA-inspired discovery features (locally generated data — no live third-party API):** **Popular flight deals** strip on landing page, **7-day price calendar** on flight search, **Policy Center** (`/policies`, 5 seeded policies: Refund, Flight Change, Baggage, Booking & Payment, Privacy & Security), refund & flight-change rules, and a **colourful blue/teal/green/purple/orange multi-accent theme matching the training requirement deck**. See `docs/OTA_INSPIRED_FEATURES.md`.
- **Profile photo upload (My Profile):** click the avatar / **Upload photo** button to pick a JPG/PNG/WebP/GIF (up to 3 MB); image is centre-cropped to a 256×256 square, previewed instantly, stored per account in `localStorage` (`flymate_avatar_<userId>`), shown in the profile card and in the top-bar avatar, with Change/Remove options and validation errors.
- **AI Travel Assistant (Traveler Home top section + sidebar “🤖 AI Assistant” → `/assistant`):** enter origin, optional destination (**Let AI pick destination** chooses an affordable destination from available departures), start date, trip length (1–14 days), budget (USD), travellers (1–4) and interests (*Culture, Food, Nature, Shopping, Nightlife, Family*). The **built-in deterministic planner** (no external AI key or API required) combines live FlyMate flight rows with curated destination guides and cost rules to generate: recommended flight with alternatives to re-plan (including transit flights), **budget breakdown** (flights / stay / food / local transport / entries, within or over-budget progress bar), **AI-picked stay** by budget tier, matching **areas & activities**, **day-by-day itinerary**, and tips. **＋ Add plan to My Trips** saves the trip and all itinerary items as activities in one click. API: `POST /api/assistant/plan` (`{ origin, destination?, date, days, budget, travelers, interests?, flightId? }`), Bearer auth required.
- **Stay & Explore auto-suggestions (destinations & transit points):** destination guides auto-load for the searched route destination (Flight Search), booking/confirmation, selected trip destination (Trips) and inside AI plans. Curated guides cover major cities (Beijing, Dhaka, Nanjing, Shanghai, Guangzhou, Kunming, Chengdu, Xi'an, Wuhan, Seoul, Tokyo, Bangkok, Singapore, Hong Kong, Kuala Lumpur, Dubai, London, New York, Sydney, Delhi, Doha, Istanbul, Paris, Frankfurt) with a generated fallback for all other airports. Each guide shows **auto-suggested hotels** (tier, area, rating, nightly USD estimate, perks, best-for), **interesting areas & things to do** (type, area, entry cost, duration, best time, why) and local food ideas. On the **Trips** page, **+ Add to itinerary** adds a suggested hotel/area as an activity dated at the trip start. API: `GET /api/travel-guide?destination=PEK&transit=PVG&layover=125` (Bearer auth).
- **Transit / layover support:** flights carry optional `transit_airport_id` + `layover_minutes` (exposed as `transit: { airport, layoverMinutes }` in `mapFlight`; admin flight create/update also accepts optional `transitAirportId` / `layoverMinutes`). Six seeded connecting flights — **MU564** via PVG, **CA102** via CTU, **MU215** via PVG, **MU2030** via KMG, **CZ8318** via CAN, **MU2824** via PVG — show a **“1 stop · via … · layover”** chip and **🛬 Layover guide →** button in search results. Selecting one (or choosing it in AI plans) automatically adds a **layover guide for the transit city**: airport transit hotels with day-use & overnight estimates, capsule/lounge options, short nearby areas with duration feasibility notes, and advice based on layover length (stay airside on short connections; city visit only on long layovers if visa/entry rules allow).
- **Traveler Home page (`/home`):** Colourful homepage hero — **"Book Your Travel Assistant"** with airplane + travellers-with-luggage illustration, quick feature cards (search, saved, bookings, trips, expenses, policies) and popular flight deals. Traveler login lands here and **Home** is the first sidebar item.
- **Administration:** Admin dashboard with the colourful **"Book Your Travel Assistant"** homepage hero (airplane + travellers-with-luggage illustration), statistics overview, quick actions and scope note; flight CRUD with referential delete restrictions; airline and airport CRUD; user listing and block/unblock.
- **Colourful UI:** gradient hero, gradient primary buttons, violet/blue brand, colour-coded stat and budget cards, pastel badges, role-specific sidebar navigation, loading/empty/error states, dialogs for forms and destructive confirmations.
- **Profile settings (My Profile → Settings):** preference card with **Language** (English, বাংলা, हिन्दी, 中文, 日本語, العربية), **Country or Region** (10 countries with flag + dial code) and **Currency** (11 currencies with symbols). Saved per account in `localStorage` (`flymate_settings_<userId>`), with unsaved-changes indicator, Reset to defaults, saved-preference summary on the profile card, and dark-mode styling.
- **Welcome To FlyMate popup:** when the sign-in page opens, a colourful animated **“Welcome To FlyMate”** splash card (710 px wide, plane route + progress bar) appears for ~2 seconds, then fades out automatically, smoothly scrolls to the login section and pulses the login card (click / Esc / Enter skips early; `frontend/src/components/WelcomePopup.jsx`).
- **Dynamic travel-themed landing background:** layered sky gradient, animated colour orbs & sun glow, drifting clouds, floating hot-air balloons, dotted world map, flowing flight-route arcs, moving airplanes along curved paths, pulsing city pins (DAC/PEK/LHR/JFK/SYD), birds, sparkles and a slow-rotating compass rose (`frontend/src/components/TravelBackground.jsx` + CSS animations; respects `prefers-reduced-motion`).
- **Appearance settings — ☀️ White / 🌙 Dark mode:** compact toggle in the top-right of every top bar (Traveler & Admin app shell, landing page, policies page). Choice is persisted in `localStorage` (`flymate_theme_mode`), applied via `ThemeModeProvider` + `body.theme-dark`, with a full MUI light/dark theme (`createAppTheme(mode)`) and `frontend/src/dark.css` overrides for cards, tables, inputs, menus, dialogs, alerts and hero banners.
- **API docs:** all **55 REST operations** — 41 baseline + 12 booking/payment/refund/change/policies/deals/calendar extensions + **2 AI Travel Assistant / Stay & Explore operations** — documented in `backend/src/swagger.js` and explorable in Swagger UI at `/api/docs` (D-2 Design Report v1.1 documents the 53 endpoints available at Phase 3 sign-off; the two AI/guide operations were added afterwards). Tests: **33/33 pass (286 assertions)**. Swagger UI includes Bearer auth for 50 protected operations (5 public: register, login, deals, policies list/detail).

## Quick start (local demo)

Prerequisites: **Node.js 20+** and npm. No separate database server is required (SQLite).

```bash
# 1. Install dependencies
cd backend && npm install && cd ..
cd frontend && npm install && cd ..

# 2. Seed/reset the database (4 users, 24 airlines, 86 airports, 500 flights incl. 6 with transit/layover, 3 trips, 4 activities, 6 expenses, 4 saved flights, 1 confirmed booking + payment, 5 policies)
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
| Traveler (MONDOL DIPTO) | `dipto@example.com` | `Traveler123` |
| Traveler | `mahamud@example.com` | `Traveler123` |
| Blocked account (authorisation test) | `blocked@example.com` | `Traveler123` |

- Swagger UI: `http://localhost:5050/api/docs`
- Health check: `http://localhost:5050/api/health`
- Frontend routes: `/` landing/auth (popup → login), `/login`, `/register`, `/policies` (public); `/home`, `/assistant` (**AI Travel Assistant**), `/flights` (one-way/round-trip + Stay & Explore + layover guide), `/flights/compare`, `/saved`, `/bookings`, `/bookings/new`, `/bookings/:id/pay`, `/bookings/:id/change`, `/trips`, `/trips/:id/expenses`, `/profile` (traveler); `/admin`, `/admin/flights`, `/admin/catalogue`, `/admin/users` (admin).

## Project structure

```
FlyMate/
├── backend/                 # Express REST API
│   ├── src/
│   │   ├── app.js, server.js, config.js, db.js, seed.js, swagger.js
│   │   ├── middleware/      # auth, validation, error handling
│   │   ├── routes/          # auth, profile, catalogue, flights, savedFlights, trips, bookings, policies, admin, assistant
│   │   ├── services/        # flights, budget, bookingPolicy, travelGuide (stays/areas/transit), travelPlanner (AI plan)
│   │   └── utils/           # errors, validation helpers
│   ├── tests/               # Vitest unit tests + Supertest API tests
│   └── .env.example
├── frontend/                # React 18 + Vite + MUI SPA
│   ├── src/
│   │   ├── api/             # Axios client + interceptors
│   │   ├── components/      # Layout, ProtectedRoute, UI helpers, SearchableSelect, AIAssistantPanel, TravelGuidePanel, WelcomePopup, TravelBackground, ThemeModeSwitch
│   │   ├── contexts/        # AuthContext, ThemeModeContext (persisted white/dark)
│   │   ├── pages/           # Landing, TravelerHome, Assistant, FlightSearch, Compare, SavedFlights, Trips, Expenses, Profile, Bookings, ChangeFlight, Policies, Admin pages
│   │   ├── utils/           # formatting helpers, avatar photo storage/crop helpers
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
├── FlyMate_D1_SRS.pdf                 # Final SRS (17 pages, Group 14 PDF format)
├── FlyMate_D2_Design_Report.pdf       # Final System Design Report (19 pages, Group 14 PDF format)
├── FlyMate_D3_Test_Report.pdf         # Final Test Report (15 pages, Group 14 PDF format)
├── FlyMate_D4_Presentation_Slides.pptx   # D-4 Presentation — 28 slides incl. Use Case UML slide + embedded live demo video with music + Peer Q&A slide + speaker notes
├── FlyMate_D4_Presentation_Slides.pdf    # D-4 PDF preview of all 28 slides
├── FlyMate_D4_Live_Demo_30s.mp4          # 30-second live app demo video (play at the end of the presentation)
├── FlyMate_Final_Report.pdf              # Final course report (174 pages; Group 14 PDF format; cover, Abstract, Contents, List of Figures/Tables, Abbreviations, 8 chapters, References, Appendix A full source code + B–F)
├── Phase4_Testing_Report_Abrar_Abdullah.pdf     # Phase 4 individual testing reports (PDF only)
├── Phase4_Testing_Report_Mahamud_Nadem.pdf
├── Phase4_Testing_Report_Sagor_Anup_Chandra.pdf
├── Phase4_Testing_Report_MONDOL_DIPTO.pdf
├── Phase3_Development_Report_Abrar_Abdullah.pdf     # 19-page PDF (editable DOCX also produced)
├── Phase3_Development_Report_Mahamud_Nadem.pdf
├── Phase3_Development_Report_Sagor_Anup_Chandra.pdf
├── Phase3_Development_Report_MONDOL_DIPTO.pdf
├── Day2_Work_Report_Mondol_Dipto.docx/.pdf
├── Day2_Work_Report_Abrar_Abdullah.pdf
├── start.sh
└── README.md
```

### Phase 3 individual development reports

Four individual **Phase 3 — Development** reports (Sessions 6–11, 12 hours) follow the Phase 3 Development slide deck slide-by-slide: database schema and seed, Express layered architecture, JWT and bcrypt security, CRUD/validation/pagination/search, unified responses and global error handling, React/MUI frontend architecture, Axios integration, forms/loading/error/empty states, end-to-end integration for both roles, and Git checkpoints. Each report is **19 pages** (PDF deliverable; editable DOCX sources were generated during preparation) and includes the member's 12-hour work log, deliverables, problems solved, reflection and sign-off:

| Member | Student ID | Phase 3 role | Report |
| --- | --- | --- | --- |
| Abrar Abdullah | 202353080124 | Model-based system design and documentation review | `Phase3_Development_Report_Abrar_Abdullah.pdf` |
| Mahamud Nadem | 202353080023 | Backend REST API and database implementation | `Phase3_Development_Report_Mahamud_Nadem.pdf` |
| Sagor Anup Chandra | 202353080061 | Frontend UI/UX and API integration | `Phase3_Development_Report_Sagor_Anup_Chandra.pdf` |
| Mondol Dipto | 202353080143 | Testing, repository management, integration & deployment | `Phase3_Development_Report_MONDOL_DIPTO.pdf` |

## AI Travel Assistant & transit-aware Stay/Explore API

| Operation | Endpoint | Purpose |
| --- | --- | --- |
| Destination/transit guide | `GET /api/travel-guide?destination=PEK&transit=PVG&layover=125` | Auto-suggests hotels, interesting areas and food ideas for a destination (city or IATA code); when `transit` (+ optional `layover` minutes) is supplied, also returns airport transit hotels (day-use & overnight), capsule/lounge options, short nearby areas and layover advice for the transit point. |
| AI travel plan | `POST /api/assistant/plan` | Body: `{ origin?: "DAC", destination?: "PEK", date: "2026-12-28", days: 5, budget: 1500, travelers: 1, interests?: ["Culture","Food"], flightId?: 3 }`. Omitting `destination` lets the planner pick an affordable destination from available departures; omitting `flightId` selects the cheapest/direct-preferring flight, while passing an alternative flight re-plans around that flight (including its layover guide). Returns recommended flight + alternatives, hotel, selected areas, budget lines/total/remaining, day-by-day itinerary, tips, destination guide and optional transit guide. |

**How the AI plan is calculated:** nights = `days − 1`; rooms = `ceil(travelers / 2)`; flight cost = `baseFare × travelers`; travel style (`Budget` / `Balanced` / `Comfort`) is chosen from the remaining per-person-per-day budget and drives food and local-transport estimates; the best hotel tier that fits the remaining budget is picked (cheapest fallback if over); areas are ranked by interest match (Culture, Food, Nature, Shopping, Nightlife, Family), then entry cost and duration, and selected while they fit the activity budget; total = flights + stay + food + local transport + activities. All outputs are indicative estimates in USD based on seeded/sample flight fares and curated guide data — no external LLM, payment or booking service is called.

**Seed data supporting these features:** 500 flights (including the 6 transit flights above), 24 airlines, 86 airports; guide profiles for 24 major cities plus a generated fallback for every airport; 4 users, 3 trips, 4 activities, 6 expenses, 4 saved flights, 1 confirmed booking with payment (`FM-7K2M9Q`, `TXN-9F2A6C81`) and 5 policies.

## Testing

```bash
cd backend
npm test        # 33/33 tests pass — 8 unit tests (34 assertions) + 25 API suites (252 assertions) = 286 assertions
npm run seed    # reset deterministic database (recommended after manual testing)
```

Latest API tests include the AI Travel Assistant and Stay/Explore endpoints: destination + transit guide generation (hotels/areas/layover tips), auto-destination planning, fixed-transit-flight re-planning, validation errors (budget below $50, missing flights), and flight `transit` fields in flight listings. Phase 4 regression tests additionally cover transit-airport validation (P4-01), unknown `flightId` rejection (P4-02), and non-USD flight handling in the USD planner (P4-03).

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

Status: **v1.1 — updated to match the implemented application at Phase 3 sign-off** (11 tables, 53 endpoints, extension ER, passport/booking payment/refund/change/policies/deals/calendar design and final colourful UI). *Note: two AI Travel Assistant / Stay & Explore endpoints and flight transit columns were added after this report; current Swagger UI exposes 55 operations and the schema includes optional `transit_airport_id` / `layover_minutes` columns.*

| Artifact | File |
| --- | --- |
| System Design & Development Report (v1.1, 29 pages) | `FlyMate_D2_Design_Report.docx` / `FlyMate_D2_Design_Report.pdf` |
| Three-tier architecture diagram | `diagrams/flymate_architecture_diagram.png` / `.svg` |
| Logical ER diagram (8 baseline tables, 3NF) | `diagrams/flymate_er_diagram.png` / `.svg` |
| Extension ER diagram (bookings, payments, policies) | `diagrams/flymate_er_extension.png` / `.svg` |
| Physical SQLite schema | `database/schema.sql` |
| Nine colourful desktop wireframes (1280 × 900) | `wireframes/png/01_landing_login.png` … `09_admin_flights.png` |
| Editable wireframe sources | `wireframes/src/*.html` |

## Phase 4 Testing & individual testing reports (PDF only)

Phase 4 Testing (Sessions 12–14, 6 hours) verified the final Phase 3 system: a test plan with scope/approach/entry-exit criteria, equivalence/boundary/scenario-based case design, **34 functional test cases (TC-01…TC-34)** in the six-field template, **8 unit tests (UT-01…UT-08, 34 assertions)**, **25 API suites (252 assertions)**, **16 headless-Chrome E2E flows (F01–F16)** for Traveler and Admin, performance and database-integrity checks, honest bug reporting, fixes, regression and code freeze.

| Phase 4 measure | Result |
| --- | --- |
| Automated tests | **33 / 33 passed** — 8 unit tests (34 assertions) + 25 API suites (252 assertions) = **286 assertions** |
| Functional test cases | **34 / 34 passed** after fixes (first cycle 30 pass / 4 fail → 100% after regression); 26 baseline + 8 new AI/Stay/Explore/transit cases |
| Browser E2E flows | **16 / 16 passed** — Traveler + Admin, light/dark, 1280×900 / 1440×1000, **0 application console errors** |
| Performance (NFR-04) | 20/20 flight searches ≤ 2 s; average **3.0 ms**, p95 **3.6 ms**, max **4.2 ms** on 500 seeded flights |
| Database integrity | `PRAGMA integrity_check = ok`; `foreign_key_check` empty; clean deterministic seed (4 users, 24 airlines, 86 airports, 500 flights incl. 6 transit, 3 trips, 1 confirmed booking, 5 policies) |
| Defects | 4 logged, **4 fixed & Verified** (3 Major API, 1 Minor UI), 0 open Critical/High/Major |
| Freeze | Regression green; README + reports updated; local annotated tag `v1.0-test`; GitHub push/owner upload pending |

**Phase 4 defects found, fixed and regression-verified**

| ID | Severity | Defect | Fix & verification |
| --- | --- | --- | --- |
| P4-01 | Major (API) | `GET /api/travel-guide?destination=PEK&transit=PEK` accepted the destination as its own transit airport (200 duplicate guide) | `routes/assistant.js` rejects transit === destination with 400 `INVALID_TRANSIT`; regression test + TC-30 retest pass |
| P4-02 | Major (API) | `POST /api/assistant/plan` with an unknown `flightId` silently ignored it and returned a generic plan | `travelPlanner.js` throws 404 `FLIGHT_NOT_FOUND`; regression test + TC-31 retest pass |
| P4-03 | Major (API) | AI planner treated a non-USD (EUR) flight fare as USD in breakdown/auto-destination ranking | Planner SQL restricted to `currency = 'USD'`; fixed non-USD flight returns 400 `UNSUPPORTED_CURRENCY`; regression test with EUR flight + TC-32 retest pass |
| P4-04 | Minor (UI) | AI Assistant main-plan loading stored string `'main'` as state → MUI Button received string `disabled`, causing React console warnings | `AIAssistantPanel.jsx` now sets boolean `loading` and numeric `flightBusy`; rebuilt; 16 browser flows pass with 0 console errors |

**Individual Phase 4 Testing reports — PDF only (14 pages each):** each report covers every Phase 4 slide (inputs/activities/DoD, S12–S14 schedule, testing pyramid, test-design methods, six-field functional cases TC-01…TC-34, results summary, unit tests UT-01…UT-08, API testing, bug report/defect log P4-01…P4-04, regression/code-freeze checklist, D-3 checkpoints, evidence screenshots, 6-hour individual work log, reflection and sign-off):

| Member | Student ID | Phase 4 focus | PDF report |
| --- | --- | --- | --- |
| Abrar Abdullah | 202353080124 | Test planning, requirements coverage & D-3 review | `Phase4_Testing_Report_Abrar_Abdullah.pdf` |
| Mahamud Nadem | 202353080023 | Backend API testing, database integrity & defect fixes | `Phase4_Testing_Report_Mahamud_Nadem.pdf` |
| Sagor Anup Chandra | 202353080061 | Frontend E2E testing, UI validation & defect fix | `Phase4_Testing_Report_Sagor_Anup_Chandra.pdf` |
| Mondol Dipto | 202353080143 | Test execution, performance, repository & code freeze | `Phase4_Testing_Report_MONDOL_DIPTO.pdf` |

## Phase 5 / D-4 deliverable — Presentation Slides & Live Defense

Status: **Complete** — simple, screenshot-focused final presentation ready.

| Artifact | File | Notes |
| --- | --- | --- |
| Presentation slides (editable PPTX) | `FlyMate_D4_Presentation_Slides.pptx` | **28 slides**, 16:9, English, real website screenshots + short bold points, **Use Case UML diagram on slide 21**, **embedded 30-second live demo video on slide 26**, **Peer Q&A slide (Groups 18–22) on slide 27**, **Thank You on slide 28**, **speaker notes on every slide** |
| PDF preview of slides | `FlyMate_D4_Presentation_Slides.pdf` | 28 pages, same slides for quick review/backup (video slide shows poster frame) |
| Presentation source | `docs/d4_build/` | HTML/CSS slide source, `notes.json`, `build_slides.py`, screenshots, team & instructor photos |
| Live demo video (30s) | `FlyMate_D4_Live_Demo_30s.mp4` | 1600×900, 30 fps H.264/AAC MP4 (with subtle original background music) — actual app flow: Welcome popup → Login → Home → AI trip plan → Search Flights → Trips & Budget → My Bookings → FlyMate end card; **embedded on slide 26 (click to play) and also available as standalone file** |

**Slide deck structure (28 slides)**
1. **Cover** — only FlyMate logo + wordmark on a full-bleed blue/teal travel-gradient theme with dashed flight path (inspired by the FlyMate Welcome popup style)
2. **Course Instructor & Our Team** — Prof. Tan Ling (谈玲) · Professor, Supervisor of Doctorate Candidates, School of Computer Science and Software, NUIST · four member photo cards in order: **Abrar Abdullah (202353080124)**, **MONDOL DIPTO (202353080143)**, **Mahamud Nadem (202353080023)**, **Sagor Anup Chandra (202353080061)** with each member's individual project role
3. **Login & Welcome** — real landing/login screenshot; travel-themed landing, welcome popup → login focus, JWT + role-based access
4. **Home — Main Activities** — home page top screenshot (hero banner, AI Assistant form, quick cards) with the 8 main activities (dashboard, AI Assistant, Search Flights, Saved Flights, My Bookings, Trips & Itinerary, My Profile, Help & Policies)
5. **AI Travel Assistant** — budget/date/days/interests → flight, hotel, areas, budget breakdown, day plan, transit & layover guidance
6–16. **Traveler / User Interface screenshots (grouped in sidebar order)** — Search Flights · Compare Flights · Saved Flights · My Bookings · Book Flight · Payment · Change Flight · Trips & Itinerary · Expenses & Budget · My Profile & Settings · Help & Policies
17–20. **Admin Panel screenshots (after all user UI slides)** — Admin Dashboard · Manage Flights · Airlines & Airports · Manage Users
21. **Use Case Diagram (UML)** — system boundary with 3 actors (Visitor, Traveler, Administrator) and 11 use cases (UC-01 to UC-11); UC-02 login unlocks protected use cases; admin-only use cases for flights, catalogue, users and statistics
22. **System Architecture** — React SPA → Express REST API → SQLite diagram, JWT + bcrypt, 55 REST APIs / Swagger UI
23. **ER Diagram** — 8 core + 3 extension = 11 tables (3NF), PK/FK, bookings · payments · policies extension
24. **Advantages & Problems Solved** — key advantages beside the problem each one solves
25. **Future Work & Implementation Ideas** — 6 idea cards (live airline/hotel APIs, payment gateway, cloud deployment, mobile/PWA, AI chatbot & recommendations, multi-currency & languages)
26. **Live Demo (video slide)** — poster frame + embedded 30-second MP4 of the real app flow (Welcome popup → secure login → Traveler Home → AI trip plan → Search Flights → Trips & Budget → My Bookings → FlyMate end card) with 6-step outline; click video in slideshow to play
27. **Question & Answer (Peer Q&A)** — five classmate questions from **Group 18, 19, 20, 21, 22** in serial order, each in a coloured card with group badge, question and concise bold answer (security, AI Travel Assistant, accounts/admin protection, database design, reliability)
28. **Thank You** — FlyMate logo + wordmark closing slide

**Design:** minimal text, large real screenshots, short bold highlight bullets, clean professional light background for content slides, English only. Redundant meta labels/badges (top-right course tag, page-footer course/date line, "NUIST FACULTY PROFILE" badge, team-subtitle line) are removed. All Traveler/User Interface slides are placed before all Admin Panel slides. The 30-second live demo video is embedded on slide 26, followed by the Peer Q&A slide 27 and Thank You slide 28. **Live defense:** 10-minute demo + 5-minute Q&A. Run `cd backend && npm run seed` before starting; app at `http://127.0.0.1:5173`, API at `http://localhost:5050`, Swagger at `/api/docs`. Speaker notes for every slide are embedded in the PPTX (View → Notes) and stored in `docs/d4_build/notes.json`.

## Final D-1 / D-2 / D-3 Reports — SRS, System Design & Test Report

Status: **Complete — final PDF versions ready for submission** (same Group 14 report format: NUIST + CIE logo cover, Abstract, Contents, Lists, Abbreviations, Times/Calibri styling, running header and centered page numbers).

| Deliverable | File | Pages | Contents |
| --- | --- | --- | --- |
| D-1 Software Requirements Specification (SRS) — v2.0 Final | `FlyMate_D1_SRS.pdf` | 17 | Scope, actors, numbered FR requirements (auth/profile, flight discovery, trips/budget, AI Travel Assistant, Stay & Explore/transit, booking/payment/refund/change, policies, admin), external interfaces, NFRs, business rules, data requirements, acceptance/traceability and sign-off |
| D-2 System Design Report — v2.0 Final | `FlyMate_D2_Design_Report.pdf` | 19 | Three-tier architecture, 11-table database + ER diagrams, 55 REST operations, backend services and AI planner pipeline, booking rules, frontend routes/components, security design, UI design, design trade-offs and traceability |
| D-3 Test Report — v2.0 Final | `FlyMate_D3_Test_Report.pdf` | 15 | Test strategy/environment/seed data, 8 unit tests (34 assertions) + 25 API tests (252 assertions) = 33/33 tests / 286 assertions, 34/34 functional cases, 16/16 browser E2E flows, performance/integrity/security results, defect log P4-01–P4-04 with fixes, requirements coverage and team sign-off |

## Final Project Report — FlyMate_Final_Report.pdf

Status: **Complete — final course report ready for submission.**

| Artefact | File | Notes |
| --- | --- | --- |
| Final project report (PDF) | `FlyMate_Final_Report.pdf` | **174 pages** including cover; formatted following the **Group 14 PDF report format** — NUIST + CIE logos cover, Calibri blue headings, Times New Roman body, italic running header, centered page numbers, chapter-based figures/tables, List of Figures/Tables, Abbreviations and Symbols, References and appendices; prepared for submission to Prof. Tan Ling |

**Contents:** NUIST + CIE logo cover (course, title, School College of International Education (CIE), Major Computer Science & Technology, Teacher Tan Ling (谈玲), four members, GROUP - 17, December 24, 2026) → Abstract & keywords → Contents (with page numbers) → List of Figures → List of Tables → Abbreviations and Symbols → **1. Introduction** (background, problem, objectives, scope, **Team Organisation and Contribution Matrix — Table 1.1**, report organisation) → **2. Related Work and Literature Review** → **3. System Analysis and Requirements** (stakeholders, functional/non-functional requirements, feasibility, use-case diagram) → **4. System Design** (three-tier architecture, 11-table database and ER diagrams, REST API/security, booking rules, AI Travel Assistant, Stay & Explore + transit, UI design) → **5. Implementation** (environment, backend, database/seed, frontend, modules, UI walkthrough with figures 5.1–5.11) → **6. Testing and Quality Assurance** (33 automated tests / 286 assertions, 34 functional cases, 16 E2E flows, 4 defects fixed, performance/integrity) → **7. Results and Discussion** → **8. Conclusion** → References (17 sources) → **Appendix A. Complete Source Code** (71 files, ~10,400 lines: SQLite schema, start script, backend config/routes/middleware/services/tests, frontend config and all React source) → Appendix B API Inventory Summary → Appendix C Database Schema Summary → Appendix D Test Evidence and Defect Log → Appendix E Run Instructions and Demo Accounts → Appendix F Deliverables, Repository and Presentation Evidence.

**Team contribution table (Table 1.1)** maps each member to primary role, responsibilities, code/deliverable evidence and 25% share: Abrar Abdullah (model-based system design/documentation review), MONDOL DIPTO (testing/repository/integration/deployment), Mahamud Nadem (backend REST API & database), Sagor Anup Chandra (frontend UI/UX & API integration).

## Phase 4 deliverable (D-3 — Test Report)

Status: **Final v1.0 (complete — baseline report)**. *The combined D-3 report records the earlier baseline (28/28 automated tests / 241 assertions, 26 functional cases). After the Phase 4 test cycle and AI/Stay & Explore/transit extensions, the current repository has **33/33 tests / 286 assertions**, **34 functional cases**, **16 browser flows** and **4 defects fixed** — recorded in the four individual PDF-only Phase 4 Testing reports above and in the updated test suites. The D-3 file is kept unchanged as the baseline deliverable.*

| Artifact | File |
| --- | --- |
| Test Report (16 pages) | `FlyMate_D3_Test_Report.docx` / `FlyMate_D3_Test_Report.pdf` |
| UI evidence screenshots (1280 × 900) | `docs/screenshots/01_landing_login.jpeg` … `17_change_flight.jpeg` |

Test results: **28/28 automated tests passed** (8 unit tests with 34 assertions + 20 API test suites with 207 assertions), **26/26 functional test cases passed** (TC-01 to TC-26, including demo booking/refund/change and OTA-inspired deals/price calendar/policies), 14/14 functional requirements covered, NFR-04 performance target met (20/20 search requests within 2 s; average 3.3 ms, p95 4.2 ms on 500 seeded flights), 10 bugs logged (3 High fixed, 6 Low fixed, 1 Low accepted limitation), 0 open Critical/High defects. Database `PRAGMA integrity_check` = ok and no foreign key violations.

### Visual direction

The UI uses a **colourful multi-accent palette matching the training requirement PDF**: bright blue (`#2363EA`), teal (`#14B7A5`), green (`#0FBA82`), purple (`#8C5BF4`) and warm orange CTAs (`#F97216` / `#E8590C`), with radial blue/purple/teal/peach page washes, gradient page-title bars, gradient buttons, colour-coded stat/budget/policy cards and pastel badges (implemented in `frontend/src/theme.js` + `index.css`; see `docs/OTA_INSPIRED_FEATURES.md`).

## Notes for the live defense

- Flight, hotel/area, price and policy records are locally seeded/curated course-project data (not live airline/hotel inventory); airport/hotel/stay names and area suggestions are planning hints with indicative estimates. Confirm real rates, visas and availability before real travel.
- Booking/payment endpoints store only booking details, payment method labels and status/reference strings (`TXN-…`, `RFD-…`); no real payment gateway, card number, CVV, OTP or bank credential is collected. No airline ticket is issued.
- The AI Travel Assistant is a deterministic local planner (budget/time/date/interests rules over FlyMate flight data + curated guides); it requires no external AI key, internet API or third-party service.
- Default admin, traveler and blocked accounts are created by `npm run seed`; credentials are listed above and shown on the login card for convenience. Re-run `npm run seed` after manual demos to reset the deterministic state.
- Run the backend and frontend side by side; Vite proxies `/api` requests to port 5050 (`http://127.0.0.1:5173` frontend, `http://localhost:5050` API), so the browser uses a single origin during the demo.
- Never commit `backend/.env` or database files; `.env.example` documents required variables. GitHub push requires repository-owner authentication / browser upload.
- Phase 4 froze the code after regression: local tag `v1.0-test` marks the frozen commit; no new features should be added after freeze without re-running the full regression suite (33/33 tests, 34 functional cases, 16 browser flows).
- **D-4 defense:** use `FlyMate_D4_Presentation_Slides.pptx` (28 slides with short bold points, Use Case UML diagram on slide 21, embedded 30s live demo video on slide 26, Peer Q&A slide 27, and speaker notes) and `FlyMate_D4_Presentation_Slides.pdf` preview. Simple flow: logo cover → instructor/team → login → home activities → AI Assistant → user UI screenshots → admin screenshots → use case UML diagram (slide 21) → architecture → ER diagram → advantages & problems solved → future work → live demo video (slide 26) → Peer Q&A Groups 18–22 (slide 27) → thank you (slide 28). Instructor profile/photo on slide 2 is from `https://faculty.nuist.edu.cn/tanling/zh_CN/index.htm`; team photos supplied by the members. Presentation is in English as required by the course.
