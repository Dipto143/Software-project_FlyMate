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
