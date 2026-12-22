# Modern OTA-Inspired Enhancements — Deals, Price Calendar, Policy Center, Refund & Flight Change

**FlyMate · Topic T-15 · Group 17 · Optional Phase 3 extension**

> **Important:** FlyMate does **not** call any third-party live flight API or scrape external travel websites. Scraping or private endpoints would violate access terms. Instead, this extension implements familiar **modern OTA travel-booking experiences** (popular deals, fare calendar, policy center, refund/change flows) using FlyMate's own local demo catalogue and clearly labelled demonstration data. No real charge, refund or ticket is issued.

## 1. What was added

| Area | Addition |
| --- | --- |
| Landing page | Colourful blue/teal/green/purple/orange high-contrast palette matching the training requirement deck; **Popular flight deals** strips (6 demo routes with lowest sample fare); **Help & Policies** link |
| Flight search | **Price calendar** (next 7 days, lowest demo fare per day, click a date to search); orange **Book** CTA |
| Policy center | New public page `/policies` and API (`policies` table with 5 seeded policies) |
| Refund policy | Cabin-based mock refund fees: First 0%, Business 10%, Premium Economy 20%, Economy 30%; refund reference `RFD-…` |
| Flight change | Confirmed demo bookings can switch to another flight on the same route/currency, up to 2 changes, cabin-based change fee; new page `/bookings/:id/change` |
| Visual design | Requirement-deck-inspired multi-accent contrast: blue `#2363EA`, teal `#14B7A5`, green `#0FBA82`, purple `#8C5BF4`, orange `#F97216`, deep navy text `#10254F`, radial blue/purple/teal/peach background wash, gradient page-title bars, high-contrast tables/cards/buttons |
| Database | 11 application tables total: baseline 8 + `bookings`, `payments` + `policies`; booking columns for refund/change added via schema + migration helper |
| API | 53 total endpoints (baseline 41 + booking extension 5 + policies 2 + deals 1 + price calendar 1 + refund 1 + change options 1 + change 1) |
| Tests | 28 automated tests (8 unit + 20 API suites, 231 assertions) all pass; functional test cases TC-24–TC-26 added (26 total) |

## 2. New and updated endpoints

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| GET | `/api/flights/deals` | Public | Top 6 popular demo routes with lowest sample fare, flight count and earliest sample date |
| GET | `/api/flights/price-calendar?origin=DAC&destination=PEK&from=2026-12-28&days=7` | Traveler/Admin | Daily lowest demo fare for up to 14 days (`available: false` when no demo flights) |
| GET | `/api/policies` | Public | List all policy documents (`refund-policy`, `flight-change-policy`, `baggage-policy`, `booking-payment-policy`, `privacy-security-policy`) |
| GET | `/api/policies/:slug` | Public | Single policy document |
| GET | `/api/bookings/:id/change-options` | Traveler (owner) | Current booking, change policy, remaining changes and up to 12 alternative demo flights on the same route/currency with new total |
| POST | `/api/bookings/:id/change` | Traveler (owner) | `{ newFlightId }` — update booking flight and total, increment change count, record fees |
| POST | `/api/bookings/:id/refund` | Traveler (owner) | Apply cabin-based mock refund to a confirmed booking, mark payment refunded and store `refundRef` |
| POST | `/api/bookings/:id/cancel` | Traveler (owner) | Cancels pending bookings with no fee; confirmed bookings follow the refund policy |

Booking responses now include `refundEstimate`, `refundAmount`, `refundFee`, `refundRef`, `changeCount`, `changeFeeTotal` and `updatedAt`.

## 3. Policy rules (demo)

### Refund (confirmed bookings)
| Cabin | Cancellation fee | Mock refund |
| --- | --- | --- |
| First | 0% | 100% |
| Business | 10% | 90% |
| Premium Economy | 20% | 80% |
| Economy | 30% | 70% |

Example: Economy booking total $680 → fee $204 → mock refund $476 (`RFD-XXXXXXXX`). Pending unpaid bookings are cancelled with no fee.

### Flight change (confirmed bookings)
- Maximum **2** changes per booking; same origin, destination and currency required.
- Change fee by current cabin: **First $0 · Business $20 · Premium Economy $35 · Economy $50**.
- New booking total = new flight base fare × seats + change fee.
- After the change limit, `/change-options` returns `options: []` and further changes return `409 CHANGE_LIMIT_REACHED`.
- All changes are simulated — no real charge or reissued ticket.

## 4. UI pages

| Route | Page | Notes |
| --- | --- | --- |
| `/` (landing) | Deals + Help & Policies link | Deals fetched from public `/api/flights/deals`; click prompts sign-in with quick search stored |
| `/policies` | Policy Center | 5 policy documents with sidebar, colour-coded icons and cabin fee cards |
| `/flights` | Price calendar strip | 7 date cards showing lowest demo fare, clicking a date runs search for that date |
| `/bookings` | My Bookings | Confirmed bookings show **Change flight**, **Request refund** (policy estimate dialog), **View receipt**; cards show refund/change info |
| `/bookings/:id/change` | Change Flight | Alternative flights, fees, new total, policy panel and confirm dialog |
| `/bookings/:id/pay` | Payment/Receipt | Booking confirmed view includes refund estimate and Change flight action |

## 5. Colour system — colourful requirement-deck palette

| Token | Hex | Usage |
| --- | --- | --- |
| Deep navy | `#10254F` | Headings, primary text, gradient start |
| Bright blue | `#2363EA` | Primary buttons/links, active navigation, table header tint |
| Teal | `#14B7A5` | Info highlights, accent bars, gradient stops |
| Green | `#0FBA82` | Success/confirmed states, positive amounts |
| Purple | `#8C5BF4` | Policy/baggage accents, stat cards, gradient accents |
| Orange CTA | `#F97216` / `#E8590C` | Book/Pay secondary CTAs, deals, warnings, price calendar |
| Red | `#EF4444` | Destructive/error states, one dashboard stat |
| Page wash | radial blue → purple → teal → peach on `#F3F7FF` | Soft wavy multi-colour background like the training slides |

Page headers also include a vertical gradient accent bar (blue → teal → purple), and policy/booking/expense cards use distinct colour-coded top borders and tinted backgrounds.

Implemented in `frontend/src/theme.js` and `frontend/src/index.css`; the previous navy/violet palette was replaced across all pages with blue/cyan/orange equivalents.

## 6. Tests & screenshots

- Unit tests `UT-07` (refund calculation) and `UT-08` (change fee/total/limit) added.
- API tests `TC-24` (policies, deals, price calendar), `TC-25` (refund policy), `TC-26` (flight change policy) added.
- Updated D-3 report reflects 28 automated tests and 26 functional test cases.
- New screenshots: `docs/screenshots/15_policies.jpeg`, `17_change_flight.jpeg`; refreshed all app screens with the new blue/teal/green/purple/orange requirement-deck palette (`01` … `17`).
- Run: `cd backend && npm test` → 28 passing.
