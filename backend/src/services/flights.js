import { deriveDurationMinutes } from '../utils/validation.js';

export const FLIGHT_SELECT = `
  SELECT f.id, f.flight_number, f.departure_at, f.arrival_at, f.cabin_class, f.base_fare, f.currency,
         f.transit_airport_id, f.layover_minutes,
         al.id AS airline_id, al.code AS airline_code, al.name AS airline_name,
         o.id AS origin_id, o.iata_code AS origin_iata, o.name AS origin_name, o.city AS origin_city, o.country AS origin_country,
         d.id AS destination_id, d.iata_code AS destination_iata, d.name AS destination_name, d.city AS destination_city, d.country AS destination_country,
         t.id AS transit_id, t.iata_code AS transit_iata, t.name AS transit_name, t.city AS transit_city, t.country AS transit_country
  FROM flights f
  JOIN airlines al ON al.id = f.airline_id
  JOIN airports o ON o.id = f.origin_airport_id
  JOIN airports d ON d.id = f.destination_airport_id
  LEFT JOIN airports t ON t.id = f.transit_airport_id
`;

export function mapFlight(row) {
  return {
    id: row.id,
    airline: { id: row.airline_id, code: row.airline_code, name: row.airline_name },
    flightNumber: row.flight_number,
    origin: { id: row.origin_id, iataCode: row.origin_iata, name: row.origin_name, city: row.origin_city, country: row.origin_country },
    destination: { id: row.destination_id, iataCode: row.destination_iata, name: row.destination_name, city: row.destination_city, country: row.destination_country },
    departureAt: row.departure_at,
    arrivalAt: row.arrival_at,
    durationMinutes: deriveDurationMinutes(row.departure_at, row.arrival_at),
    cabinClass: row.cabin_class,
    baseFare: Number(row.base_fare),
    currency: row.currency,
    transit: row.transit_airport_id ? {
      airport: { id: row.transit_id, iataCode: row.transit_iata, name: row.transit_name, city: row.transit_city, country: row.transit_country },
      layoverMinutes: row.layover_minutes,
    } : null,
  };
}

export function mapUser(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    status: row.status,
    createdAt: row.created_at,
  };
}

export function mapTrip(row) {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    destination: row.destination,
    startDate: row.start_date,
    endDate: row.end_date,
    plannedBudget: Number(row.planned_budget),
    currency: row.currency,
  };
}

export function mapActivity(row) {
  return {
    id: row.id,
    tripId: row.trip_id,
    title: row.title,
    activityDate: row.activity_date,
    startTime: row.start_time,
    location: row.location,
    notes: row.notes,
  };
}

export function mapExpense(row) {
  return {
    id: row.id,
    tripId: row.trip_id,
    category: row.category,
    description: row.description,
    amount: Number(row.amount),
    expenseDate: row.expense_date,
  };
}

export function fetchFlightById(db, id) {
  const row = db.prepare(`${FLIGHT_SELECT} WHERE f.id = ?`).get(id);
  return row ? mapFlight(row) : null;
}

export function fetchFlightsByIds(db, ids) {
  return ids.map((id) => fetchFlightById(db, id));
}
