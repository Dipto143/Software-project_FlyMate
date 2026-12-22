import { roundMoney } from './budget.js';

export const CABIN_REFUND_FEE_PCT = {
  First: 0,
  Business: 10,
  'Premium Economy': 20,
  Economy: 30,
};

export const CABIN_CHANGE_FEE = {
  First: 0,
  Business: 20,
  'Premium Economy': 35,
  Economy: 50,
};

export const MAX_BOOKING_CHANGES = 2;

export function calculateRefund(totalAmount, cabinClass) {
  const total = roundMoney(totalAmount);
  const feePct = CABIN_REFUND_FEE_PCT[cabinClass] ?? 30;
  const fee = roundMoney((total * feePct) / 100);
  return {
    totalAmount: total,
    feePct,
    fee,
    refundAmount: roundMoney(total - fee),
    cabinClass,
  };
}

export function getChangeFee(cabinClass) {
  return CABIN_CHANGE_FEE[cabinClass] ?? 50;
}

export function calculateChange(newFlightBaseFare, seats, cabinClass) {
  const newBase = roundMoney(Number(newFlightBaseFare) * Number(seats));
  const changeFee = roundMoney(getChangeFee(cabinClass));
  return {
    newBase,
    changeFee,
    newTotal: roundMoney(newBase + changeFee),
    cabinClass,
  };
}

export const POLICY_SUMMARY = {
  refundFeePctByCabin: CABIN_REFUND_FEE_PCT,
  changeFeeByCabin: CABIN_CHANGE_FEE,
  maxChanges: MAX_BOOKING_CHANGES,
  currencyRule: 'Same-currency bookings only; fares and fees are charged in the booking currency.',
};
