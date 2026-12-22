# Demo Booking & Mock Payment — Optional Phase 3 Extension

**FlyMate · Topic T-15 · Group 17**

> **Important:** This module is a **demonstration only**. No real payment gateway is called, no card/bank credentials are collected, no money is transferred and no airline ticket is issued. Real ticket purchase, payment and booking reservations were declared **out of scope** in the D-1 SRS baseline (Section 1.3); this addendum documents an optional extension added after the baseline for demonstration and bonus-credit consideration.

## 1. What was added

| Area | Addition |
| --- | --- |
| Database | `bookings` and `payments` tables (10 application tables total: 8 baseline + 2 extension) |
| Backend | `backend/src/routes/bookings.js`, mounted at `/api/bookings`; flight deletion also restricted when referenced by bookings |
| Frontend | `BookingPage` (`/bookings/new?flightId=…`, `/bookings/:id/pay`) and `MyBookingsPage` (`/bookings`); **Book** buttons on flight search, comparison and saved-flight pages; **My Bookings** sidebar entry |
| Seed data | One confirmed demo booking `FM-DEMO01` with mock payment `PAY-DEMO01` for traveler `MONDOL DIPTO` |
| Tests | API test suite `TC-21` / `TC-22` (booking creation, ownership, failed payment, success, duplicate pay, cancel/refund, validation, flight deletion restriction) and UI verification `TC-23` |
| Screenshots | `docs/screenshots/12_my_bookings.jpeg`, `13_booking_form.jpeg`, `14_mock_payment.jpeg` |

## 2. Database extension

```sql
bookings (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  booking_ref    TEXT NOT NULL UNIQUE,        -- e.g. FM-4E8C79DD
  user_id        INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  flight_id      INTEGER NOT NULL REFERENCES flights(id) ON DELETE RESTRICT,
  passenger_name TEXT NOT NULL,
  passport_number TEXT NOT NULL,
  passport_expiry TEXT NOT NULL,
  nationality TEXT NOT NULL,
  seats          INTEGER NOT NULL CHECK (seats BETWEEN 1 AND 4),
  total_amount   NUMERIC NOT NULL CHECK (total_amount >= 0),
  currency       TEXT NOT NULL,
  status         TEXT NOT NULL CHECK (status IN ('pending_payment','confirmed','cancelled')),
  created_at     TEXT NOT NULL
)

payments (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  payment_ref     TEXT NOT NULL UNIQUE,       -- PAY-XXXXXXXX
  booking_id      INTEGER NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  amount          NUMERIC NOT NULL CHECK (amount >= 0),
  currency        TEXT NOT NULL,
  method          TEXT NOT NULL CHECK (method IN ('card','bkash','paypal','bank_transfer')),
  status          TEXT NOT NULL CHECK (status IN ('paid','failed','refunded')),
  transaction_ref TEXT NOT NULL,              -- MOCK-XXXXXXXX or FAILED-MOCK-XXXXXXXX
  paid_at         TEXT,
  created_at      TEXT NOT NULL
)
```

Relationships: `users 1—N bookings`, `flights 1—N bookings` (restricted delete), `bookings 1—N payments` (retry history, latest payment shown).

## 3. API endpoints (JWT Traveler, owner only)

| Method | Path | Request | Success response | Errors |
| --- | --- | --- | --- | --- |
| GET | `/api/bookings` | — | `200 { data: [Booking] }` newest first; each includes flight + latest payment + payment history | 401 |
| POST | `/api/bookings` | `{ flightId, passengerName, passportNumber, passportExpiry, nationality, seats }` (seats 1–4; passport expiry must be on/after departure) | `201 { booking }` with `bookingRef`, `totalAmount = baseFare × seats`, status `pending_payment` | 400, 401, 404 |
| GET | `/api/bookings/:id` | — | `200 { booking }` | 401, 403 foreign owner, 404 |
| POST | `/api/bookings/:id/pay` | `{ method: "card" \| "bkash" \| "paypal" \| "bank_transfer", simulateFailure?: boolean }` | `200 { booking, payment }` — booking `confirmed`, payment `paid`, `transactionRef` `MOCK-…` | 400, 401, 402 `PAYMENT_FAILED` (simulated), 403, 404, 409 already paid/cancelled |
| POST | `/api/bookings/:id/cancel` | — | `200 { booking }` — status `cancelled`; paid mock payment becomes `refunded` | 401, 403, 404, 409 already cancelled |

**Demo controls:** `simulateFailure: true` creates a `failed` payment record (HTTP 402) while the booking stays `pending_payment` so the user can retry. No sensitive payment details are accepted or stored.

## 4. UI flow

1. Traveler logs in (`dipto@example.com` / `Traveler123`).
2. In **Search Flights**, **Compare Flights** or **Saved Flights**, click **Book** / **Book (Demo)**.
3. **Book flight (Demo)** (`/bookings/new?flightId=…`): demo notice, flight summary, passenger name prefilled from profile, seat selector 1–4, estimated total (base fare × seats). Continue creates booking (`pending_payment`).
4. **Mock payment (Demo)** (`/bookings/:id/pay`): choose mock method, optional *Simulate failed payment* checkbox, pay button. Success shows **Booking confirmed (Demo)** receipt with booking reference, mock transaction reference and a clear “no real payment/ticket” notice.
5. **My bookings** (`/bookings`): list bookings with status/payment chips, **Pay now (Mock)**, **View receipt**, **Cancel** (confirm dialog; confirmed booking mock payment marked refunded).

## 5. Status lifecycle

```
pending_payment --(mock pay success)--> confirmed --(cancel)--> cancelled
       |                                    payment: paid → refunded
       |--(mock pay failure 402)--> stays pending_payment (payment: failed, retry allowed)
       |--(cancel)--> cancelled
```

## 6. Testing

- `backend/tests/api.test.js`: `TC-21 / TC-22 demo booking and mock payment extension` (2 test suites, 31 assertions) — **pass**.
- Functional test cases `TC-21`–`TC-23` in `FlyMate_D3_Test_Report.docx`: booking creation/validation, mock payment failure/success/cancel-refund, UI booking + payment screens at 1280×900 — **pass**.
- Reseed before demo: `cd backend && npm run seed` (restores clean demo booking `FM-DEMO01`).

## 7. Update — refund & flight-change policy engine

The booking extension now also supports:

- `POST /api/bookings/:id/refund` — confirmed bookings get a cabin-based mock refund: First 0% / Business 10% / Premium Economy 20% / Economy 30% fee; stores `refund_amount`, `refund_fee`, `refund_ref (RFD-…)`, marks the paid mock payment `refunded` and booking `cancelled`.
- `GET /api/bookings/:id/change-options` and `POST /api/bookings/:id/change` — up to 2 changes per confirmed booking, same origin/destination/currency, change fee by cabin: First $0 / Business $20 / Premium Economy $35 / Economy $50; `newTotal = newFlight.baseFare × seats + changeFee`; stores `change_count`, `change_fee_total`, `updated_at`.
- Additional columns are created by `database/schema.sql` and back-filled for existing databases by `ensureMigrations()` in `backend/src/db.js`.
- UI: `/bookings/:id/change` (Change Flight page), refund/change actions on `/bookings` and confirmed receipt, plus new Policy Center `/policies`.

Full details, new OTA-inspired features and the refreshed blue/cyan/orange theme are documented in `docs/OTA_INSPIRED_FEATURES.md`.
