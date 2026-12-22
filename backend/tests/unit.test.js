import { describe, it, expect } from 'vitest';
import { deriveDurationMinutes, isValidPassword, isValidDate, isDateWithinRange, normalizeCurrency } from '../src/utils/validation.js';
import { calculateBudgetSummary, isComparableCurrencies, roundMoney } from '../src/services/budget.js';
import { mapFlight } from '../src/services/flights.js';
import { calculateRefund, calculateChange, getChangeFee, MAX_BOOKING_CHANGES } from '../src/services/bookingPolicy.js';

describe('FlyMate unit tests', () => {
  it('UT-01 derives flight duration in minutes from timestamps', () => {
    expect(deriveDurationMinutes('2026-12-28T09:20:00.000Z', '2026-12-28T15:45:00.000Z')).toBe(385);
    expect(deriveDurationMinutes('bad', '2026-12-28T15:45:00.000Z')).toBe(0);
  });

  it('UT-02 validates password policy (8–72 chars, letter + digit)', () => {
    expect(isValidPassword('Traveler123')).toBe(true);
    expect(isValidPassword('Admin123!')).toBe(true);
    expect(isValidPassword('short1')).toBe(false);
    expect(isValidPassword('onlyletters')).toBe(false);
    expect(isValidPassword('12345678')).toBe(false);
  });

  it('UT-03 validates calendar dates in YYYY-MM-DD format', () => {
    expect(isValidDate('2026-12-28')).toBe(true);
    expect(isValidDate('2026-02-30')).toBe(false);
    expect(isValidDate('28-12-2026')).toBe(false);
    expect(isDateWithinRange('2026-12-30', '2026-12-28', '2027-01-05')).toBe(true);
    expect(isDateWithinRange('2027-01-06', '2026-12-28', '2027-01-05')).toBe(false);
  });

  it('UT-04 calculates trip budget summary with money rounding', () => {
    expect(calculateBudgetSummary(1500, 620)).toEqual({ plannedBudget: 1500, totalExpenses: 620, remaining: 880 });
    expect(roundMoney(0.1 + 0.2)).toBe(0.3);
    expect(calculateBudgetSummary(100, 130).remaining).toBe(-30);
  });

  it('UT-05 detects comparable flight currencies', () => {
    expect(isComparableCurrencies(['USD', 'USD', 'usd'])).toEqual({ sameCurrency: true, currencies: ['USD'], comparable: true });
    expect(isComparableCurrencies(['USD', 'EUR'])).toEqual({ sameCurrency: false, currencies: ['USD', 'EUR'], comparable: false });
  });

  it('UT-06 normalizes currency codes and maps flight rows with derived duration', () => {
    expect(normalizeCurrency(' usd ')).toBe('USD');
    const mapped = mapFlight({
      id: 1, airline_id: 1, airline_code: 'CA', airline_name: 'Air China',
      flight_number: 'CA106',
      origin_id: 1, origin_iata: 'DAC', origin_name: 'Hazrat Shahjalal International Airport', origin_city: 'Dhaka', origin_country: 'Bangladesh',
      destination_id: 2, destination_iata: 'PEK', destination_name: 'Beijing Capital International Airport', destination_city: 'Beijing', destination_country: 'China',
      departure_at: '2026-12-28T09:20:00.000Z', arrival_at: '2026-12-28T15:45:00.000Z',
      cabin_class: 'Economy', base_fare: 680, currency: 'USD',
    });
    expect(mapped.durationMinutes).toBe(385);
    expect(mapped.airline.code).toBe('CA');
    expect(mapped.origin.iataCode).toBe('DAC');
    expect(mapped.baseFare).toBe(680);
  });

  it('UT-07 calculates cabin-based refund fees and refund amounts', () => {
    expect(calculateRefund(1000, 'Economy')).toMatchObject({ feePct: 30, fee: 300, refundAmount: 700 });
    expect(calculateRefund(1000, 'Premium Economy')).toMatchObject({ feePct: 20, fee: 200, refundAmount: 800 });
    expect(calculateRefund(1000, 'Business')).toMatchObject({ feePct: 10, fee: 100, refundAmount: 900 });
    expect(calculateRefund(1000, 'First')).toMatchObject({ feePct: 0, fee: 0, refundAmount: 1000 });
    expect(calculateRefund(1290, 'Economy')).toMatchObject({ fee: 387, refundAmount: 903 });
  });

  it('UT-08 calculates flight change fees, new total and change limit', () => {
    expect(getChangeFee('First')).toBe(0);
    expect(getChangeFee('Business')).toBe(20);
    expect(getChangeFee('Premium Economy')).toBe(35);
    expect(getChangeFee('Economy')).toBe(50);
    expect(getChangeFee('Unknown')).toBe(50);
    expect(calculateChange(645, 2, 'Economy')).toEqual({ newBase: 1290, changeFee: 50, newTotal: 1340, cabinClass: 'Economy' });
    expect(MAX_BOOKING_CHANGES).toBe(2);
  });
});
