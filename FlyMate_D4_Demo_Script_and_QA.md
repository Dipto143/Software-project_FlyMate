# FlyMate — D-4 Presentation: Demo Script, Speaker Notes & Q&A Prep

**Course:** Software Project Development Training
**Topic:** T-15 — Flight & Travel Planning Assistant · **Group:** 17 · **Date:** 23 December 2026
**Instructor:** Prof. Tan Ling (谈玲), Professor · Supervisor of Doctorate Candidates, NUIST
**Team:** Abrar Abdullah (202353080124) · MONDOL DIPTO (202353080143) · Mahamud Nadem (202353080023) · Sagor Anup Chandra (202353080061)
**Slides:** `FlyMate_D4_Presentation_Slides.pptx` — 15 main slides + 4 backup slides (19 total, 16:9, English, speaker notes on every slide)
**PDF preview:** `FlyMate_D4_Presentation_Slides.pdf`

---

## 1. Before the defense (5-minute checklist)

```bash
# 1. Clean deterministic state (4 users, 24 airlines, 86 airports, 500 flights incl. 6 transit,
#    3 trips, 4 activities, 6 expenses, 4 saved flights, 1 confirmed booking, 5 policies)
cd backend && npm install && npm run seed

# 2. Start backend API (port 5050; macOS AirPlay occupies 5000)
npm start                       # http://localhost:5050 · Swagger http://localhost:5050/api/docs

# 3. Start frontend (second terminal)
cd frontend && npm run dev      # http://127.0.0.1:5173  (open Chrome at 1280 px+ width)

# 4. Optional pre-check
cd backend && npm test          # 33/33 tests pass · 286 assertions
cd frontend && npm run build    # production build succeeds
```

| Role | Email | Password |
| --- | --- | --- |
| Traveler (MONDOL DIPTO) | `dipto@example.com` | `Traveler123` |
| Administrator | `admin@flymate.com` | `Admin123!` |
| Blocked test account | `blocked@example.com` | `Traveler123` |

- Open the PPTX in slideshow mode; keep the PDF preview and backup slides ready.
- Use **Ctrl + Shift + R** after any restart to bypass browser cache.
- Demo data are locally seeded/curated planning estimates — not live airline/hotel inventory; booking/payment stores only reference labels (`TXN-…`, `RFD-…`) and no real charge/ticket is issued.

---

## 2. 10-minute live demo runbook

| Time | Screen / action | What to say / expected result | Fallback if something fails |
| --- | --- | --- | --- |
| **0:00–1:00** | Landing page → **Welcome To FlyMate** popup (2 s) → auto-dismiss, scroll to login + pulse; click **White / Dark**; try wrong login → error; login Traveler | “The colourful landing has an animated travel theme; a 2-second welcome popup moves focus to sign-in. White/Dark mode is persisted. Invalid credentials are rejected cleanly.” | If popup already dismissed, reload `/login`; screenshots: `docs/screenshots/01_landing_login.jpeg`, demo v4 |
| **1:00–3:00** | Home top → **AI Travel Assistant**: From DAC, To PEK, date 2026-12-28, 5 days, budget 1500, 1 traveler, Culture+Food → **✨ Plan my trip with AI** → show plan; choose alternate flight **MU564 (1 stop via PVG, 2h 5m)** → **Use this flight** → show layover banner/guide → scroll to transit guide; click **＋ Add plan to My Trips** | “Budget, time and date become a flight, hotel, areas, budget breakdown, tips and a 5-day itinerary. Switching to a transit flight re-plans and adds Shanghai layover guidance. One click saves the trip with 12 activities.” | If UI state is stuck, run `POST /api/assistant/plan` in Swagger; use Backup 3/4 and screenshots `ai_transit_plan.jpeg` |
| **3:00–4:30** | Trips → select **Winter in Beijing** (or saved 5-day Beijing trip) → **Stay & Explore — auto suggestions** → click **+ Add to itinerary** on a hotel/area (shows Added ✓ + alert); show budget cards, itinerary timeline; open Expenses page | “Trips page auto-suggests destination hotels and areas, and any suggestion can be added directly to the itinerary. Budget cards update from real expenses (seed: $620 of $1,500, $880 left).” | `Reseed` if counts differ: `cd backend && npm run seed`; screenshots `trips_guide.jpeg` |
| **4:30–6:30** | Search Flights → show **Round trip** toggle + return date validation (invalid earlier date → inline alert, then valid) → search DAC→PEK 2026-12-28 → searchable airports, swap, 7-day price calendar, filters (Airline/Cabin/Max fare), sort, pagination → **Stay & Explore** guide below results; tick 2 compare → **Compare selected** → save a flight | “One-way and round-trip searches validate return date, support searchable 86 airports, swap, calendar, filters, smart fallback and side-by-side compare with currency notice. Transit results show ‘1 stop · via … ’ with a Layover guide button.” | Use saved docs screenshots 02/03; backend `/api/flights` in Swagger |
| **6:30–8:00** | Search results → **Book** on a flight (or `/bookings/new?flightId=…`) → passenger/passport/expiry/nationality, seats 1–4 → **Continue to payment** → pay → receipt with reference/TXN; My Bookings → request refund/change demo; Policies page | “Passport expiry must be on/after departure; total = fare × seats. Payment/receipt, refund fee by cabin and max-2 flight change rules are enforced. No real charge or ticket is issued.” | Use docs screenshots 12/13/14/17; Swagger `/api/bookings` |
| **8:00–9:00** | Profile → photo upload/remove, Settings (Language/Country/Currency) → save; Help & Policies; top bar White/Dark toggle | “Profile photo is cropped square and synced to the top bar; settings persist per account. Five policy documents are readable in both themes.” | docs screenshots 07/15 + D4 source screenshots |
| **9:00–10:00** | Logout → login **admin@flymate.com / Admin123!** → `/admin` stats → `/admin/flights` CRUD table/form → `/admin/catalogue` Airlines 24 / Airports 86 → `/admin/users` block/unblock (don't block self) | “Admin gets role-guarded dashboard stats, flight/airline/airport CRUD with referential delete guards, and user block/unblock.” | docs screenshots 08/09/10/11; backup slide B1 |
| **10:00+** | Stop demo → slides 13–15 → **5-minute Q&A** using Backup B1–B4 | Summary: 33/33 tests, 34 functional cases, 16 browser flows, 4 defects fixed; challenges & team contributions; thank you. | If time runs short, jump to slide 13 (testing) and slide 15 (team) |

**Opening line (15 s):** “Good morning. We are Group 17 presenting FlyMate, a Smart Flight and Travel Planning Assistant. Our instructor is Prof. Tan Ling. I’ll show the problem, our solution, architecture, a live demo and the test evidence.”

**Closing line (10 s):** “FlyMate turns budgets, dates and time into complete, affordable travel plans — including stays, interesting areas and layover guidance. Thank you; we welcome your questions.”

---

## 3. Speaker notes per slide (also embedded in the PPTX)

1. **Title** — FlyMate, T-15, Group 17, instructor Prof. Tan Ling; 10-min story + live demo + Q&A.
2. **Course Instructor & Team** — Prof. Tan Ling (Professor, Supervisor of Doctorate Candidates, School of Computer Science and Software, NUIST; AI, intelligent IoT, computer vision, deep learning, meteorological big data). Four members + photos + individual roles.
3. **Agenda** — 8 parts; at-a-glance stats 55 APIs, 11 tables 3NF, 16 pages/19 routes, 33/33 tests, 34 functional cases, 4/4 defects fixed.
4. **Problem** — fragmented flight search, budget uncertainty, stays/areas afterthought, layover blind spot; focus on Dhaka ↔ Chinese university city routes and budget travelers.
5. **Solution** — six capabilities: smart search/compare, trips/budget, booking/payment/refund/change, AI Travel Assistant, Stay & Explore + layover guide, admin & trust.
6. **Architecture** — React SPA → Express REST API → SQLite; Vite `/api` proxy; JWT/bcrypt; global error handler; 50 protected / 5 public operations.
7. **Database & API** — 11 tables (8 baseline + bookings/payments/policies extension), 3NF, FKs ON, CHECK/UNIQUE, 11 indexes, 5 triggers, migrations; 55 REST operations over 41 paths, Swagger UI.
8. **Tech stack** — React 18, Vite, MUI 6, Router, Axios interceptors; Node 20, Express, JWT, bcryptjs, Zod, Swagger; SQLite better-sqlite3 — SQL DDL, prepared statements + mappers (no ORM); Git 52 commits + v1.0-test; Vitest/Supertest.
9. **Roles & journey** — Traveler 8-step loop; Admin control centre; RBAC + ownership checks; 50 protected vs 5 public.
10. **AI Travel Assistant** — inputs (origin, optional destination/auto, date, days, budget, travelers, interests); deterministic planner steps; budget breakdown/hotel/areas/itinerary/tips; no external AI key/API; USD estimates only; re-plan around any flight.
11. **Stay & Explore + Transit** — 24 curated cities + fallback; 4 hotel tiers, 5 areas with cost/duration/best time; transit flights add layover advice, airport hotels with day-use & overnight rates, capsule/lounge and short areas; Add to itinerary on Trips page.
12. **Live demo** — 10-min storyboard (timings above); reset with `npm run seed`.
13. **Testing & quality** — 33/33 automated tests (286 assertions), 34/34 functional cases, 16/16 browser flows, 3.0 ms avg search; 4 defects P4-01…P4-04 found & fixed with regression; integrity ok/zero console errors.
14. **Challenges & solutions** — port 5050, fallback search, round-trip date alignment, dark-mode contrast, Phase 4 planner defects, FK/constraint integrity.
15. **Team contribution & thanks** — four roles and deliverables; 52 commits, v1.0-test tag, D-1…D-4; thank you / questions; 5-min Q&A.

**Backup slides**
- **B1** — 55 REST operations by module, access, security checks, response envelopes.
- **B2** — 11-table schema details, constraints, triggers, indexes, integrity.
- **B3** — Test execution commands, UT-01…UT-08, defect log, freeze checklist.
- **B4** — Q&A short answers, run/setup commands, demo accounts, honest limitations & future work.

---

## 4. Anticipated Q&A (quick answers)

**Q: Why React + Express + SQLite? Did you follow the allowed stack?**
A: Yes — React 18, MUI 6, Axios, Vite/Router; Express 4 with JWT/bcrypt/Zod; SQLite 3 via better-sqlite3. These are allowed course stack choices, fully separated SPA + REST API (no server-side templates), with 55 documented Swagger operations.

**Q: Did you use an ORM?**
A: No ORM library. We use `database/schema.sql` DDL, parameterised better-sqlite3 statements and explicit mapper functions (`mapFlight`, `mapTrip`, `mapUser`). FKs, CHECK/UNIQUE constraints, indexes, triggers and additive `ensureMigrations()` are explicit in SQL.

**Q: How does the AI Assistant work without an LLM or API key?**
A: A deterministic local planner. It queries USD-priced flight rows for route/date (±7 days fallback), scores destinations by budget/interest fit, chooses the flight (cheapest/direct-preference, or the selected flightId), allocates budget for flight/stay/food/local transport/activities, picks the best hotel tier and matching areas, builds a day-by-day itinerary and adds transit guidance if the selected flight has a layover. The output is clearly labelled as indicative USD estimates.

**Q: How does JWT + bcrypt security work?**
A: Register/login validate email/password with Zod; bcryptjs hashes passwords with 10 salt rounds; login compares the hash and signs JWT HS256 with `{sub, role}` expiring in 8 hours. `authRequired` verifies the Bearer token, reloads the user and rejects blocked accounts; `requireRole('admin')` plus per-resource ownership checks enforce RBAC. Password hashes are never returned.

**Q: How do bookings/refunds/flight changes work — is any real payment involved?**
A: No real payment gateway or ticket. Payment method is stored as a label (card/bKash/PayPal/bank transfer), a transaction reference like `TXN-…` is generated, failed attempts are kept for retry, and refunds create `RFD-…` references with cabin fees (First 0%, Business 10%, Premium Economy 20%, Economy 30% fee). Flight changes allow max 2, same route/currency, fees First $0 / Business $20 / Premium Economy $35 / Economy $50.

**Q: Where does the transit / layover data come from?**
A: `flights` has optional `transit_airport_id`, `layover_minutes` columns and CHECK constraints; 6 seeded flights have a transit (MU564 via PVG, CA102 via CTU, MU215 via PVG, MU2030 via KMG, CZ8318 via CAN, MU2824 via PVG). `mapFlight` returns a `transit` object; search shows a 1-stop chip and Layover guide; the same `GET /api/travel-guide?destination=&transit=&layover=` returns transit hotels/areas/tips.

**Q: What testing did you do?**
A: Phase 4: 33/33 automated tests pass — 8 unit tests (34 assertions) + 25 API suites (252 assertions) = 286 assertions; 34/34 functional cases; 16/16 headless-Chrome E2E flows; 20/20 search requests ≤ 2 s (avg 3.0 ms, p95 3.6 ms, max 4.2 ms); `PRAGMA integrity_check = ok`, `foreign_key_check` empty. Four defects were found and fixed: P4-01 transit equal to destination, P4-02 unknown flightId ignored, P4-03 non-USD fare in USD planner, P4-04 string loading prop causing an invalid disabled warning. All have regression tests and retests.

**Q: Why does D-2 say 53 endpoints while Swagger shows 55?**
A: D-2 v1.1 was signed off at Phase 3 with 53 operations. The AI Travel Assistant and travel guide endpoints (2) and flight transit columns were added after that; README and Swagger UI reflect the final 55. D-2 remains the design baseline document.

**Q: Known limitations / future work?**
A: Data is locally seeded/curated estimates (no live airline/hotel inventory), no FX conversion (USD planning only), no real payment gateway/card storage/ticket issuance, desktop-first 1280 px target (mobile <960 px needs more work), no ORM/cloud deployment yet. Future: cloud deployment, real provider/gateway integration with compliance, PWA/mobile polish, accessibility audit, refresh-token/denylist. Also GitHub push needs owner authentication / upload; local commits + `v1.0-test` tag are ready.

**Q: How did each member contribute?**
A: Abrar — requirements traceability, documentation/design review, test plan & D-3 review, defect triage. MONDOL DIPTO — testing/repository/integration, AI/transit/UX features, browser E2E & fixes, release docs. Mahamud — database/schema/seed, REST APIs/auth/validation/error handling, P4-01…03 backend fixes. Sagor — React SPA/theme/components, all traveler/admin pages & AI panel, P4-04 UI fix. All four can explain DB, API and frontend flow.

---

## 5. Troubleshooting during live defense

- **Port 5050 in use / API not starting:** `pkill -f "node src/server.js"; cd backend && npm start` (avoid port 5000 — macOS AirPlay uses it).
- **No flights or unexpected demo state:** `cd backend && npm run seed` then refresh browser; seed resets 500 flights, 3 trips, 1 confirmed booking, 5 policies, 4 users.
- **Frontend stale:** Ctrl + Shift + R; ensure `cd frontend && npm run dev` is running on 127.0.0.1:5173.
- **Popup obstructing screen:** wait 2 seconds or click/Esc; it auto-scrolls and highlights login.
- **Live demo failure fallback:** show backup slides (`B1`–`B4`) and screenshots already embedded; state the API evidence from Swagger `/api/docs` and `npm test` output.
