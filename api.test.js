import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { openDb, initSchema } from '../src/db.js';
import { seedDatabase } from '../src/seed.js';
import { createApp } from '../src/app.js';
import { config } from '../src/config.js';

let db;
let app;
let adminToken;
let demoToken;
let blockedTokenMaybe;

const auth = (token) => ({ Authorization: `Bearer ${token}` });

async function login(email, password) {
  const res = await request(app).post('/api/auth/login').send({ email, password });
  return res;
}

beforeAll(async () => {
  db = openDb(':memory:');
  initSchema(db);
  seedDatabase(db);
  app = createApp(db, { corsOrigin: '*' });
  const admin = await login(config.adminEmail, config.adminPassword);
  adminToken = admin.body.token;
  const demo = await login(config.demoEmail, config.demoPassword);
  demoToken = demo.body.token;
});

describe('TC-01 registration', () => {
  it('creates a Traveler account and rejects duplicate email', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: 'New Traveler', email: 'new.traveler@example.com', password: 'NewPass123' });
    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe('traveler');
    expect(res.body.user).not.toHaveProperty('password_hash');
    const dup = await request(app).post('/api/auth/register').send({ name: 'Duplicate', email: 'new.traveler@example.com', password: 'NewPass123' });
    expect(dup.status).toBe(409);
    const weak = await request(app).post('/api/auth/register').send({ name: 'Weak', email: 'weak@example.com', password: 'abc' });
    expect(weak.status).toBe(400);
  });
});

describe('TC-02 / TC-03 authentication and logout', () => {
  it('logs in an active user, rejects wrong password and blocked account', async () => {
    const ok = await login(config.demoEmail, config.demoPassword);
    expect(ok.status).toBe(200);
    expect(ok.body.token).toBeTruthy();
    const wrong = await login(config.demoEmail, 'WrongPass123');
    expect(wrong.status).toBe(401);
    const blocked = await login('blocked@example.com', config.demoPassword);
    expect(blocked.status).toBe(403);
  });

  it('rejects missing token and allows logout/me with valid token', async () => {
    const noToken = await request(app).get('/api/trips');
    expect(noToken.status).toBe(401);
    const me = await request(app).get('/api/auth/me').set(auth(demoToken));
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe(config.demoEmail);
    const logout = await request(app).post('/api/auth/logout').set(auth(demoToken));
    expect(logout.status).toBe(204);
  });
});

describe('TC-04 role-based access and ownership', () => {
  it('blocks Traveler from admin APIs and other users\' trips', async () => {
    const adminAttempt = await request(app).get('/api/admin/stats').set(auth(demoToken));
    expect(adminAttempt.status).toBe(403);
    const other = await request(app).post('/api/auth/register').send({ name: 'Other Traveler', email: 'other@example.com', password: 'Other1234' });
    expect(other.status).toBe(201);
    const otherLogin = await login('other@example.com', 'Other1234');
    const otherToken = otherLogin.body.token;
    const tripId = db.prepare('SELECT id FROM trips WHERE user_id = ? LIMIT 1').get(other.body.user.id);
    expect(tripId).toBeUndefined();
    const demoTrip = db.prepare('SELECT id FROM trips LIMIT 1').get();
    const response = await request(app).get(`/api/trips/${demoTrip.id}`).set(auth(otherToken));
    expect(response.status).toBe(403);
    const editAttempt = await request(app).put(`/api/trips/${demoTrip.id}`).set(auth(otherToken)).send({ title: 'Hacked' });
    expect(editAttempt.status).toBe(403);
  });
});

describe('TC-05 / TC-06 flight search, filters and comparison', () => {
  it('searches DAC to PEK on 2026-12-28 and filters by cabin', async () => {
    const res = await request(app).get('/api/flights?origin=DAC&destination=PEK&date=2026-12-28').set(auth(demoToken));
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(5);
    expect(res.body.pagination.total).toBe(5);
    const business = await request(app).get('/api/flights?origin=DAC&destination=PEK&date=2026-12-28&cabinClass=Business').set(auth(demoToken));
    expect(business.body.data.length).toBe(1);
    expect(business.body.data[0].flightNumber).toBe('BG087');
    const none = await request(app).get('/api/flights?origin=DAC&destination=PEK&date=2027-01-01').set(auth(demoToken));
    expect(none.body.data.length).toBe(0);
    const badDate = await request(app).get('/api/flights?date=bad').set(auth(demoToken));
    expect(badDate.status).toBe(400);
    // Popular Dhaka -> Nanjing route seeded for the demo date (matches screenshot search)
    const nkg = await request(app).get('/api/flights?origin=DAC&destination=NKG&date=2026-12-28&airline=CA&cabinClass=Economy&maxPrice=645').set(auth(demoToken));
    expect(nkg.status).toBe(200);
    expect(nkg.body.pagination.total).toBe(1);
    expect(nkg.body.data[0].flightNumber).toBe('CA701');
    expect(nkg.body.data[0].baseFare).toBe(620);
    const nkgAll = await request(app).get('/api/flights?origin=DAC&destination=NKG&date=2026-12-28').set(auth(demoToken));
    expect(nkgAll.body.pagination.total).toBe(3);
  });

  it('compares multiple flights and reports currency comparability', async () => {
    const rows = db.prepare("SELECT id FROM flights WHERE flight_number IN ('CA106','CZ392','CA102') ORDER BY flight_number").all();
    const ids = rows.map((r) => r.id).join(',');
    const res = await request(app).get(`/api/flights/compare?ids=${ids}`).set(auth(demoToken));
    expect(res.status).toBe(200);
    expect(res.body.flights.length).toBe(3);
    expect(res.body.sameCurrency).toBe(true);
    expect(res.body.comparable).toBe(true);
    const bad = await request(app).get('/api/flights/compare?ids=1').set(auth(demoToken));
    expect(bad.status).toBe(400);

    // Mixed currencies must not be ranked as directly comparable
    const airline = db.prepare("SELECT id FROM airlines WHERE code = 'TG'").get();
    const dac = db.prepare("SELECT id FROM airports WHERE iata_code = 'DAC'").get();
    const pek = db.prepare("SELECT id FROM airports WHERE iata_code = 'PEK'").get();
    const eurFlight = await request(app).post('/api/admin/flights').set(auth(adminToken)).send({
      airlineId: airline.id, originAirportId: dac.id, destinationAirportId: pek.id,
      flightNumber: 'TG777', departureAt: '2027-02-10T08:00:00.000Z', arrivalAt: '2027-02-10T14:00:00.000Z',
      cabinClass: 'Economy', baseFare: 500, currency: 'EUR',
    });
    expect(eurFlight.status).toBe(201);
    const mixed = await request(app).get(`/api/flights/compare?ids=${rows[0].id},${eurFlight.body.flight.id}`).set(auth(demoToken));
    expect(mixed.status).toBe(200);
    expect(mixed.body.sameCurrency).toBe(false);
    expect(mixed.body.comparable).toBe(false);
    expect(mixed.body.currencies.sort()).toEqual(['EUR', 'USD']);
    await request(app).delete(`/api/admin/flights/${eurFlight.body.flight.id}`).set(auth(adminToken));
  });
});

describe('TC-07 saved flights', () => {
  it('adds, rejects duplicate, lists and removes a saved flight', async () => {
    const flight = db.prepare("SELECT id FROM flights WHERE flight_number = 'BG087'").get();
    const create = await request(app).post('/api/saved-flights').set(auth(demoToken)).send({ flightId: flight.id });
    expect(create.status).toBe(201);
    const duplicate = await request(app).post('/api/saved-flights').set(auth(demoToken)).send({ flightId: flight.id });
    expect(duplicate.status).toBe(409);
    const list = await request(app).get('/api/saved-flights').set(auth(demoToken));
    expect(list.body.data.some((f) => f.id === flight.id)).toBe(true);
    const remove = await request(app).delete(`/api/saved-flights/${flight.id}`).set(auth(demoToken));
    expect(remove.status).toBe(204);
    const removeAgain = await request(app).delete(`/api/saved-flights/${flight.id}`).set(auth(demoToken));
    expect(removeAgain.status).toBe(404);
  });
});

describe('TC-08 / TC-09 trips, itinerary and cascade', () => {
  it('creates, updates, rejects invalid dates, and deletes a trip with its children', async () => {
    const invalid = await request(app).post('/api/trips').set(auth(demoToken)).send({ title: 'Bad Trip', destination: 'Nowhere', startDate: '2027-02-10', endDate: '2027-02-01', plannedBudget: 100, currency: 'USD' });
    expect(invalid.status).toBe(400);
    const created = await request(app).post('/api/trips').set(auth(demoToken)).send({ title: 'Test Trip', destination: 'Dubai', startDate: '2027-02-01', endDate: '2027-02-10', plannedBudget: 800, currency: 'USD' });
    expect(created.status).toBe(201);
    const tripId = created.body.trip.id;
    const updated = await request(app).put(`/api/trips/${tripId}`).set(auth(demoToken)).send({ title: 'Updated Test Trip', plannedBudget: 900 });
    expect(updated.status).toBe(200);
    expect(updated.body.trip.title).toBe('Updated Test Trip');
    const activity = await request(app).post(`/api/trips/${tripId}/activities`).set(auth(demoToken)).send({ title: 'Desert safari', activityDate: '2027-02-03', startTime: '15:00', location: 'Dubai Desert' });
    expect(activity.status).toBe(201);
    const badActivity = await request(app).post(`/api/trips/${tripId}/activities`).set(auth(demoToken)).send({ title: 'Late', activityDate: '2027-02-20' });
    expect(badActivity.status).toBe(400);
    const activityUpdate = await request(app).put(`/api/activities/${activity.body.activity.id}`).set(auth(demoToken)).send({ title: 'Sunset desert safari' });
    expect(activityUpdate.status).toBe(200);
    const expense = await request(app).post(`/api/trips/${tripId}/expenses`).set(auth(demoToken)).send({ category: 'Food', description: 'Dinner', amount: 50, expenseDate: '2027-02-04' });
    expect(expense.status).toBe(201);
    const del = await request(app).delete(`/api/trips/${tripId}`).set(auth(demoToken));
    expect(del.status).toBe(204);
    expect(db.prepare('SELECT COUNT(*) AS n FROM trip_activities WHERE trip_id = ?').get(tripId).n).toBe(0);
    expect(db.prepare('SELECT COUNT(*) AS n FROM expenses WHERE trip_id = ?').get(tripId).n).toBe(0);
  });
});

describe('TC-10 / TC-11 expenses and budget calculations', () => {
  it('rejects negative amounts and out-of-range dates, recalculates budget on CRUD', async () => {
    const trip = db.prepare("SELECT id FROM trips WHERE title = 'Spring Break in Seoul'").get();
    const negative = await request(app).post(`/api/trips/${trip.id}/expenses`).set(auth(demoToken)).send({ category: 'Food', description: 'Bad', amount: -5, expenseDate: '2027-03-21' });
    expect(negative.status).toBe(400);
    const outOfRange = await request(app).post(`/api/trips/${trip.id}/expenses`).set(auth(demoToken)).send({ category: 'Food', description: 'Out', amount: 10, expenseDate: '2027-04-01' });
    expect(outOfRange.status).toBe(400);
    const created = await request(app).post(`/api/trips/${trip.id}/expenses`).set(auth(demoToken)).send({ category: 'Food', description: 'Lunch', amount: 25.5, expenseDate: '2027-03-21' });
    expect(created.status).toBe(201);
    const expenseId = created.body.expense.id;
    const budget1 = await request(app).get(`/api/trips/${trip.id}/budget`).set(auth(demoToken));
    expect(budget1.body.totalExpenses).toBe(25.5);
    expect(budget1.body.remaining).toBe(1074.5);
    const updated = await request(app).put(`/api/expenses/${expenseId}`).set(auth(demoToken)).send({ amount: 100 });
    expect(updated.status).toBe(200);
    const budget2 = await request(app).get(`/api/trips/${trip.id}/budget`).set(auth(demoToken));
    expect(budget2.body.remaining).toBe(1000);
    const deleted = await request(app).delete(`/api/expenses/${expenseId}`).set(auth(demoToken));
    expect(deleted.status).toBe(204);
    const budget3 = await request(app).get(`/api/trips/${trip.id}/budget`).set(auth(demoToken));
    expect(budget3.body.totalExpenses).toBe(0);
  });

  it('returns seeded demo trip budget 1500 - 620 = 880', async () => {
    const trip = db.prepare("SELECT id FROM trips WHERE title = 'Winter in Beijing'").get();
    const res = await request(app).get(`/api/trips/${trip.id}/budget`).set(auth(demoToken));
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ currency: 'USD', plannedBudget: 1500, totalExpenses: 620, remaining: 880 });
  });
});

describe('TC-12 admin flight CRUD', () => {
  it('creates, rejects invalid dates/duplicates, updates and safely deletes flights', async () => {
    const airline = db.prepare("SELECT id FROM airlines WHERE code = 'TG'").get();
    const dac = db.prepare("SELECT id FROM airports WHERE iata_code = 'DAC'").get();
    const pek = db.prepare("SELECT id FROM airports WHERE iata_code = 'PEK'").get();
    const payload = {
      airlineId: airline.id, originAirportId: dac.id, destinationAirportId: pek.id,
      flightNumber: 'TG999', departureAt: '2027-01-15T08:00:00.000Z', arrivalAt: '2027-01-15T14:00:00.000Z',
      cabinClass: 'Economy', baseFare: 500, currency: 'USD',
    };
    const created = await request(app).post('/api/admin/flights').set(auth(adminToken)).send(payload);
    expect(created.status).toBe(201);
    const id = created.body.flight.id;
    const duplicate = await request(app).post('/api/admin/flights').set(auth(adminToken)).send(payload);
    expect(duplicate.status).toBe(409);
    const sameAirport = await request(app).post('/api/admin/flights').set(auth(adminToken)).send({ ...payload, flightNumber: 'TG998', destinationAirportId: dac.id });
    expect(sameAirport.status).toBe(400);
    const badTimes = await request(app).post('/api/admin/flights').set(auth(adminToken)).send({ ...payload, flightNumber: 'TG997', arrivalAt: '2027-01-15T07:00:00.000Z' });
    expect(badTimes.status).toBe(400);
    const updated = await request(app).put(`/api/admin/flights/${id}`).set(auth(adminToken)).send({ baseFare: 550 });
    expect(updated.status).toBe(200);
    expect(updated.body.flight.baseFare).toBe(550);
    const del = await request(app).delete(`/api/admin/flights/${id}`).set(auth(adminToken));
    expect(del.status).toBe(204);
    const savedFlight = db.prepare('SELECT flight_id FROM saved_flights LIMIT 1').get();
    const restricted = await request(app).delete(`/api/admin/flights/${savedFlight.flight_id}`).set(auth(adminToken));
    expect(restricted.status).toBe(409);
  });
});

describe('TC-13 admin airlines and airports', () => {
  it('manages catalogue records and blocks deletion of referenced rows', async () => {
    const airline = await request(app).post('/api/admin/airlines').set(auth(adminToken)).send({ code: 'ZZ', name: 'Test Airlines' });
    expect(airline.status).toBe(201);
    const dup = await request(app).post('/api/admin/airlines').set(auth(adminToken)).send({ code: 'ZZ', name: 'Duplicate' });
    expect(dup.status).toBe(409);
    const delAirline = await request(app).delete(`/api/admin/airlines/${airline.body.airline.id}`).set(auth(adminToken));
    expect(delAirline.status).toBe(204);
    const airlineCa = db.prepare("SELECT id FROM airlines WHERE code = 'CA'").get();
    const referenced = await request(app).delete(`/api/admin/airlines/${airlineCa.id}`).set(auth(adminToken));
    expect(referenced.status).toBe(409);

    const airport = await request(app).post('/api/admin/airports').set(auth(adminToken)).send({ iataCode: 'ZZZ', name: 'Test Airport', city: 'Test City', country: 'Testland', timezone: 'UTC' });
    expect(airport.status).toBe(201);
    const dupAirport = await request(app).post('/api/admin/airports').set(auth(adminToken)).send({ iataCode: 'ZZZ', name: 'Again', city: 'X', country: 'Y', timezone: 'UTC' });
    expect(dupAirport.status).toBe(409);
    const delAirport = await request(app).delete(`/api/admin/airports/${airport.body.airport.id}`).set(auth(adminToken));
    expect(delAirport.status).toBe(204);
    const dac = db.prepare("SELECT id FROM airports WHERE iata_code = 'DAC'").get();
    const refAirport = await request(app).delete(`/api/admin/airports/${dac.id}`).set(auth(adminToken));
    expect(refAirport.status).toBe(409);
  });
});

describe('TC-14 admin users and statistics', () => {
  it('lists users, blocks/unblocks accounts and returns aggregate counts', async () => {
    const users = await request(app).get('/api/admin/users?search=blocked').set(auth(adminToken));
    expect(users.status).toBe(200);
    expect(users.body.data.length).toBeGreaterThanOrEqual(1);
    expect(users.body.data[0]).not.toHaveProperty('password_hash');
    const blockedUser = db.prepare("SELECT id FROM users WHERE email = 'blocked@example.com'").get();
    const unblock = await request(app).patch(`/api/admin/users/${blockedUser.id}/status`).set(auth(adminToken)).send({ status: 'active' });
    expect(unblock.status).toBe(200);
    const loginAfter = await login('blocked@example.com', config.demoPassword);
    expect(loginAfter.status).toBe(200);
    const blockAgain = await request(app).patch(`/api/admin/users/${blockedUser.id}/status`).set(auth(adminToken)).send({ status: 'blocked' });
    expect(blockAgain.status).toBe(200);
    const loginBlocked = await login('blocked@example.com', config.demoPassword);
    expect(loginBlocked.status).toBe(403);

    const stats = await request(app).get('/api/admin/stats').set(auth(adminToken));
    expect(stats.status).toBe(200);
    expect(stats.body.flights).toBe(500);
    expect(stats.body.airports).toBe(86);
    expect(stats.body.airlines).toBe(24);
    expect(stats.body.users.total).toBeGreaterThanOrEqual(4);
  });
});

describe('TC-15 profile', () => {
  it('views and updates own profile while rejecting role escalation and duplicate email', async () => {
    const me = await request(app).get('/api/profile').set(auth(demoToken));
    expect(me.status).toBe(200);
    expect(me.body.user.role).toBe('traveler');
    const rejected = await request(app).put('/api/profile').set(auth(demoToken)).send({ name: 'Abrar', email: config.demoEmail, role: 'admin' });
    expect(rejected.status).toBe(400);
    const duplicate = await request(app).put('/api/profile').set(auth(demoToken)).send({ name: 'Abrar', email: 'admin@flymate.com' });
    expect(duplicate.status).toBe(409);
    const updated = await request(app).put('/api/profile').set(auth(demoToken)).send({ name: 'Abrar Abdullah', email: config.demoEmail });
    expect(updated.status).toBe(200);
    expect(updated.body.user.role).toBe('traveler');
  });
});

describe('TC-21 / TC-22 demo booking and mock payment extension', () => {
  it('creates a booking, supports ownership and mock payment failure/success/refund flows', async () => {
    const flight = db.prepare("SELECT id FROM flights WHERE flight_number = 'CZ392'").get();
    const created = await request(app).post('/api/bookings').set(auth(demoToken)).send({ flightId: flight.id, passengerName: 'MONDOL DIPTO', passportNumber: 'A01234567', passportExpiry: '2031-06-30', nationality: 'Bangladeshi', seats: 2 });
    expect(created.status).toBe(201);
    expect(created.body.booking.status).toBe('pending_payment');
    expect(created.body.booking.totalAmount).toBe(1290);
    expect(created.body.booking.currency).toBe('USD');
    expect(created.body.booking.bookingRef).toMatch(/^FM-[A-F0-9]{8}$/);
    expect(created.body.booking.passportNumber).toBe('A01234567');
    expect(created.body.booking.passportExpiry).toBe('2031-06-30');
    expect(created.body.booking.nationality).toBe('Bangladeshi');
    const bookingId = created.body.booking.id;

    const list = await request(app).get('/api/bookings').set(auth(demoToken));
    expect(list.status).toBe(200);
    expect(list.body.data.some((b) => b.id === bookingId)).toBe(true);
    expect(list.body.data.some((b) => b.bookingRef === 'FM-7K2M9Q' && b.payment?.status === 'paid')).toBe(true);

    const other = await request(app).post('/api/auth/register').send({ name: 'Other Booker', email: 'other.booker@example.com', password: 'Booker1234' });
    expect(other.status).toBe(201);
    const otherLogin = await login('other.booker@example.com', 'Booker1234');
    const otherToken = otherLogin.body.token;
    const foreignGet = await request(app).get(`/api/bookings/${bookingId}`).set(auth(otherToken));
    expect(foreignGet.status).toBe(403);
    const foreignPay = await request(app).post(`/api/bookings/${bookingId}/pay`).set(auth(otherToken)).send({ method: 'card' });
    expect(foreignPay.status).toBe(403);

    const failed = await request(app).post(`/api/bookings/${bookingId}/pay`).set(auth(demoToken)).send({ method: 'card', simulateFailure: true });
    expect(failed.status).toBe(402);
    expect(failed.body.error.code).toBe('PAYMENT_FAILED');
    const afterFail = await request(app).get(`/api/bookings/${bookingId}`).set(auth(demoToken));
    expect(afterFail.body.booking.status).toBe('pending_payment');
    expect(afterFail.body.booking.payment.status).toBe('failed');

    const paid = await request(app).post(`/api/bookings/${bookingId}/pay`).set(auth(demoToken)).send({ method: 'bkash' });
    expect(paid.status).toBe(200);
    expect(paid.body.booking.status).toBe('confirmed');
    expect(paid.body.payment.status).toBe('paid');
    expect(paid.body.payment.method).toBe('bkash');
    expect(paid.body.payment.transactionRef).toMatch(/^TXN-/);
    expect(paid.body.booking.payments.length).toBe(2);

    const payAgain = await request(app).post(`/api/bookings/${bookingId}/pay`).set(auth(demoToken)).send({ method: 'card' });
    expect(payAgain.status).toBe(409);

    const refundPreview = await request(app).get(`/api/bookings/${bookingId}`).set(auth(demoToken));
    expect(refundPreview.body.booking.refundEstimate).toMatchObject({ feePct: 30, fee: 387, refundAmount: 903 });
    const cancelled = await request(app).post(`/api/bookings/${bookingId}/cancel`).set(auth(demoToken));
    expect(cancelled.status).toBe(200);
    expect(cancelled.body.booking.status).toBe('cancelled');
    expect(cancelled.body.booking.payment.status).toBe('refunded');
    expect(cancelled.body.booking.refundAmount).toBe(903);
    expect(cancelled.body.booking.refundFee).toBe(387);
    expect(cancelled.body.booking.refundRef).toMatch(/^RFD-/);
    const cancelAgain = await request(app).post(`/api/bookings/${bookingId}/cancel`).set(auth(demoToken));
    expect(cancelAgain.status).toBe(409);
  });

  it('validates booking input and restricts deletion of booked flights', async () => {
    const flight = db.prepare("SELECT id FROM flights WHERE flight_number = 'MU564'").get();
    const noSeats = await request(app).post('/api/bookings').set(auth(demoToken)).send({ flightId: flight.id, passengerName: 'Test', passportNumber: 'A01234567', passportExpiry: '2031-06-30', nationality: 'Bangladeshi', seats: 0 });
    expect(noSeats.status).toBe(400);
    const tooManySeats = await request(app).post('/api/bookings').set(auth(demoToken)).send({ flightId: flight.id, passengerName: 'Test', passportNumber: 'A01234567', passportExpiry: '2031-06-30', nationality: 'Bangladeshi', seats: 5 });
    expect(tooManySeats.status).toBe(400);
    const missingFlight = await request(app).post('/api/bookings').set(auth(demoToken)).send({ flightId: 999999, passengerName: 'Test', passportNumber: 'A01234567', passportExpiry: '2031-06-30', nationality: 'Bangladeshi', seats: 1 });
    expect(missingFlight.status).toBe(404);
    const expiredPassport = await request(app).post('/api/bookings').set(auth(demoToken)).send({ flightId: flight.id, passengerName: 'Test', passportNumber: 'A01234567', passportExpiry: '2026-01-01', nationality: 'Bangladeshi', seats: 1 });
    expect(expiredPassport.status).toBe(400);
    expect(expiredPassport.body.error.code).toBe('PASSPORT_EXPIRED');
    const badMethod = await request(app).post(`/api/bookings/${db.prepare("SELECT id FROM bookings WHERE booking_ref = 'FM-7K2M9Q'").get().id}/pay`).set(auth(demoToken)).send({ method: 'bitcoin' });
    expect(badMethod.status).toBe(400);
    const demoFlight = db.prepare("SELECT flight_id FROM bookings WHERE booking_ref = 'FM-7K2M9Q'").get().flight_id;
    const restricted = await request(app).delete(`/api/admin/flights/${demoFlight}`).set(auth(adminToken));
    expect(restricted.status).toBe(409);
  });
});

describe('TC-24 OTA-inspired policies, deals and price calendar', () => {
  it('serves public policy center content', async () => {
    const list = await request(app).get('/api/policies');
    expect(list.status).toBe(200);
    expect(list.body.data.length).toBe(5);
    const slugs = list.body.data.map((p) => p.slug);
    expect(slugs).toContain('refund-policy');
    expect(slugs).toContain('flight-change-policy');
    expect(slugs).toContain('baggage-policy');
    const refund = await request(app).get('/api/policies/refund-policy');
    expect(refund.status).toBe(200);
    expect(refund.body.policy.content).toContain('Economy');
    const missing = await request(app).get('/api/policies/unknown-policy');
    expect(missing.status).toBe(404);
  });

  it('serves public popular demo deals and protected price calendar', async () => {
    const deals = await request(app).get('/api/flights/deals');
    expect(deals.status).toBe(200);
    expect(deals.body.data.length).toBe(6);
    expect(deals.body.data[0].origin.iataCode).toBeTruthy();
    expect(deals.body.data[0].destination.iataCode).toBeTruthy();
    expect(deals.body.data[0].lowestFare).toBeGreaterThan(0);
    expect(deals.body.notice).toContain('Popular routes');

    const noAuth = await request(app).get('/api/flights/price-calendar?origin=DAC&destination=PEK&from=2026-12-28&days=7');
    expect(noAuth.status).toBe(401);
    const cal = await request(app).get('/api/flights/price-calendar?origin=DAC&destination=PEK&from=2026-12-28&days=7').set(auth(demoToken));
    expect(cal.status).toBe(200);
    expect(cal.body.data.length).toBe(7);
    expect(cal.body.data[0]).toEqual({ date: '2026-12-28', available: true, lowestFare: 645, currency: 'USD' });
    expect(cal.body.data[1].date).toBe('2026-12-29');
    const same = await request(app).get('/api/flights/price-calendar?origin=DAC&destination=DAC&from=2026-12-28').set(auth(demoToken));
    expect(same.status).toBe(400);
    const badFrom = await request(app).get('/api/flights/price-calendar?origin=DAC&destination=PEK&from=bad').set(auth(demoToken));
    expect(badFrom.status).toBe(400);
  });
});

describe('TC-25 refund policy', () => {
  it('applies cabin-based refund fees and rejects invalid refund states', async () => {
    const flight = db.prepare("SELECT id FROM flights WHERE flight_number = 'BG087'").get();
    const created = await request(app).post('/api/bookings').set(auth(demoToken)).send({ flightId: flight.id, passengerName: 'MONDOL DIPTO', passportNumber: 'A01234567', passportExpiry: '2031-06-30', nationality: 'Bangladeshi', seats: 1 });
    expect(created.status).toBe(201);
    expect(created.body.booking.totalAmount).toBe(1140);
    const bookingId = created.body.booking.id;
    const pendingRefund = await request(app).post(`/api/bookings/${bookingId}/refund`).set(auth(demoToken));
    expect(pendingRefund.status).toBe(409);
    expect(pendingRefund.body.error.code).toBe('REFUND_NOT_ALLOWED');
    const pendingCancel = await request(app).post(`/api/bookings/${bookingId}/cancel`).set(auth(demoToken));
    expect(pendingCancel.status).toBe(200);
    expect(pendingCancel.body.booking.status).toBe('cancelled');
    expect(pendingCancel.body.booking.refundAmount).toBeNull();

    const flight2 = db.prepare("SELECT id FROM flights WHERE flight_number = 'BG087'").get();
    const b2 = await request(app).post('/api/bookings').set(auth(demoToken)).send({ flightId: flight2.id, passengerName: 'MONDOL DIPTO', passportNumber: 'A01234567', passportExpiry: '2031-06-30', nationality: 'Bangladeshi', seats: 1 });
    const paid = await request(app).post(`/api/bookings/${b2.body.booking.id}/pay`).set(auth(demoToken)).send({ method: 'card' });
    expect(paid.status).toBe(200);
    expect(paid.body.booking.refundEstimate).toMatchObject({ feePct: 10, fee: 114, refundAmount: 1026 });
    const refund = await request(app).post(`/api/bookings/${b2.body.booking.id}/refund`).set(auth(demoToken));
    expect(refund.status).toBe(200);
    expect(refund.body.booking.status).toBe('cancelled');
    expect(refund.body.booking.refundAmount).toBe(1026);
    expect(refund.body.booking.refundFee).toBe(114);
    expect(refund.body.booking.refundRef).toMatch(/^RFD-/);
    expect(refund.body.booking.payment.status).toBe('refunded');
    expect(refund.body.refund.refundAmount).toBe(1026);
    const refundAgain = await request(app).post(`/api/bookings/${b2.body.booking.id}/refund`).set(auth(demoToken));
    expect(refundAgain.status).toBe(409);
  });
});

describe('TC-26 flight change policy', () => {
  it('offers alternatives and enforces fees, route rules and max two changes', async () => {
    const demo = db.prepare("SELECT id FROM bookings WHERE booking_ref = 'FM-7K2M9Q'").get();
    const opts = await request(app).get(`/api/bookings/${demo.id}/change-options`).set(auth(demoToken));
    expect(opts.status).toBe(200);
    expect(opts.body.policy.maxChanges).toBe(2);
    expect(opts.body.policy.changeFeeForCabin).toBe(50);
    expect(opts.body.options.length).toBeGreaterThanOrEqual(3);
    const cz = opts.body.options.find((o) => o.flight.flightNumber === 'CZ392');
    expect(cz).toMatchObject({ changeFee: 50, newBase: 645, newTotal: 695, currency: 'USD' });

    const sameFlight = await request(app).post(`/api/bookings/${demo.id}/change`).set(auth(demoToken)).send({ newFlightId: 1 });
    expect(sameFlight.status).toBe(400);
    expect(sameFlight.body.error.code).toBe('SAME_FLIGHT');
    const otherRoute = db.prepare("SELECT id FROM flights WHERE flight_number = 'SQ447'").get();
    const badRoute = await request(app).post(`/api/bookings/${demo.id}/change`).set(auth(demoToken)).send({ newFlightId: otherRoute.id });
    expect(badRoute.status).toBe(400);
    expect(badRoute.body.error.code).toBe('INVALID_CHANGE_ROUTE');

    const first = await request(app).post(`/api/bookings/${demo.id}/change`).set(auth(demoToken)).send({ newFlightId: cz.flight.id });
    expect(first.status).toBe(200);
    expect(first.body.booking.flight.flightNumber).toBe('CZ392');
    expect(first.body.booking.totalAmount).toBe(695);
    expect(first.body.booking.changeCount).toBe(1);
    expect(first.body.booking.changeFeeTotal).toBe(50);
    expect(first.body.change.remainingChanges).toBe(1);

    const ca102 = opts.body.options.find((o) => o.flight.flightNumber === 'CA102');
    const second = await request(app).post(`/api/bookings/${demo.id}/change`).set(auth(demoToken)).send({ newFlightId: ca102.flight.id });
    expect(second.status).toBe(200);
    expect(second.body.booking.flight.flightNumber).toBe('CA102');
    expect(second.body.booking.totalAmount).toBe(748);
    expect(second.body.booking.changeCount).toBe(2);
    expect(second.body.booking.changeFeeTotal).toBe(100);
    expect(second.body.change.remainingChanges).toBe(0);

    const mu = opts.body.options.find((o) => o.flight.flightNumber === 'MU564');
    const third = await request(app).post(`/api/bookings/${demo.id}/change`).set(auth(demoToken)).send({ newFlightId: mu.flight.id });
    expect(third.status).toBe(409);
    expect(third.body.error.code).toBe('CHANGE_LIMIT_REACHED');
    const optsAfter = await request(app).get(`/api/bookings/${demo.id}/change-options`).set(auth(demoToken));
    expect(optsAfter.status).toBe(200);
    expect(optsAfter.body.policy.remainingChanges).toBe(0);
    expect(optsAfter.body.options.length).toBe(0);

    const pending = await request(app).post('/api/bookings').set(auth(demoToken)).send({ flightId: ca102.flight.id, passengerName: 'Pending Change', passportNumber: 'A01234567', passportExpiry: '2031-06-30', nationality: 'Bangladeshi', seats: 1 });
    const pendingOpts = await request(app).get(`/api/bookings/${pending.body.booking.id}/change-options`).set(auth(demoToken));
    expect(pendingOpts.status).toBe(409);
    expect(pendingOpts.body.error.code).toBe('CHANGE_NOT_ALLOWED');
  });
});

describe('Phase 3 AI Travel Assistant & stay/explore suggestions', () => {
  it('suggests hotels and areas for a destination and for a transit point', async () => {
    const res = await request(app).get('/api/travel-guide?destination=PEK&transit=PVG&layover=125').set(auth(demoToken));
    expect(res.status).toBe(200);
    expect(res.body.guide.city).toBe('Beijing');
    expect(res.body.guide.hotels.length).toBeGreaterThanOrEqual(4);
    expect(res.body.guide.areas.some((a) => /Forbidden City/.test(a.name))).toBe(true);
    expect(res.body.transit.airportCode).toBe('PVG');
    expect(res.body.transit.layoverMinutes).toBe(125);
    expect(res.body.transit.hotels.length).toBeGreaterThanOrEqual(3);
    expect(res.body.transit.areas.length).toBeGreaterThanOrEqual(2);
    const byCity = await request(app).get('/api/travel-guide?destination=Beijing,%20China').set(auth(demoToken));
    expect(byCity.status).toBe(200);
    expect(byCity.body.guide.city).toBe('Beijing');
    const missing = await request(app).get('/api/travel-guide?destination=ZZZ').set(auth(demoToken));
    expect(missing.status).toBe(404);
    const unauth = await request(app).get('/api/travel-guide?destination=PEK');
    expect(unauth.status).toBe(401);
  });

  it('plans a trip automatically from budget, date and time, and includes transit guidance when the flight has a layover', async () => {
    const auto = await request(app).post('/api/assistant/plan').set(auth(demoToken)).send({ origin: 'DAC', date: '2026-12-28', days: 5, budget: 1500, travelers: 1, interests: ['Culture', 'Food'] });
    expect(auto.status).toBe(200);
    const p = auto.body.plan;
    expect(p.destinationSuggested).toBe(true);
    expect(p.destination.iataCode).toBeTruthy();
    expect(p.flight.flightNumber).toBeTruthy();
    expect(p.hotel.name).toBeTruthy();
    expect(p.selectedAreas.length).toBeGreaterThanOrEqual(2);
    expect(p.itinerary.length).toBeGreaterThanOrEqual(5);
    expect(p.itinerary[0].activityDate).toBe(p.startDate);
    expect(p.costs.estimatedTotal).toBeGreaterThan(0);
    expect(p.guide.hotels.length).toBeGreaterThanOrEqual(4);
    expect(p.startDate <= p.endDate).toBe(true);

    const transitFlight = db.prepare("SELECT id FROM flights WHERE flight_number = 'MU564'").get();
    const fixed = await request(app).post('/api/assistant/plan').set(auth(demoToken)).send({ origin: 'DAC', destination: 'PEK', date: '2026-12-28', days: 4, budget: 1800, travelers: 2, flightId: transitFlight.id });
    expect(fixed.status).toBe(200);
    expect(fixed.body.plan.flight.flightNumber).toBe('MU564');
    expect(fixed.body.plan.flight.transit.airport.iataCode).toBe('PVG');
    expect(fixed.body.plan.transit.airportCode).toBe('PVG');
    expect(fixed.body.plan.transit.hotels.length).toBeGreaterThanOrEqual(3);
    expect(fixed.body.plan.transit.areas.length).toBeGreaterThanOrEqual(2);

    const badBudget = await request(app).post('/api/assistant/plan').set(auth(demoToken)).send({ date: '2026-12-28', budget: 20 });
    expect(badBudget.status).toBe(400);
    const noFlights = await request(app).post('/api/assistant/plan').set(auth(demoToken)).send({ origin: 'DAC', destination: 'AKL', date: '2026-12-28', budget: 2000, days: 3 });
    expect(noFlights.status).toBe(404);

    // Layover flight is exposed by flight APIs
    const flights = await request(app).get('/api/flights?origin=DAC&destination=PEK&date=2026-12-28').set(auth(demoToken));
    expect(flights.status).toBe(200);
    const mu = flights.body.data.find((f) => f.flightNumber === 'MU564');
    expect(mu.transit.airport.iataCode).toBe('PVG');
    expect(mu.transit.layoverMinutes).toBe(125);
  });
});

describe('Phase 4 testing — AI planner & transit validation defects', () => {
  it('rejects a transit airport that is the same as the destination (P4-01)', async () => {
    const res = await request(app).get('/api/travel-guide?destination=PEK&transit=PEK&layover=120').set(auth(demoToken));
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_TRANSIT');
    const valid = await request(app).get('/api/travel-guide?destination=PEK&transit=PVG&layover=120').set(auth(demoToken));
    expect(valid.status).toBe(200);
    expect(valid.body.transit.airportCode).toBe('PVG');
  });

  it('returns 404 for an unknown flightId instead of silently auto-planning (P4-02)', async () => {
    const res = await request(app).post('/api/assistant/plan').set(auth(demoToken)).send({ origin: 'DAC', destination: 'PEK', date: '2026-12-28', days: 4, budget: 1500, flightId: 999999 });
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('FLIGHT_NOT_FOUND');
  });

  it('keeps AI planner budgets USD-only and rejects non-USD fixed flights (P4-03)', async () => {
    const airports = db.prepare("SELECT iata_code, id FROM airports WHERE iata_code IN ('DAC','AKL')").all();
    const ids = Object.fromEntries(airports.map((a) => [a.iata_code, a.id]));
    const airline = db.prepare("SELECT id FROM airlines WHERE code = 'CA'").get();
    const created = await request(app).post('/api/admin/flights').set(auth(adminToken)).send({
      airlineId: airline.id, originAirportId: ids.DAC, destinationAirportId: ids.AKL,
      flightNumber: 'CA888', departureAt: '2027-02-10T08:00:00.000Z', arrivalAt: '2027-02-10T14:00:00.000Z',
      cabinClass: 'Economy', baseFare: 100, currency: 'EUR',
    });
    expect(created.status).toBe(201);
    const flightId = created.body.flight.id;
    try {
      const fixed = await request(app).post('/api/assistant/plan').set(auth(demoToken)).send({ origin: 'DAC', destination: 'AKL', date: '2027-02-10', days: 3, budget: 1500, flightId });
      expect(fixed.status).toBe(400);
      expect(fixed.body.error.code).toBe('UNSUPPORTED_CURRENCY');
      const route = await request(app).post('/api/assistant/plan').set(auth(demoToken)).send({ origin: 'DAC', destination: 'AKL', date: '2027-02-10', days: 3, budget: 1500 });
      expect(route.status).toBe(404);
      expect(route.body.error.code).toBe('NO_FLIGHTS');
    } finally {
      await request(app).delete(`/api/admin/flights/${flightId}`).set(auth(adminToken));
    }
  });
});
