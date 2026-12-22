import bcrypt from 'bcryptjs';
import { config } from './config.js';
import { openDb, initSchema } from './db.js';

export const AIRPORTS = [
  ['DAC', 'Hazrat Shahjalal International Airport', 'Dhaka', 'Bangladesh', 'Asia/Dhaka'],
  ['CGP', 'Shah Amanat International Airport', 'Chattogram', 'Bangladesh', 'Asia/Dhaka'],
  ['CXB', 'Cox\'s Bazar Airport', 'Cox\'s Bazar', 'Bangladesh', 'Asia/Dhaka'],
  ['ZYL', 'Osmani International Airport', 'Sylhet', 'Bangladesh', 'Asia/Dhaka'],
  ['KUL', 'Kuala Lumpur International Airport', 'Kuala Lumpur', 'Malaysia', 'Asia/Kuala_Lumpur'],
  ['SIN', 'Changi Airport', 'Singapore', 'Singapore', 'Asia/Singapore'],
  ['BKK', 'Suvarnabhumi Airport', 'Bangkok', 'Thailand', 'Asia/Bangkok'],
  ['HKT', 'Phuket International Airport', 'Phuket', 'Thailand', 'Asia/Bangkok'],
  ['CGK', 'Soekarno-Hatta International Airport', 'Jakarta', 'Indonesia', 'Asia/Jakarta'],
  ['DPS', 'Ngurah Rai International Airport', 'Denpasar', 'Indonesia', 'Asia/Makassar'],
  ['MNL', 'Ninoy Aquino International Airport', 'Manila', 'Philippines', 'Asia/Manila'],
  ['HAN', 'Noi Bai International Airport', 'Hanoi', 'Vietnam', 'Asia/Ho_Chi_Minh'],
  ['SGN', 'Tan Son Nhat International Airport', 'Ho Chi Minh City', 'Vietnam', 'Asia/Ho_Chi_Minh'],
  ['ICN', 'Incheon International Airport', 'Seoul', 'South Korea', 'Asia/Seoul'],
  ['NRT', 'Narita International Airport', 'Tokyo', 'Japan', 'Asia/Tokyo'],
  ['HND', 'Haneda Airport', 'Tokyo', 'Japan', 'Asia/Tokyo'],
  ['KIX', 'Kansai International Airport', 'Osaka', 'Japan', 'Asia/Tokyo'],
  ['DEL', 'Indira Gandhi International Airport', 'New Delhi', 'India', 'Asia/Kolkata'],
  ['BOM', 'Chhatrapati Shivaji Maharaj International Airport', 'Mumbai', 'India', 'Asia/Kolkata'],
  ['BLR', 'Kempegowda International Airport', 'Bengaluru', 'India', 'Asia/Kolkata'],
  ['MAA', 'Chennai International Airport', 'Chennai', 'India', 'Asia/Kolkata'],
  ['CCU', 'Netaji Subhas Chandra Bose International Airport', 'Kolkata', 'India', 'Asia/Kolkata'],
  ['KTM', 'Tribhuvan International Airport', 'Kathmandu', 'Nepal', 'Asia/Kathmandu'],
  ['CMB', 'Bandaranaike International Airport', 'Colombo', 'Sri Lanka', 'Asia/Colombo'],
  ['MLE', 'Velana International Airport', 'Male', 'Maldives', 'Indian/Maldives'],
  ['KHI', 'Jinnah International Airport', 'Karachi', 'Pakistan', 'Asia/Karachi'],
  ['PEK', 'Beijing Capital International Airport', 'Beijing', 'China', 'Asia/Shanghai'],
  ['PVG', 'Shanghai Pudong International Airport', 'Shanghai', 'China', 'Asia/Shanghai'],
  ['CAN', 'Guangzhou Baiyun International Airport', 'Guangzhou', 'China', 'Asia/Shanghai'],
  ['SZX', 'Shenzhen Bao\'an International Airport', 'Shenzhen', 'China', 'Asia/Shanghai'],
  ['CTU', 'Chengdu Shuangliu International Airport', 'Chengdu', 'China', 'Asia/Shanghai'],
  ['XIY', 'Xi\'an Xianyang International Airport', 'Xi\'an', 'China', 'Asia/Shanghai'],
  ['CKG', 'Chongqing Jiangbei International Airport', 'Chongqing', 'China', 'Asia/Shanghai'],
  ['KMG', 'Kunming Changshui International Airport', 'Kunming', 'China', 'Asia/Shanghai'],
  ['HGH', 'Hangzhou Xiaoshan International Airport', 'Hangzhou', 'China', 'Asia/Shanghai'],
  ['NKG', 'Nanjing Lukou International Airport', 'Nanjing', 'China', 'Asia/Shanghai'],
  ['WUH', 'Wuhan Tianhe International Airport', 'Wuhan', 'China', 'Asia/Shanghai'],
  ['XMN', 'Xiamen Gaoqi International Airport', 'Xiamen', 'China', 'Asia/Shanghai'],
  ['HKG', 'Hong Kong International Airport', 'Hong Kong', 'Hong Kong', 'Asia/Hong_Kong'],
  ['TPE', 'Taiwan Taoyuan International Airport', 'Taipei', 'Taiwan', 'Asia/Taipei'],
  ['DXB', 'Dubai International Airport', 'Dubai', 'United Arab Emirates', 'Asia/Dubai'],
  ['AUH', 'Zayed International Airport', 'Abu Dhabi', 'United Arab Emirates', 'Asia/Dubai'],
  ['DOH', 'Hamad International Airport', 'Doha', 'Qatar', 'Asia/Qatar'],
  ['RUH', 'King Khalid International Airport', 'Riyadh', 'Saudi Arabia', 'Asia/Riyadh'],
  ['JED', 'King Abdulaziz International Airport', 'Jeddah', 'Saudi Arabia', 'Asia/Riyadh'],
  ['KWI', 'Kuwait International Airport', 'Kuwait City', 'Kuwait', 'Asia/Kuwait'],
  ['BAH', 'Bahrain International Airport', 'Manama', 'Bahrain', 'Asia/Bahrain'],
  ['MCT', 'Muscat International Airport', 'Muscat', 'Oman', 'Asia/Muscat'],
  ['AMM', 'Queen Alia International Airport', 'Amman', 'Jordan', 'Asia/Amman'],
  ['IST', 'Istanbul Airport', 'Istanbul', 'Turkey', 'Europe/Istanbul'],
  ['SAW', 'Sabiha Gokcen International Airport', 'Istanbul', 'Turkey', 'Europe/Istanbul'],
  ['CAI', 'Cairo International Airport', 'Cairo', 'Egypt', 'Africa/Cairo'],
  ['ADD', 'Addis Ababa Bole International Airport', 'Addis Ababa', 'Ethiopia', 'Africa/Addis_Ababa'],
  ['NBO', 'Jomo Kenyatta International Airport', 'Nairobi', 'Kenya', 'Africa/Nairobi'],
  ['LHR', 'Heathrow Airport', 'London', 'United Kingdom', 'Europe/London'],
  ['LGW', 'Gatwick Airport', 'London', 'United Kingdom', 'Europe/London'],
  ['CDG', 'Charles de Gaulle Airport', 'Paris', 'France', 'Europe/Paris'],
  ['AMS', 'Amsterdam Airport Schiphol', 'Amsterdam', 'Netherlands', 'Europe/Amsterdam'],
  ['FRA', 'Frankfurt Airport', 'Frankfurt', 'Germany', 'Europe/Berlin'],
  ['MUC', 'Munich Airport', 'Munich', 'Germany', 'Europe/Berlin'],
  ['BER', 'Berlin Brandenburg Airport', 'Berlin', 'Germany', 'Europe/Berlin'],
  ['ZRH', 'Zurich Airport', 'Zurich', 'Switzerland', 'Europe/Zurich'],
  ['VIE', 'Vienna International Airport', 'Vienna', 'Austria', 'Europe/Vienna'],
  ['BRU', 'Brussels Airport', 'Brussels', 'Belgium', 'Europe/Brussels'],
  ['CPH', 'Copenhagen Airport', 'Copenhagen', 'Denmark', 'Europe/Copenhagen'],
  ['ARN', 'Stockholm Arlanda Airport', 'Stockholm', 'Sweden', 'Europe/Stockholm'],
  ['OSL', 'Oslo Gardermoen Airport', 'Oslo', 'Norway', 'Europe/Oslo'],
  ['HEL', 'Helsinki-Vantaa Airport', 'Helsinki', 'Finland', 'Europe/Helsinki'],
  ['DUB', 'Dublin Airport', 'Dublin', 'Ireland', 'Europe/Dublin'],
  ['MAD', 'Adolfo Suarez Madrid-Barajas Airport', 'Madrid', 'Spain', 'Europe/Madrid'],
  ['BCN', 'Barcelona-El Prat Airport', 'Barcelona', 'Spain', 'Europe/Madrid'],
  ['FCO', 'Leonardo da Vinci-Fiumicino Airport', 'Rome', 'Italy', 'Europe/Rome'],
  ['JFK', 'John F. Kennedy International Airport', 'New York', 'United States', 'America/New_York'],
  ['EWR', 'Newark Liberty International Airport', 'Newark', 'United States', 'America/New_York'],
  ['LAX', 'Los Angeles International Airport', 'Los Angeles', 'United States', 'America/Los_Angeles'],
  ['SFO', 'San Francisco International Airport', 'San Francisco', 'United States', 'America/Los_Angeles'],
  ['ORD', 'O\'Hare International Airport', 'Chicago', 'United States', 'America/Chicago'],
  ['ATL', 'Hartsfield-Jackson Atlanta International Airport', 'Atlanta', 'United States', 'America/New_York'],
  ['MIA', 'Miami International Airport', 'Miami', 'United States', 'America/New_York'],
  ['YYZ', 'Toronto Pearson International Airport', 'Toronto', 'Canada', 'America/Toronto'],
  ['YVR', 'Vancouver International Airport', 'Vancouver', 'Canada', 'America/Vancouver'],
  ['GRU', 'Sao Paulo-Guarulhos International Airport', 'Sao Paulo', 'Brazil', 'America/Sao_Paulo'],
  ['MEX', 'Mexico City International Airport', 'Mexico City', 'Mexico', 'America/Mexico_City'],
  ['SYD', 'Sydney Kingsford Smith Airport', 'Sydney', 'Australia', 'Australia/Sydney'],
  ['MEL', 'Melbourne Airport', 'Melbourne', 'Australia', 'Australia/Melbourne'],
  ['AKL', 'Auckland Airport', 'Auckland', 'New Zealand', 'Pacific/Auckland'],
];

export const AIRLINES = [
  ['CA', 'Air China'], ['CZ', 'China Southern Airlines'], ['MU', 'China Eastern Airlines'], ['HU', 'Hainan Airlines'],
  ['BG', 'Biman Bangladesh Airlines'], ['SQ', 'Singapore Airlines'], ['EK', 'Emirates'], ['QR', 'Qatar Airways'],
  ['EY', 'Etihad Airways'], ['TK', 'Turkish Airlines'], ['TG', 'Thai Airways'], ['MH', 'Malaysia Airlines'],
  ['CX', 'Cathay Pacific'], ['KE', 'Korean Air'], ['NH', 'All Nippon Airways'], ['JL', 'Japan Airlines'],
  ['AI', 'Air India'], ['6E', 'IndiGo'], ['LH', 'Lufthansa'], ['AF', 'Air France'],
  ['KL', 'KLM Royal Dutch Airlines'], ['BA', 'British Airways'], ['DL', 'Delta Air Lines'], ['UA', 'United Airlines'],
];

function mulberry32(seed) {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pad2 = (n) => String(n).padStart(2, '0');

function isoAt(dateStr, minutes) {
  // dateStr YYYY-MM-DD + minutes from midnight UTC
  const base = new Date(`${dateStr}T00:00:00.000Z`);
  const dt = new Date(base.getTime() + minutes * 60000);
  return dt.toISOString();
}

function addDays(dateStr, days) {
  const d = new Date(`${dateStr}T00:00:00.000Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export const POLICIES = [
  {
    slug: 'refund-policy',
    title: 'Refund Policy (Demo)',
    summary: 'Cabin-based cancellation fees apply to confirmed demo bookings.',
    content: `This policy applies to optional demonstration bookings only. No real money is charged or refunded.

Refund fee by cabin class:
• First — 0% fee (100% mock refund)
• Business — 10% fee (90% mock refund)
• Premium Economy — 20% fee (80% mock refund)
• Economy — 30% fee (70% mock refund)

How to request: open My Bookings → confirmed booking → Refund. The mock refund amount and fee are shown before confirmation. After confirmation the booking status becomes cancelled, the mock payment is marked refunded and a refund reference (RFD-…) is stored.

Pending (unpaid) bookings can be cancelled with no fee. Refunds are simulated instantly and no real payment method is contacted.`,
  },
  {
    slug: 'flight-change-policy',
    title: 'Flight Change Policy (Demo)',
    summary: 'Change to another demo flight on the same route and currency; up to 2 changes with a cabin-based fee.',
    content: `This policy applies to optional demonstration bookings only. Flight changes are simulated and no real ticket is reissued.

Change rules:
• Only confirmed demo bookings can be changed.
• Up to 2 flight changes per booking.
• The new flight must keep the same origin, destination and currency.
• The new departure may be on another date/time; demo flights are used.

Change fee by current cabin class (added to the new fare):
• First — $0
• Business — $20
• Premium Economy — $35
• Economy — $50

New booking total = new flight base fare × seats + change fee. If the new fare is lower, any fare difference is not paid back in this demo policy. Each change increases the change counter and records the fee total.`,
  },
  {
    slug: 'baggage-policy',
    title: 'Baggage Policy (Demo)',
    summary: 'Illustrative cabin baggage allowances for the demo catalogue.',
    content: `Baggage information is illustrative demo content and is not tied to a real airline.

Economy: 1 cabin bag (7 kg) + 1 checked bag (20 kg).
Premium Economy: 1 cabin bag (7 kg) + 1 checked bag (25 kg).
Business: 1 cabin bag (7 kg) + 2 checked bags (32 kg each).
First: 2 cabin bags + 2 checked bags (32 kg each).

Extra bags and sports equipment are not modelled in this baseline. No baggage is actually booked or transported.`,
  },
  {
    slug: 'booking-payment-policy',
    title: 'Booking & Mock Payment Policy (Demo)',
    summary: 'How demo bookings, passenger details, seats and simulated payments work.',
    content: `Demo booking and mock payment are optional extensions beyond the D-1 baseline and are clearly labelled throughout the app.

• Each booking reserves 1–4 seats for one demonstration flight and one passenger name.
• Total amount = flight base fare × seats in the flight currency.
• Payment methods are simulated only: Card (Mock), bKash (Mock), PayPal (Mock) and Bank Transfer (Demo).
• No card number, CVV, OTP, bank credential or real payment data is collected or stored.
• A mock payment can be simulated as failed (HTTP 402) and retried; successful payments receive a MOCK-… transaction reference.
• No real charge is made and no airline ticket is issued.`,
  },
  {
    slug: 'privacy-security-policy',
    title: 'Privacy & Security Policy (Demo)',
    summary: 'How FlyMate stores accounts, tokens and data during the project demonstration.',
    content: `FlyMate is a training project and uses demonstration data.

• Passwords are stored only as bcrypt hashes; password hashes are never returned by any API response.
• Authenticated API requests require a signed, expiring JWT; role and ownership checks protect Traveler and Admin resources.
• All SQL uses parameterized statements; database foreign keys and CHECK constraints protect integrity.
• Booking payment endpoints accept only a mock method label and optional failure flag — no sensitive payment credentials.
• Demo flight data, fares, policies and bookings are sample data and must not be used for real travel decisions.`,
  },
];

export function seedDatabase(db) {
  const rng = mulberry32(20261222);
  const reset = db.transaction(() => {
    db.prepare('DELETE FROM policies').run();
    db.prepare('DELETE FROM payments').run();
    db.prepare('DELETE FROM bookings').run();
    db.prepare('DELETE FROM saved_flights').run();
    db.prepare('DELETE FROM expenses').run();
    db.prepare('DELETE FROM trip_activities').run();
    db.prepare('DELETE FROM trips').run();
    db.prepare('DELETE FROM flights').run();
    db.prepare('DELETE FROM airports').run();
    db.prepare('DELETE FROM airlines').run();
    db.prepare('DELETE FROM users').run();
    try { db.prepare('DELETE FROM sqlite_sequence').run(); } catch { /* no sqlite_sequence yet */ }
  });
  reset();

  const adminHash = bcrypt.hashSync(config.adminPassword, config.bcryptRounds);
  const demoHash = bcrypt.hashSync(config.demoPassword, config.bcryptRounds);
  const now = new Date().toISOString();
  const adminId = db.prepare(
    `INSERT INTO users (name, email, password_hash, role, status, created_at) VALUES (?, ?, ?, 'admin', 'active', ?)`
  ).run('FlyMate Administrator', config.adminEmail, adminHash, now).lastInsertRowid;
  const demoId = db.prepare(
    `INSERT INTO users (name, email, password_hash, role, status, created_at) VALUES (?, ?, ?, 'traveler', 'active', ?)`
  ).run('MONDOL DIPTO', config.demoEmail, demoHash, now).lastInsertRowid;
  db.prepare(
    `INSERT INTO users (name, email, password_hash, role, status, created_at) VALUES (?, ?, ?, 'traveler', 'active', ?)`
  ).run('Mahamud Nadem', 'mahamud@example.com', demoHash, now);
  db.prepare(
    `INSERT INTO users (name, email, password_hash, role, status, created_at) VALUES (?, ?, ?, 'traveler', 'blocked', ?)`
  ).run('Blocked Demo User', 'blocked@example.com', demoHash, now);

  const airlineIds = {};
  const airlineStmt = db.prepare('INSERT INTO airlines (code, name) VALUES (?, ?)');
  for (const [code, name] of AIRLINES) airlineIds[code] = airlineStmt.run(code, name).lastInsertRowid;

  const airportIds = {};
  const airportStmt = db.prepare('INSERT INTO airports (iata_code, name, city, country, timezone) VALUES (?, ?, ?, ?, ?)');
  for (const [code, name, city, country, tz] of AIRPORTS) airportIds[code] = airportStmt.run(code, name, city, country, tz).lastInsertRowid;

  const flightStmt = db.prepare(
    `INSERT INTO flights (airline_id, origin_airport_id, destination_airport_id, flight_number, departure_at, arrival_at, cabin_class, base_fare, currency)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  // Specific demo flights matching the wireframes/demo scenarios
  const featured = [
    ['CA', 'DAC', 'PEK', 'CA106', '2026-12-28', 9 * 60 + 20, 385, 'Economy', 680.0],
    ['CZ', 'DAC', 'PEK', 'CZ392', '2026-12-28', 10 * 60 + 10, 440, 'Economy', 645.0],
    ['MU', 'DAC', 'PEK', 'MU564', '2026-12-28', 13 * 60 + 5, 435, 'Economy', 712.5],
    ['BG', 'DAC', 'PEK', 'BG087', '2026-12-28', 15 * 60 + 40, 445, 'Business', 1140.0],
    ['CA', 'DAC', 'PEK', 'CA102', '2026-12-28', 19 * 60 + 30, 385, 'Economy', 698.0],
    ['SQ', 'DAC', 'SIN', 'SQ447', '2027-01-03', 23 * 60 + 55, 265, 'Economy', 420.0],
    ['EK', 'DAC', 'DXB', 'EK585', '2027-01-12', 20 * 60 + 15, 340, 'Business', 890.0],
    ['CA', 'PEK', 'DAC', 'CA105', '2027-01-05', 10 * 60 + 0, 390, 'Economy', 665.0],
    // Popular Dhaka routes for international students (28 Dec 2026 demo date)
    ['CA', 'DAC', 'NKG', 'CA701', '2026-12-28', 9 * 60 + 15, 505, 'Economy', 620.0],
    ['MU', 'DAC', 'NKG', 'MU2821', '2026-12-28', 10 * 60 + 30, 490, 'Economy', 598.0],
    ['CZ', 'DAC', 'NKG', 'CZ6517', '2026-12-28', 13 * 60 + 20, 515, 'Economy', 635.0],
    ['CA', 'DAC', 'NKG', 'CA703', '2026-12-29', 9 * 60 + 25, 500, 'Economy', 640.0],
    ['MU', 'DAC', 'PVG', 'MU540', '2026-12-28', 9 * 60 + 40, 345, 'Economy', 530.0],
    ['CA', 'DAC', 'PVG', 'CA731', '2026-12-28', 14 * 60 + 10, 360, 'Economy', 575.0],
    ['CZ', 'DAC', 'CAN', 'CZ612', '2026-12-28', 11 * 60 + 5, 350, 'Economy', 560.0],
    ['CA', 'DAC', 'CAN', 'CA1531', '2026-12-28', 16 * 60 + 20, 370, 'Economy', 590.0],
    ['CA', 'DAC', 'CTU', 'CA430', '2026-12-28', 10 * 60 + 15, 320, 'Economy', 540.0],
    ['MU', 'DAC', 'XIY', 'MU2030', '2026-12-28', 12 * 60 + 40, 330, 'Economy', 520.0],
    ['MU', 'DAC', 'KMG', 'MU5708', '2026-12-28', 14 * 60 + 0, 310, 'Economy', 545.0],
    ['CA', 'DAC', 'HGH', 'CA715', '2026-12-28', 9 * 60 + 50, 340, 'Economy', 565.0],
    ['CZ', 'DAC', 'WUH', 'CZ8318', '2026-12-28', 15 * 60 + 10, 325, 'Economy', 550.0],
    ['CX', 'DAC', 'HKG', 'CX912', '2026-12-28', 8 * 60 + 55, 245, 'Economy', 480.0],
    ['KE', 'DAC', 'ICN', 'KE654', '2026-12-28', 11 * 60 + 30, 390, 'Economy', 620.0],
    ['JL', 'DAC', 'NRT', 'JL732', '2026-12-28', 23 * 60 + 10, 410, 'Economy', 780.0],
    ['MH', 'DAC', 'KUL', 'MH193', '2026-12-28', 10 * 60 + 20, 235, 'Economy', 430.0],
    ['TG', 'DAC', 'BKK', 'TG322', '2026-12-28', 13 * 60 + 15, 225, 'Economy', 420.0],
    ['BA', 'DAC', 'LHR', 'BA212', '2026-12-28', 20 * 60 + 5, 680, 'Economy', 980.0],
    ['CA', 'NKG', 'DAC', 'CA702', '2027-01-05', 10 * 60 + 20, 500, 'Economy', 610.0],
    ['MU', 'NKG', 'DAC', 'MU2822', '2027-01-05', 12 * 60 + 35, 490, 'Economy', 590.0],
    // Beijing -> Dhaka return flights on the same demo date (Air China Economy under $645)
    ['CA', 'PEK', 'DAC', 'CA109', '2026-12-28', 8 * 60 + 40, 390, 'Economy', 610.0],
    ['CA', 'PEK', 'DAC', 'CA111', '2026-12-28', 14 * 60 + 20, 395, 'Economy', 635.0],
    ['MU', 'PEK', 'DAC', 'MU215', '2026-12-28', 10 * 60 + 30, 420, 'Economy', 560.0],
    ['CZ', 'PEK', 'DAC', 'CZ371', '2026-12-28', 13 * 60 + 15, 430, 'Economy', 585.0],
    ['CA', 'PEK', 'DAC', 'CA113', '2026-12-29', 9 * 60 + 10, 390, 'Economy', 620.0],
    ['CA', 'PEK', 'DAC', 'CA115', '2026-12-30', 16 * 60 + 5, 395, 'Economy', 640.0],
    // Nanjing -> Dhaka return flights for same-date swap searches
    ['CA', 'NKG', 'DAC', 'CA712', '2026-12-28', 11 * 60 + 15, 490, 'Economy', 615.0],
    ['MU', 'NKG', 'DAC', 'MU2824', '2026-12-28', 13 * 60 + 40, 495, 'Economy', 590.0],
    ['CZ', 'NKG', 'DAC', 'CZ6518', '2026-12-28', 15 * 60 + 30, 500, 'Economy', 630.0],
    ['CA', 'NKG', 'DAC', 'CA714', '2026-12-29', 10 * 60 + 50, 490, 'Economy', 625.0],
  ];
  const flightIds = {};
  for (const [airline, origin, dest, number, date, depMin, durationMin, cabin, fare] of featured) {
    const info = flightStmt.run(airlineIds[airline], airportIds[origin], airportIds[dest], number, isoAt(date, depMin), isoAt(date, depMin + durationMin), cabin, fare, 'USD');
    flightIds[number] = info.lastInsertRowid;
  }

  // Generate 500 total flights deterministically
  const cabinPool = ['Economy', 'Economy', 'Economy', 'Economy', 'Economy', 'Economy', 'Economy', 'Business', 'Business', 'Premium Economy', 'First'];
  const codes = AIRPORTS.map((a) => a[0]);
  const airlineCodes = AIRLINES.map((a) => a[0]);
  const dates = [];
  for (let d = 0; d < 100; d += 1) dates.push(addDays('2026-12-22', d));
  const used = new Set();
  for (const f of featured) used.add(`${airlineIds[f[0]]}|${f[3]}|${isoAt(f[4], f[5])}`);
  const hubWeights = ['DAC', 'PEK', 'PVG', 'CAN', 'HKG', 'SIN', 'BKK', 'KUL', 'DXB', 'DOH', 'IST', 'LHR', 'CDG', 'FRA', 'NRT', 'ICN', 'DEL', 'JFK', 'SYD'];
  while (Object.keys(flightIds).length < 500) {
    let origin; let dest;
    if (rng() < 0.35) {
      origin = hubWeights[Math.floor(rng() * hubWeights.length)];
      dest = hubWeights[Math.floor(rng() * hubWeights.length)];
    } else {
      origin = codes[Math.floor(rng() * codes.length)];
      dest = codes[Math.floor(rng() * codes.length)];
    }
    if (origin === dest) continue;
    const airline = airlineCodes[Math.floor(rng() * airlineCodes.length)];
    const date = dates[Math.floor(rng() * dates.length)];
    const depMin = (6 * 60) + Math.floor(rng() * 18 * 60);
    const durationMin = 90 + Math.floor(rng() * 11 * 60);
    const flightNumber = `${airline}${100 + Math.floor(rng() * 800)}`;
    const key = `${airlineIds[airline]}|${flightNumber}|${isoAt(date, depMin)}`;
    if (used.has(key)) continue;
    const cabin = cabinPool[Math.floor(rng() * cabinPool.length)];
    let fare = 140 + durationMin * 0.55 + rng() * 220;
    if (cabin === 'Business') fare *= 2.4;
    if (cabin === 'First') fare *= 3.8;
    if (cabin === 'Premium Economy') fare *= 1.45;
    fare = Math.round(fare * 100) / 100;
    const info = flightStmt.run(airlineIds[airline], airportIds[origin], airportIds[dest], flightNumber, isoAt(date, depMin), isoAt(date, depMin + durationMin), cabin, fare, 'USD');
    used.add(key);
    flightIds[`gen-${info.lastInsertRowid}`] = info.lastInsertRowid;
  }

  // Demo trip, activities, expenses and saved flights for the demo Traveler
  const tripInfo = db.prepare(
    `INSERT INTO trips (user_id, title, destination, start_date, end_date, planned_budget, currency)
     VALUES (?, 'Winter in Beijing', 'Beijing, China', '2026-12-28', '2027-01-05', 1500.00, 'USD')`
  ).run(demoId);
  const tripId = tripInfo.lastInsertRowid;
  db.prepare(
    `INSERT INTO trips (user_id, title, destination, start_date, end_date, planned_budget, currency)
     VALUES (?, 'Spring Break in Seoul', 'Seoul, South Korea', '2027-03-20', '2027-03-27', 1100.00, 'USD')`
  ).run(demoId);
  db.prepare(
    `INSERT INTO trips (user_id, title, destination, start_date, end_date, planned_budget, currency)
     VALUES (?, 'Summer in Tokyo', 'Tokyo, Japan', '2027-07-10', '2027-07-18', 2000.00, 'USD')`
  ).run(demoId);

  const actStmt = db.prepare('INSERT INTO trip_activities (trip_id, title, activity_date, start_time, location, notes) VALUES (?, ?, ?, ?, ?, ?)');
  actStmt.run(tripId, 'Arrive at Beijing Capital Airport', '2026-12-28', '17:45', 'Terminal 3', 'Flight CA 106');
  actStmt.run(tripId, 'Forbidden City & Tiananmen Square', '2026-12-29', '09:00', 'Dongcheng District', 'Book tickets in advance');
  actStmt.run(tripId, 'Great Wall at Mutianyu', '2026-12-30', '07:30', 'Huairou District', 'Bring a warm jacket');
  actStmt.run(tripId, 'New Year lunch at Houhai', '2027-01-01', '12:30', 'Xicheng District', 'Reservation for 4');

  const expStmt = db.prepare('INSERT INTO expenses (trip_id, category, description, amount, expense_date) VALUES (?, ?, ?, ?, ?)');
  expStmt.run(tripId, 'Transport', 'Airport taxi to hotel', 45.0, '2026-12-28');
  expStmt.run(tripId, 'Accommodation', 'Hotel check-in 2 nights', 320.0, '2026-12-28');
  expStmt.run(tripId, 'Tickets', 'Forbidden City entry', 20.0, '2026-12-29');
  expStmt.run(tripId, 'Food', 'Breakfast and lunch', 34.0, '2026-12-30');
  expStmt.run(tripId, 'Tickets', 'Mutianyu Great Wall tour', 115.0, '2026-12-30');
  expStmt.run(tripId, 'Food', 'Peking duck dinner', 86.0, '2026-12-30');

  const savedStmt = db.prepare('INSERT INTO saved_flights (user_id, flight_id, saved_at) VALUES (?, ?, ?)');
  for (const [num, ts] of [['CA106', '2026-12-21T10:00:00.000Z'], ['CZ392', '2026-12-21T10:05:00.000Z'], ['SQ447', '2026-12-20T08:30:00.000Z'], ['EK585', '2026-12-19T14:15:00.000Z']]) {
    savedStmt.run(demoId, flightIds[num], ts);
  }

  // Demo booking + mock payment (optional extension; clearly labelled demo data)
  const demoBooking = db.prepare(
    `INSERT INTO bookings (booking_ref, user_id, flight_id, passenger_name, passport_number, passport_expiry, nationality, seats, total_amount, currency, status, created_at)
     VALUES ('FM-DEMO01', ?, ?, 'MONDOL DIPTO', 'A01234567', '2031-06-30', 'Bangladeshi', 1, 680.00, 'USD', 'confirmed', '2026-12-21T09:00:00.000Z')`
  ).run(demoId, flightIds.CA106);
  db.prepare(
    `INSERT INTO payments (payment_ref, booking_id, amount, currency, method, status, transaction_ref, paid_at, created_at)
     VALUES ('PAY-DEMO01', ?, 680.00, 'USD', 'card', 'paid', 'MOCK-DEMO01', '2026-12-21T09:01:00.000Z', '2026-12-21T09:01:00.000Z')`
  ).run(demoBooking.lastInsertRowid);

  const policyStmt = db.prepare('INSERT INTO policies (slug, title, summary, content, updated_at) VALUES (?, ?, ?, ?, ?)');
  for (const p of POLICIES) policyStmt.run(p.slug, p.title, p.summary, p.content, '2026-12-22T00:00:00.000Z');

  return {
    users: db.prepare('SELECT COUNT(*) AS n FROM users').get().n,
    airlines: db.prepare('SELECT COUNT(*) AS n FROM airlines').get().n,
    airports: db.prepare('SELECT COUNT(*) AS n FROM airports').get().n,
    flights: db.prepare('SELECT COUNT(*) AS n FROM flights').get().n,
    trips: db.prepare('SELECT COUNT(*) AS n FROM trips').get().n,
    activities: db.prepare('SELECT COUNT(*) AS n FROM trip_activities').get().n,
    expenses: db.prepare('SELECT COUNT(*) AS n FROM expenses').get().n,
    savedFlights: db.prepare('SELECT COUNT(*) AS n FROM saved_flights').get().n,
    bookings: db.prepare('SELECT COUNT(*) AS n FROM bookings').get().n,
    payments: db.prepare('SELECT COUNT(*) AS n FROM payments').get().n,
    policies: db.prepare('SELECT COUNT(*) AS n FROM policies').get().n,
    adminId, demoId, demoUserId: demoId,
  };
}

const isMain = process.argv[1] && process.argv[1].endsWith('seed.js');
if (isMain) {
  const db = openDb();
  initSchema(db);
  const counts = seedDatabase(db);
  console.log('FlyMate database seeded:', counts);
  console.log(`Admin login: ${config.adminEmail} / ${config.adminPassword}`);
  console.log(`Demo traveler login: ${config.demoEmail} / ${config.demoPassword}`);
  db.close();
}
