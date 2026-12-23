import { FLIGHT_SELECT, mapFlight } from './flights.js';
import { roundMoney } from './budget.js';
import {
  resolveAirport, buildGuideForAirport, buildTransitGuide, INTEREST_KEYWORDS,
} from './travelGuide.js';

const round = (n) => roundMoney(Number(n) || 0);
const addDays = (dateStr, days) => {
  const d = new Date(`${dateStr}T00:00:00.000Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};
const timeOf = (iso) => (iso ? String(iso).slice(11, 16) : '');

function getAirportByCode(db, code) {
  return db.prepare('SELECT id, iata_code, name, city, country, timezone FROM airports WHERE iata_code = ?').get(String(code).toUpperCase());
}

function mapAreaScore(area, interests = []) {
  let score = 0;
  for (const interest of interests) {
    const re = INTEREST_KEYWORDS[String(interest).toLowerCase()];
    if (re && re.test(`${area.type} ${area.name} ${area.why}`)) score += 1;
  }
  return score;
}

function flightsForRoute(db, originCode, destCode, date) {
  // The AI planner budgets in USD; only USD-priced flights are considered.
  const exact = db.prepare(
    `${FLIGHT_SELECT} WHERE o.iata_code = ? AND d.iata_code = ? AND f.currency = 'USD' AND substr(f.departure_at, 1, 10) = ?
     ORDER BY f.base_fare ASC, (f.transit_airport_id IS NOT NULL) ASC, f.departure_at ASC LIMIT 24`
  ).all(originCode, destCode, date).map(mapFlight);
  if (exact.length) return { flights: exact, adjustedDate: null };
  const near = db.prepare(
    `${FLIGHT_SELECT} WHERE o.iata_code = ? AND d.iata_code = ? AND f.currency = 'USD' AND ABS(julianday(substr(f.departure_at, 1, 10)) - julianday(?)) <= 7
     ORDER BY ABS(julianday(substr(f.departure_at, 1, 10)) - julianday(?)) ASC, f.base_fare ASC LIMIT 24`
  ).all(originCode, destCode, date, date).map(mapFlight);
  if (!near.length) return { flights: [], adjustedDate: null };
  const nearestDate = near[0].departureAt.slice(0, 10);
  return { flights: near.filter((f) => f.departureAt.slice(0, 10) === nearestDate), adjustedDate: nearestDate };
}

function autoDestinations(db, originCode, date) {
  const run = (d) => db.prepare(
    `SELECT d.iata_code, d.city, d.country, MIN(f.base_fare) AS min_fare, f.currency, COUNT(*) AS flight_count
     FROM flights f JOIN airports o ON o.id = f.origin_airport_id JOIN airports d ON d.id = f.destination_airport_id
     WHERE o.iata_code = ? AND d.iata_code <> ? AND f.currency = 'USD' AND substr(f.departure_at, 1, 10) = ?
     GROUP BY d.id, f.currency ORDER BY min_fare ASC LIMIT 40`
  ).all(originCode, originCode, d);
  let rows = run(date);
  let actualDate = date;
  if (!rows.length) {
    const nearest = db.prepare(
      `SELECT substr(f.departure_at, 1, 10) AS date FROM flights f JOIN airports o ON o.id = f.origin_airport_id
       WHERE o.iata_code = ? AND f.currency = 'USD' AND ABS(julianday(substr(f.departure_at, 1, 10)) - julianday(?)) <= 7
       GROUP BY substr(f.departure_at, 1, 10)
       ORDER BY ABS(julianday(substr(f.departure_at, 1, 10)) - julianday(?)) ASC LIMIT 1`
    ).get(originCode, date, date);
    if (nearest) {
      actualDate = nearest.date;
      rows = run(actualDate);
    }
  }
  return { rows, actualDate };
}

function chooseFlight(options) {
  if (!options.length) return null;
  const cheapest = options[0];
  // Prefer a direct flight when it is close in price; otherwise take the cheapest (may include a layover).
  const direct = options.find((f) => !f.transit);
  if (direct && direct.baseFare <= cheapest.baseFare * 1.15) return direct;
  return cheapest;
}

function costEstimateForAuto(guide, flightFare, days, travelers, budget) {
  const nights = Math.max(0, days - 1);
  const rooms = Math.max(1, Math.ceil(travelers / 2));
  const hotelPerNight = Math.min(...guide.hotels.map((h) => h.nightlyUSD));
  const perDay = (budget - flightFare * travelers) / Math.max(1, days * travelers);
  const food = perDay < 55 ? 18 : perDay < 130 ? 34 : 60;
  const local = perDay < 55 ? 6 : perDay < 130 ? 10 : 18;
  const total = flightFare * travelers + hotelPerNight * nights * rooms + food * days * travelers + local * days * travelers;
  return round(total);
}

export function buildTravelPlan(db, input) {
  const originQuery = input.origin || 'DAC';
  const origin = resolveAirport(db, originQuery);
  if (!origin) {
    const err = new Error('Origin airport not found'); err.status = 400; err.code = 'ORIGIN_NOT_FOUND'; err.details = [{ field: 'origin', message: 'Choose a valid origin airport' }]; throw err;
  }
  const days = Math.max(1, Math.min(14, Number(input.days) || 5));
  const travelers = Math.max(1, Math.min(4, Number(input.travelers) || 1));
  const budget = round(input.budget);
  const interests = Array.isArray(input.interests) ? input.interests : [];
  const requestedDate = input.date;
  let fixedFlight = null;
  if (input.flightId) {
    const fixedRow = db.prepare(`${FLIGHT_SELECT} WHERE f.id = ?`).get(input.flightId);
    if (!fixedRow) {
      const err = new Error('Selected flight was not found'); err.status = 404; err.code = 'FLIGHT_NOT_FOUND';
      err.details = [{ field: 'flightId', message: 'Choose a flight that exists' }]; throw err;
    }
    fixedFlight = mapFlight(fixedRow);
    if (fixedFlight.currency !== 'USD') {
      const err = new Error('AI Travel Assistant currently plans only USD-priced flights');
      err.status = 400; err.code = 'UNSUPPORTED_CURRENCY';
      err.details = [{ field: 'flightId', message: 'Choose a USD flight or a different flight option' }];
      throw err;
    }
  }

  let destAirport = null;
  if (fixedFlight) {
    destAirport = getAirportByCode(db, fixedFlight.destination.iataCode);
  } else if (input.destination) {
    destAirport = resolveAirport(db, input.destination);
    if (!destAirport) {
      const err = new Error('Destination not found'); err.status = 404; err.code = 'DESTINATION_NOT_FOUND'; err.details = [{ field: 'destination', message: 'Choose a valid destination airport or city' }]; throw err;
    }
  }
  if (destAirport && destAirport.iata_code === origin.iata_code) {
    const err = new Error('Origin and destination must differ'); err.status = 400; err.code = 'SAME_ORIGIN_DESTINATION'; err.details = [{ field: 'destination', message: 'Destination must differ from origin' }]; throw err;
  }

  let destinationSuggested = false;
  let dateAdjusted = null;
  let flights = [];
  let chosenFlight = null;
  let chosenDate = requestedDate;
  let guide = null;

  if (fixedFlight) {
    if (fixedFlight.origin.iataCode !== origin.iata_code) {
      const err = new Error('Selected flight does not depart from the chosen origin'); err.status = 400; err.code = 'FLIGHT_ROUTE_MISMATCH'; throw err;
    }
    chosenFlight = fixedFlight;
    chosenDate = fixedFlight.departureAt.slice(0, 10);
    destAirport = getAirportByCode(db, fixedFlight.destination.iataCode);
    flights = [fixedFlight];
    guide = buildGuideForAirport(db, destAirport);
  } else if (destAirport) {
    guide = buildGuideForAirport(db, destAirport);
    const result = flightsForRoute(db, origin.iata_code, destAirport.iata_code, requestedDate);
    if (!result.flights.length) {
      const err = new Error('No flights found for this route near the selected date'); err.status = 404; err.code = 'NO_FLIGHTS'; err.details = [{ field: 'date', message: 'Try another date or destination' }]; throw err;
    }
    flights = result.flights;
    chosenFlight = chooseFlight(flights);
    chosenDate = chosenFlight.departureAt.slice(0, 10);
    if (chosenDate !== requestedDate) dateAdjusted = { requestedDate, usedDate: chosenDate };
  } else {
    // AI auto-picks an affordable destination for the given origin, date, days, travelers and budget.
    destinationSuggested = true;
    const { rows, actualDate } = autoDestinations(db, origin.iata_code, requestedDate);
    if (!rows.length) {
      const err = new Error('No departures found from this origin near the selected date'); err.status = 404; err.code = 'NO_FLIGHTS'; err.details = [{ field: 'date', message: 'Try another date or origin' }]; throw err;
    }
    if (actualDate !== requestedDate) dateAdjusted = { requestedDate, usedDate: actualDate };
    const candidates = [];
    for (const row of rows.slice(0, 24)) {
      const airport = getAirportByCode(db, row.iata_code);
      if (!airport) continue;
      const g = buildGuideForAirport(db, airport);
      const total = costEstimateForAuto(g, Number(row.min_fare), days, travelers, budget);
      const interestScore = g.areas.reduce((sum, a) => sum + mapAreaScore(a, interests), 0);
      const within = total <= budget;
      const score = (within ? 500 : 0) + interestScore * 45 - total * 0.04 - (row.flight_count > 1 ? 3 : 0);
      candidates.push({ airport, guide: g, minFare: Number(row.min_fare), total, interestScore, within, score });
    }
    candidates.sort((a, b) => b.score - a.score || a.total - b.total);
    const picked = candidates[0];
    const result = flightsForRoute(db, origin.iata_code, picked.airport.iata_code, actualDate);
    flights = result.flights;
    chosenFlight = chooseFlight(flights);
    chosenDate = chosenFlight.departureAt.slice(0, 10);
    if (chosenDate !== actualDate) dateAdjusted = { requestedDate, usedDate: chosenDate };
    destAirport = picked.airport;
    guide = picked.guide;
  }

  const endDate = addDays(chosenDate, days - 1);
  const nights = Math.max(0, days - 1);
  const rooms = Math.max(1, Math.ceil(travelers / 2));
  const flightTotal = round(chosenFlight.baseFare * travelers);

  // Suggest a stay tier that fits the remaining budget after flights, food and local transport.
  const roughPerDay = (budget - flightTotal) / Math.max(1, days * travelers);
  const style = roughPerDay < 55 ? 'budget' : roughPerDay < 130 ? 'balanced' : 'comfort';
  const foodPerPersonDay = style === 'budget' ? 18 : style === 'balanced' ? 34 : 60;
  const localPerPersonDay = style === 'budget' ? 6 : style === 'balanced' ? 10 : 18;
  const foodTotal = round(foodPerPersonDay * days * travelers);
  const localTotal = round(localPerPersonDay * days * travelers);
  const hotels = guide.hotels;
  let hotel = hotels[0];
  let stayTotal = 0;
  if (nights > 0) {
    const stayBudget = budget - flightTotal - foodTotal - localTotal;
    const affordable = hotels.filter((h) => h.nightlyUSD * nights * rooms <= stayBudget).sort((a, b) => b.nightlyUSD - a.nightlyUSD);
    hotel = affordable[0] || [...hotels].sort((a, b) => a.nightlyUSD - b.nightlyUSD)[0];
    stayTotal = round(hotel.nightlyUSD * nights * rooms);
  } else {
    hotel = hotels.find((h) => /Transit/.test(h.tier)) || hotels[hotels.length - 1];
    stayTotal = 0;
  }

  const rankedAreas = [...guide.areas]
    .map((a) => ({ ...a, matchScore: mapAreaScore(a, interests) }))
    .sort((a, b) => b.matchScore - a.matchScore || a.entryUSD - b.entryUSD || a.durationHours - b.durationHours);
  const maxAreas = Math.min(rankedAreas.length, Math.max(2, days + 1));
  const areaBudget = budget - flightTotal - stayTotal - foodTotal - localTotal;
  const selectedAreas = [];
  let activitiesTotal = 0;
  for (const area of rankedAreas) {
    if (selectedAreas.length >= maxAreas) break;
    const add = area.entryUSD * travelers;
    if (activitiesTotal + add <= Math.max(0, areaBudget) || selectedAreas.length < 2) {
      // Keep at least two good suggestions only if they are free or fit; otherwise show them as optional.
      if (activitiesTotal + add <= Math.max(0, areaBudget)) {
        selectedAreas.push(area);
        activitiesTotal += add;
      }
    }
  }
  // If budget is tight, still show the top area as an optional paid suggestion list below.
  const estimatedTotal = round(flightTotal + stayTotal + foodTotal + localTotal + activitiesTotal);
  const remaining = round(budget - estimatedTotal);
  const withinBudget = remaining >= 0;

  // Transit guidance when the chosen flight includes a layover.
  let transitGuide = null;
  if (chosenFlight.transit) {
    const transitAirport = getAirportByCode(db, chosenFlight.transit.airport.iataCode);
    if (transitAirport) transitGuide = buildTransitGuide(db, transitAirport, chosenFlight.transit.layoverMinutes);
  }

  // Day-by-day plan (becomes real itinerary activities when added to a trip).
  const itinerary = [];
  const pushItem = (day, time, title, location, notes, kind) => {
    itinerary.push({ day, activityDate: addDays(chosenDate, day - 1), startTime: time, title, location, notes, kind });
  };
  const transitNote = chosenFlight.transit ? `1 stop via ${chosenFlight.transit.airport.iataCode} (${chosenFlight.transit.airport.city}) · layover ${chosenFlight.transit.layoverMinutes} min` : 'Direct flight';
  pushItem(1, timeOf(chosenFlight.departureAt), `Flight ${chosenFlight.airline.name} ${chosenFlight.flightNumber} to ${guide.city}`,
    `${chosenFlight.origin.iataCode} → ${chosenFlight.destination.iataCode}`, `${chosenFlight.cabinClass} · departs ${timeOf(chosenFlight.departureAt)} · ${transitNote}`, 'flight');
  let areaIdx = 0;
  const nextArea = () => (areaIdx < selectedAreas.length ? selectedAreas[areaIdx++] : null);

  if (nights > 0) {
    pushItem(1, '15:00', `Check in at ${hotel.name}`, `${hotel.area}, ${guide.city}`, `${hotel.tier} · ${hotel.perks.join(', ')} · indicative $${hotel.nightlyUSD}/night`, 'hotel');
  }
  if (days === 1) {
    const firstArea = nextArea();
    if (firstArea) pushItem(1, '11:30', firstArea.name, firstArea.area, `${firstArea.type} · ${firstArea.bestTime} · ${firstArea.why}`, 'area');
    pushItem(1, '17:30', `Try ${guide.foods[0]} before departure`, guide.areas[0]?.area || guide.city, 'Short food stop near the airport transfer', 'food');
  } else {
    const arrivalArea = selectedAreas.find((a) => a.durationHours <= 2.5) || null;
    if (arrivalArea) {
      areaIdx = Math.max(areaIdx, selectedAreas.indexOf(arrivalArea) + 1);
      pushItem(1, '17:00', arrivalArea.name, arrivalArea.area, `Easy first-day explore · ${arrivalArea.type} · ${arrivalArea.why}`, 'area');
    }
    pushItem(1, '19:30', `Dinner — try ${guide.foods[0]}`, arrivalArea?.area || hotel.area, 'Local restaurant near your stay', 'food');
    for (let d = 2; d < days; d += 1) {
      const a1 = nextArea();
      const a2 = nextArea();
      if (a1) pushItem(d, '09:30', a1.name, a1.area, `${a1.type} · ${a1.durationHours}h · ${a1.bestTime} · ${a1.why}`, 'area');
      pushItem(d, '13:00', `Lunch — ${guide.foods[(d - 2) % guide.foods.length]}`, a1?.area || hotel.area, 'Try a local spot recommended by your hotel', 'food');
      if (a2) pushItem(d, '15:00', a2.name, a2.area, `${a2.type} · ${a2.durationHours}h · ${a2.why}`, 'area');
      if (!a1 && !a2) pushItem(d, '10:00', `Free morning in ${guide.city}`, hotel.area, 'Explore nearby cafés, markets or revisit a favourite area', 'area');
    }
    const lastDayArea = nextArea();
    if (lastDayArea) pushItem(days, '09:30', lastDayArea.name, lastDayArea.area, `${lastDayArea.type} · ${lastDayArea.why}`, 'area');
    pushItem(days, '12:30', `Check out & airport transfer to ${destAirport.iata_code}`, hotel.area, `Allow ${guide.transfer}`, 'hotel');
  }
  if (itinerary.length > 0) {
    const last = itinerary[itinerary.length - 1];
    if (!/airport transfer/i.test(last.title) && days === 1) {
      pushItem(1, '19:00', `Return / onward flight from ${destAirport.iata_code}`, `${destAirport.iata_code} Airport`, 'Search return flights from the flight search page', 'flight');
    }
  }

  const flightOptions = flights.slice(0, 5).map((f) => ({
    id: f.id, flightNumber: f.flightNumber, airlineName: f.airline.name,
    departureAt: f.departureAt, arrivalAt: f.arrivalAt, durationMinutes: f.durationMinutes,
    baseFare: f.baseFare, currency: f.currency, cabinClass: f.cabinClass, transit: f.transit,
  }));

  const tips = [
    chosenFlight.transit
      ? `Your selected flight has a ${chosenFlight.transit.layoverMinutes}-minute layover at ${chosenFlight.transit.airport.city} (${chosenFlight.transit.airport.iataCode}) — layover stays and short-area ideas are included below.`
      : 'Your selected flight is direct — no transit stay is needed.',
    `Estimated costs assume ${travelers} traveller(s), ${days} day(s) (${nights} night(s)), ${rooms} room(s) and USD planning rates.`,
    withinBudget ? `The plan fits your budget with about $${remaining.toFixed(2)} left for shopping or extras.` : `The plan is about $${Math.abs(remaining).toFixed(2)} over budget — choose a cheaper flight/date, a budget stay or fewer days.`,
    `Best time to visit ${guide.city}: ${guide.bestTime}.`,
    destinationSuggested ? `AI picked ${guide.city} from affordable departures matching your date, budget and interests. Change destination or pick another flight to compare.` : 'You chose this destination — adjust the flight option to re-plan around a different fare or layover.',
  ];

  return {
    origin: { iataCode: origin.iata_code, name: origin.name, city: origin.city, country: origin.country },
    destination: { iataCode: destAirport.iata_code, name: destAirport.name, city: destAirport.city, country: destAirport.country },
    requestedDate, startDate: chosenDate, endDate, days, nights, travelers, rooms, budget, currency: 'USD',
    destinationSuggested, dateAdjusted, style: `${style[0].toUpperCase()}${style.slice(1)} style`,
    flight: chosenFlight, flightOptions,
    guide: {
      airportCode: destAirport.iata_code, city: guide.city, country: guide.country, tagline: guide.tagline,
      bestTime: guide.bestTime, transfer: guide.transfer, foods: guide.foods, hotels: guide.hotels, areas: guide.areas,
      note: guide.note,
    },
    selectedFlightId: chosenFlight.id,
    transit: transitGuide,
    hotel,
    selectedAreas,
    optionalAreas: rankedAreas.filter((a) => !selectedAreas.some((s) => s.id === a.id)),
    costs: {
      flightTotal, stayTotal, foodTotal, localTotal, activitiesTotal,
      estimatedTotal, remaining, withinBudget,
      lines: [
        { key: 'flights', label: `Flights (${travelers} × ${chosenFlight.currency} ${chosenFlight.baseFare.toFixed(2)})`, amount: flightTotal, icon: '✈️' },
        { key: 'stay', label: nights > 0 ? `Stay (${nights} night${nights > 1 ? 's' : ''} × ${rooms} room${rooms > 1 ? 's' : ''})` : 'Stay (day trip — no overnight)', amount: stayTotal, icon: '🏨' },
        { key: 'food', label: `Food (${days} day${days > 1 ? 's' : ''} × ${travelers})`, amount: foodTotal, icon: '🍜' },
        { key: 'local', label: 'Airport transfers & local transport', amount: localTotal, icon: '🚇' },
        { key: 'activities', label: `Entries & activities (${selectedAreas.length} selected)`, amount: activitiesTotal, icon: '🎟️' },
      ],
    },
    itinerary,
    tips,
    note: guide.note,
  };
}
