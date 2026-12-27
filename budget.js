export function roundMoney(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

export function calculateBudgetSummary(plannedBudget, totalExpenses) {
  const planned = roundMoney(plannedBudget);
  const spent = roundMoney(totalExpenses);
  return { plannedBudget: planned, totalExpenses: spent, remaining: roundMoney(planned - spent) };
}

export function isComparableCurrencies(currencies) {
  const unique = [...new Set(currencies.map((c) => String(c).toUpperCase()))];
  return { sameCurrency: unique.length === 1, currencies: unique, comparable: unique.length === 1 };
}
