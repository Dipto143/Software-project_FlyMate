-- FlyMate — Database Schema (SQLite, 3NF)
-- Topic T-15 · Group 17 · D-2 System Design
-- SQLite uses ISO-8601 TEXT timestamps (UTC) and NUMERIC amounts.
-- Foreign keys are enforced per connection; run PRAGMA foreign_keys = ON on every connection.

PRAGMA foreign_keys = ON;

-- ------------------------------------------------------------
-- Account and flight catalogue
-- ------------------------------------------------------------

CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  name          TEXT    NOT NULL CHECK (length(trim(name)) BETWEEN 1 AND 100),
  email         TEXT    NOT NULL UNIQUE COLLATE NOCASE
                        CHECK (length(email) <= 254 AND email LIKE '%_@_%._%'),
  password_hash TEXT    NOT NULL CHECK (length(password_hash) >= 20),
  role          TEXT    NOT NULL DEFAULT 'traveler'
                        CHECK (role IN ('traveler', 'admin')),
  status        TEXT    NOT NULL DEFAULT 'active'
                        CHECK (status IN ('active', 'blocked')),
  created_at    TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS airlines (
  id    INTEGER PRIMARY KEY AUTOINCREMENT,
  code  TEXT    NOT NULL UNIQUE CHECK (length(code) BETWEEN 2 AND 3),
  name  TEXT    NOT NULL CHECK (length(trim(name)) BETWEEN 1 AND 100)
);

CREATE TABLE IF NOT EXISTS airports (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  iata_code  TEXT    NOT NULL UNIQUE CHECK (length(iata_code) = 3),
  name       TEXT    NOT NULL CHECK (length(trim(name)) BETWEEN 1 AND 150),
  city       TEXT    NOT NULL CHECK (length(trim(city)) BETWEEN 1 AND 100),
  country    TEXT    NOT NULL CHECK (length(trim(country)) BETWEEN 1 AND 100),
  timezone   TEXT    NOT NULL CHECK (length(trim(timezone)) BETWEEN 1 AND 64)
);

CREATE TABLE IF NOT EXISTS flights (
  id                   INTEGER PRIMARY KEY AUTOINCREMENT,
  airline_id           INTEGER NOT NULL REFERENCES airlines(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  origin_airport_id    INTEGER NOT NULL REFERENCES airports(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  destination_airport_id INTEGER NOT NULL REFERENCES airports(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  transit_airport_id   INTEGER REFERENCES airports(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  layover_minutes      INTEGER CHECK (layover_minutes IS NULL OR layover_minutes BETWEEN 30 AND 1440),
  flight_number        TEXT    NOT NULL CHECK (length(trim(flight_number)) BETWEEN 2 AND 12),
  departure_at         TEXT    NOT NULL CHECK (departure_at GLOB '????-??-??T??:??*'),
  arrival_at           TEXT    NOT NULL CHECK (arrival_at GLOB '????-??-??T??:??*'),
  cabin_class          TEXT    NOT NULL
                               CHECK (cabin_class IN ('Economy', 'Premium Economy', 'Business', 'First')),
  base_fare            NUMERIC NOT NULL CHECK (base_fare >= 0),
  currency             TEXT    NOT NULL DEFAULT 'USD' CHECK (length(currency) = 3),
  CHECK (origin_airport_id <> destination_airport_id),
  CHECK (arrival_at > departure_at),
  CHECK (transit_airport_id IS NULL OR (transit_airport_id <> origin_airport_id AND transit_airport_id <> destination_airport_id)),
  CHECK ((transit_airport_id IS NULL AND layover_minutes IS NULL) OR (transit_airport_id IS NOT NULL AND layover_minutes IS NOT NULL)),
  UNIQUE (airline_id, flight_number, departure_at)
);

-- ------------------------------------------------------------
-- Personal travel planning
-- ------------------------------------------------------------

CREATE TABLE IF NOT EXISTS trips (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id        INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE,
  title          TEXT    NOT NULL CHECK (length(trim(title)) BETWEEN 1 AND 120),
  destination    TEXT    NOT NULL CHECK (length(trim(destination)) BETWEEN 1 AND 150),
  start_date     TEXT    NOT NULL CHECK (start_date GLOB '????-??-??'),
  end_date       TEXT    NOT NULL CHECK (end_date GLOB '????-??-??'),
  planned_budget NUMERIC NOT NULL DEFAULT 0 CHECK (planned_budget >= 0),
  currency       TEXT    NOT NULL DEFAULT 'USD' CHECK (length(currency) = 3),
  CHECK (end_date >= start_date)
);

CREATE TABLE IF NOT EXISTS trip_activities (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  trip_id       INTEGER NOT NULL REFERENCES trips(id) ON DELETE CASCADE ON UPDATE CASCADE,
  title         TEXT    NOT NULL CHECK (length(trim(title)) BETWEEN 1 AND 120),
  activity_date TEXT    NOT NULL CHECK (activity_date GLOB '????-??-??'),
  start_time    TEXT    CHECK (start_time IS NULL OR start_time GLOB '??:??*'),
  location      TEXT,
  notes         TEXT
);

CREATE TABLE IF NOT EXISTS expenses (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  trip_id      INTEGER NOT NULL REFERENCES trips(id) ON DELETE CASCADE ON UPDATE CASCADE,
  category     TEXT    NOT NULL CHECK (length(trim(category)) BETWEEN 1 AND 40),
  description  TEXT    NOT NULL CHECK (length(trim(description)) BETWEEN 1 AND 160),
  amount       NUMERIC NOT NULL CHECK (amount >= 0),
  expense_date TEXT    NOT NULL CHECK (expense_date GLOB '????-??-??')
);

CREATE TABLE IF NOT EXISTS saved_flights (
  user_id   INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE,
  flight_id INTEGER NOT NULL REFERENCES flights(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  saved_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  PRIMARY KEY (user_id, flight_id)
);

-- ------------------------------------------------------------
-- Indexes for search, filters, ownership checks and joins
-- ------------------------------------------------------------

CREATE INDEX IF NOT EXISTS idx_flights_route_date
  ON flights (origin_airport_id, destination_airport_id, departure_at);
CREATE INDEX IF NOT EXISTS idx_flights_airline ON flights (airline_id);
CREATE INDEX IF NOT EXISTS idx_flights_destination ON flights (destination_airport_id);
CREATE INDEX IF NOT EXISTS idx_flights_cabin_fare ON flights (cabin_class, base_fare);
CREATE INDEX IF NOT EXISTS idx_trips_user ON trips (user_id);
CREATE INDEX IF NOT EXISTS idx_activities_trip_date ON trip_activities (trip_id, activity_date);
CREATE INDEX IF NOT EXISTS idx_expenses_trip_date ON expenses (trip_id, expense_date);
CREATE INDEX IF NOT EXISTS idx_saved_flights_flight ON saved_flights (flight_id);

-- ------------------------------------------------------------
-- Date-range integrity triggers (SQLite cannot use subqueries in CHECK)
-- Activities and expenses must fall inside the owning trip's date range.
-- ------------------------------------------------------------

CREATE TRIGGER IF NOT EXISTS trg_activity_date_insert
BEFORE INSERT ON trip_activities
FOR EACH ROW
WHEN NEW.activity_date < (SELECT start_date FROM trips WHERE id = NEW.trip_id)
  OR NEW.activity_date > (SELECT end_date FROM trips WHERE id = NEW.trip_id)
BEGIN
  SELECT RAISE(ABORT, 'activity_date must fall within the trip date range');
END;

CREATE TRIGGER IF NOT EXISTS trg_activity_date_update
BEFORE UPDATE OF activity_date, trip_id ON trip_activities
FOR EACH ROW
WHEN NEW.activity_date < (SELECT start_date FROM trips WHERE id = NEW.trip_id)
  OR NEW.activity_date > (SELECT end_date FROM trips WHERE id = NEW.trip_id)
BEGIN
  SELECT RAISE(ABORT, 'activity_date must fall within the trip date range');
END;

CREATE TRIGGER IF NOT EXISTS trg_expense_date_insert
BEFORE INSERT ON expenses
FOR EACH ROW
WHEN NEW.expense_date < (SELECT start_date FROM trips WHERE id = NEW.trip_id)
  OR NEW.expense_date > (SELECT end_date FROM trips WHERE id = NEW.trip_id)
BEGIN
  SELECT RAISE(ABORT, 'expense_date must fall within the trip date range');
END;

CREATE TRIGGER IF NOT EXISTS trg_expense_date_update
BEFORE UPDATE OF expense_date, trip_id ON expenses
FOR EACH ROW
WHEN NEW.expense_date < (SELECT start_date FROM trips WHERE id = NEW.trip_id)
  OR NEW.expense_date > (SELECT end_date FROM trips WHERE id = NEW.trip_id)
BEGIN
  SELECT RAISE(ABORT, 'expense_date must fall within the trip date range');
END;

-- Trips start/end date updates that conflict with existing activities/expenses
CREATE TRIGGER IF NOT EXISTS trg_trip_dates_update
BEFORE UPDATE OF start_date, end_date ON trips
FOR EACH ROW
WHEN EXISTS (SELECT 1 FROM trip_activities WHERE trip_id = NEW.id
             AND (activity_date < NEW.start_date OR activity_date > NEW.end_date))
  OR EXISTS (SELECT 1 FROM expenses WHERE trip_id = NEW.id
             AND (expense_date < NEW.start_date OR expense_date > NEW.end_date))
BEGIN
  SELECT RAISE(ABORT, 'trip date range conflicts with existing activities or expenses');
END;

-- ------------------------------------------------------------
-- OPTIONAL PHASE 3 EXTENSION: demo booking and mock payment
-- No real payment is processed and no real ticket is issued.
-- ------------------------------------------------------------

CREATE TABLE IF NOT EXISTS bookings (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  booking_ref    TEXT    NOT NULL UNIQUE,
  user_id        INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE,
  flight_id      INTEGER NOT NULL REFERENCES flights(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  passenger_name TEXT    NOT NULL CHECK (length(trim(passenger_name)) BETWEEN 1 AND 120),
  passport_number TEXT   NOT NULL CHECK (length(passport_number) BETWEEN 5 AND 20),
  passport_expiry TEXT   NOT NULL CHECK (passport_expiry GLOB '????-??-??'),
  nationality    TEXT    NOT NULL CHECK (length(trim(nationality)) BETWEEN 2 AND 60),
  seats          INTEGER NOT NULL CHECK (seats BETWEEN 1 AND 4),
  total_amount   NUMERIC NOT NULL CHECK (total_amount >= 0),
  currency       TEXT    NOT NULL CHECK (length(currency) = 3),
  status         TEXT    NOT NULL DEFAULT 'pending_payment'
                         CHECK (status IN ('pending_payment', 'confirmed', 'cancelled')),
  refund_amount  NUMERIC,
  refund_fee     NUMERIC,
  refund_ref     TEXT,
  change_count   INTEGER NOT NULL DEFAULT 0,
  change_fee_total NUMERIC NOT NULL DEFAULT 0,
  updated_at     TEXT,
  created_at     TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS payments (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  payment_ref     TEXT    NOT NULL UNIQUE,
  booking_id      INTEGER NOT NULL REFERENCES bookings(id) ON DELETE CASCADE ON UPDATE CASCADE,
  amount          NUMERIC NOT NULL CHECK (amount >= 0),
  currency        TEXT    NOT NULL CHECK (length(currency) = 3),
  method          TEXT    NOT NULL CHECK (method IN ('card', 'bkash', 'paypal', 'bank_transfer')),
  status          TEXT    NOT NULL CHECK (status IN ('paid', 'failed', 'refunded')),
  transaction_ref TEXT    NOT NULL,
  paid_at         TEXT,
  created_at      TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_bookings_user ON bookings (user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_flight ON bookings (flight_id);
CREATE INDEX IF NOT EXISTS idx_payments_booking ON payments (booking_id);


-- ------------------------------------------------------------
-- Policy center (Trip.com-inspired demo policy content)
-- ------------------------------------------------------------

CREATE TABLE IF NOT EXISTS policies (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  slug       TEXT    NOT NULL UNIQUE,
  title      TEXT    NOT NULL,
  summary    TEXT    NOT NULL,
  content    TEXT    NOT NULL,
  updated_at TEXT    NOT NULL
);
