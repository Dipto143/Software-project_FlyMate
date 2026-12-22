export function formatCurrency(amount, currency = 'USD') {
  const value = Number(amount) || 0;
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency, minimumFractionDigits: 2 }).format(value);
  } catch {
    return `${currency} ${value.toFixed(2)}`;
  }
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(`${String(dateStr).slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return String(dateStr);
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

export function formatDateTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'UTC' });
}

export function formatTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'UTC' });
}

export function formatDateTimeParts(iso) {
  if (!iso) return { date: '—', time: '—' };
  return { date: formatDate(iso), time: formatTime(iso) };
}

export function formatDuration(minutes) {
  const m = Number(minutes) || 0;
  return `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m`;
}

export function toDateTimeLocal(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 16);
}

export function fromDateTimeLocal(value) {
  if (!value) return '';
  const d = new Date(`${value}:00Z`);
  return Number.isNaN(d.getTime()) ? value : d.toISOString();
}

export const CATEGORY_COLORS = {
  Transport: { bg: '#E0F2FE', color: '#0369A1' },
  Accommodation: { bg: '#E6F9FF', color: '#0E7490' },
  Tickets: { bg: '#FEF3C7', color: '#92400E' },
  Food: { bg: '#FFE4E6', color: '#BE123C' },
  Shopping: { bg: '#DCFCE7', color: '#166534' },
  Other: { bg: '#E6EEF8', color: '#334155' },
};

export const EXPENSE_CATEGORIES = ['Transport', 'Accommodation', 'Tickets', 'Food', 'Shopping', 'Other'];
export const CABIN_CLASSES = ['Economy', 'Premium Economy', 'Business', 'First'];
