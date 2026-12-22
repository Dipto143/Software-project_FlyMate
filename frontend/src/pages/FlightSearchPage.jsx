import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert, Box, Button, Card, Checkbox, Chip, IconButton, MenuItem, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, TextField, Typography,
} from '@mui/material';
import api, { getApiError } from '../api/client.js';
import { PageHeader, LoadingBox, EmptyState } from '../components/UI.jsx';
import AirportAutocomplete from '../components/SearchableSelect.jsx';
import { CABIN_CLASSES, formatCurrency, formatDate, formatDuration, formatTime, formatDateTimeParts } from '../utils/format.js';

const DEFAULT_FORM = { origin: 'DAC', destination: 'PEK', date: '2026-12-28', airline: '', cabinClass: '', maxPrice: '', sort: 'departure_asc' };

const cabinChip = (cabin) => {
  const map = {
    Economy: { bg: '#E6F0FF', color: '#1F4E9C' },
    'Premium Economy': { bg: '#E7F8FF', color: '#0E7F8C' },
    Business: { bg: '#FFF0D5', color: '#A15C07' },
    First: { bg: '#FFE1E9', color: '#BE185D' },
  };
  const s = map[cabin] || map.Economy;
  return <Chip label={cabin} size="small" sx={{ bgcolor: s.bg, color: s.color, fontSize: 11 }} />;
};

export default function FlightSearchPage() {
  const navigate = useNavigate();
  const [airports, setAirports] = useState([]);
  const [airlines, setAirlines] = useState([]);
  const [form, setForm] = useState(DEFAULT_FORM);
  const [results, setResults] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [savingId, setSavingId] = useState(null);
  const [calendar, setCalendar] = useState([]);
  const [fallbackNotice, setFallbackNotice] = useState('');

  const buildFlightParams = (criteria, page, keys) => {
    const params = { page, limit: 10, sort: criteria.sort || 'departure_asc' };
    keys.forEach((key) => {
      if (criteria[key] !== '' && criteria[key] !== null && criteria[key] !== undefined) params[key] = criteria[key];
    });
    return params;
  };

  const runSearch = async (criteria, page = 1) => {
    setLoading(true);
    setError('');
    setMessage('');
    setFallbackNotice('');
    try {
      const exactParams = buildFlightParams(criteria, page, ['origin', 'destination', 'date', 'airline', 'cabinClass', 'maxPrice']);
      const { data } = await api.get('/flights', { params: exactParams });

      if (data.data.length > 0 || data.pagination.total > 0) {
        setResults(data.data);
        setPagination(data.pagination);
        setSelectedIds([]);
        return;
      }

      // No exact match: first retry with route + date only (relax airline / cabin / max fare)
      const hasExtraFilters = Boolean(criteria.airline || criteria.cabinClass || criteria.maxPrice !== '');
      if (hasExtraFilters && criteria.origin && criteria.destination) {
        const relaxedParams = buildFlightParams(criteria, page, ['origin', 'destination', 'date']);
        const relaxed = await api.get('/flights', { params: relaxedParams });
        if (relaxed.data.data.length > 0) {
          setResults(relaxed.data.data);
          setPagination(relaxed.data.pagination);
          setSelectedIds([]);
          setFallbackNotice(`No exact match for the selected Airline / Cabin class / Max fare filters. Showing all ${relaxed.data.pagination.total} demo flight(s) for ${criteria.origin} → ${criteria.destination} on ${criteria.date} instead.`);
          return;
        }
      }

      // Still empty: show available flights for the same route on other demo dates
      if (criteria.origin && criteria.destination) {
        const anyDateParams = { origin: criteria.origin, destination: criteria.destination, page, limit: 10, sort: criteria.sort || 'departure_asc' };
        const anyDate = await api.get('/flights', { params: anyDateParams });
        if (anyDate.data.data.length > 0) {
          setResults(anyDate.data.data);
          setPagination(anyDate.data.pagination);
          setSelectedIds([]);
          setFallbackNotice(`No demo flights found for ${criteria.date || 'the selected date'} on ${criteria.origin} → ${criteria.destination}. Showing ${anyDate.data.pagination.total} available flight(s) on this route across other demo dates — use the price calendar to pick a date.`);
          return;
        }
      }

      setResults([]);
      setPagination(data.pagination);
      setSelectedIds([]);
    } catch (err) {
      setError(getApiError(err, 'Could not load flights'));
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [airportsRes, airlinesRes] = await Promise.all([api.get('/airports'), api.get('/airlines')]);
        if (!cancelled) { setAirports(airportsRes.data.data); setAirlines(airlinesRes.data.data); }
      } catch { /* catalogue failure should not block flight search */ }
    })();
    let initial = { ...DEFAULT_FORM };
    try {
      const raw = sessionStorage.getItem('flymate_quick_search');
      if (raw) {
        const q = JSON.parse(raw);
        initial = { ...initial, origin: q.origin || initial.origin, destination: q.destination || initial.destination, date: q.date || initial.date };
        sessionStorage.removeItem('flymate_quick_search');
      }
    } catch { /* ignore */ }
    setForm(initial);
    runSearch(initial, 1);
    loadCalendar(initial);
    return () => { cancelled = true; };
  }, []);

  const loadCalendar = async (criteria) => {
    if (!criteria.origin || !criteria.destination || !criteria.date) { setCalendar([]); return; }
    try {
      const { data } = await api.get('/flights/price-calendar', {
        params: { origin: criteria.origin, destination: criteria.destination, from: criteria.date, days: 7 },
      });
      setCalendar(data.data || []);
    } catch { setCalendar([]); }
  };

  const selectCalendarDate = (date) => {
    const next = { ...form, date };
    setForm(next);
    runSearch(next, 1);
    loadCalendar(next);
  };

  const swapRoute = () => {
    if (!form.origin || !form.destination) return;
    const next = { ...form, origin: form.destination, destination: form.origin };
    setForm(next);
    runSearch(next, 1);
    loadCalendar(next);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    runSearch(form, 1);
    loadCalendar(form);
  };

  const toggleCompare = (id) => {
    setMessage('');
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 4) {
        setMessage('You can compare up to 4 flights at a time.');
        return prev;
      }
      return [...prev, id];
    });
  };

  const saveFlight = async (flight) => {
    setSavingId(flight.id);
    setMessage('');
    try {
      await api.post('/saved-flights', { flightId: flight.id });
      setMessage(`Saved ${flight.airline.name} ${flight.flightNumber} to your saved flights.`);
    } catch (err) {
      setMessage(getApiError(err, 'Could not save flight'));
    } finally {
      setSavingId(null);
    }
  };

  const compareSelected = () => {
    if (selectedIds.length < 2) {
      setMessage('Select at least two flights to compare.');
      return;
    }
    navigate(`/flights/compare?ids=${selectedIds.join(',')}`);
  };

  return (
    <Box>
      <PageHeader title="Search flights" subtitle="Demo flight catalogue · sample fares, not live availability" />

      <Card sx={{ p: 2, mb: 2.5, borderTop: '5px solid #2363EA', background: 'linear-gradient(135deg, #E7F0FF 0%, #FFFFFF 65%, #E8FAF6 100%)' }}>
        <Box component="form" onSubmit={handleSearch} sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 1.2, alignItems: 'end' }}>
          <Box sx={{ gridColumn: 'span 2', display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto minmax(0, 1fr)', gap: 1, alignItems: 'end', minWidth: 0 }}>
            <AirportAutocomplete label="Origin" airports={airports} value={form.origin} onChange={(code) => setForm({ ...form, origin: code })} />
            <IconButton
              onClick={swapRoute}
              disabled={!form.origin || !form.destination}
              aria-label="Swap origin and destination"
              title="Swap origin & destination"
              sx={{
                width: 36, height: 36, mb: '1px',
                border: '2px solid #FFFFFF',
                background: 'linear-gradient(135deg, #2363EA 0%, #14B7A5 100%)',
                color: '#FFFFFF',
                boxShadow: '0 4px 12px rgba(35,99,234,0.32)',
                transition: 'transform .25s ease, background .25s ease',
                '&:hover': {
                  background: 'linear-gradient(135deg, #F97216 0%, #8C5BF4 100%)',
                  transform: 'rotate(180deg)',
                },
                '&.Mui-disabled': { background: '#CBD5E1', color: '#FFFFFF', border: '2px solid #E2E8F0' },
              }}
            >
              <span style={{ fontSize: 20, fontWeight: 900, lineHeight: 1 }}>⇄</span>
            </IconButton>
            <AirportAutocomplete label="Destination" airports={airports} value={form.destination} onChange={(code) => setForm({ ...form, destination: code })} />
          </Box>
          <TextField label="Departure date" type="date" InputLabelProps={{ shrink: true }} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          <TextField select label="Airline" value={form.airline} onChange={(e) => setForm({ ...form, airline: e.target.value })}>
            <MenuItem value="">Any airline</MenuItem>
            {airlines.map((a) => <MenuItem key={a.id} value={a.code}>{a.name}</MenuItem>)}
          </TextField>
          <TextField select label="Cabin class" value={form.cabinClass} onChange={(e) => setForm({ ...form, cabinClass: e.target.value })}>
            <MenuItem value="">Any cabin</MenuItem>
            {CABIN_CLASSES.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
          </TextField>
          <TextField label="Max fare (USD)" type="number" inputProps={{ min: 0 }} value={form.maxPrice} onChange={(e) => setForm({ ...form, maxPrice: e.target.value })} />
          <Button type="submit" variant="contained" sx={{ height: 40 }}>Search</Button>
        </Box>
      </Card>

      <Card sx={{ p: 1.7, mb: 2.2, borderTop: '4px solid #F97216', background: 'linear-gradient(135deg, #FFE8D3 0%, #FFFAF2 60%, #FFF4E8 100%)' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1, mb: 1.2 }}>
          <Box>
            <Typography sx={{ fontSize: 13.5, fontWeight: 800, color: '#10254F' }}>Price calendar · next 7 days</Typography>
            <Typography sx={{ fontSize: 11.5, color: '#5B6B82' }}>Lowest demo fare per day · click a date to search</Typography>
          </Box>
          <Chip label="Fare preview · next 7 days" size="small" sx={{ bgcolor: '#FFF0DC', color: '#9A3B00', fontWeight: 800, fontSize: 10.5 }} />
        </Box>
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 1 }}>
          {calendar.map((day) => {
            const active = day.date === form.date;
            return (
              <Box
                component="button"
                type="button"
                key={day.date}
                onClick={() => selectCalendarDate(day.date)}
                sx={{
                  border: active ? '2px solid #F97216' : '1.5px solid #D9E4F5',
                  background: active ? '#FFF3E3' : '#FFFFFF',
                  borderRadius: 2.5, p: 1.1, textAlign: 'left', cursor: 'pointer',
                  opacity: day.available ? 1 : 0.55, fontFamily: 'inherit',
                  transition: 'border-color .15s ease, transform .15s ease',
                  '&:hover': { borderColor: '#FF9F4A', transform: 'translateY(-1px)' },
                }}
              >
                <Typography sx={{ fontSize: 10.5, fontWeight: 800, color: '#5B6B82', textTransform: 'uppercase' }}>{formatDate(day.date).slice(0, 6)}</Typography>
                <Typography sx={{ fontSize: 14, fontWeight: 900, color: active ? '#E8590C' : (day.available ? '#10254F' : '#8494AA') }}>
                  {day.available ? formatCurrency(day.lowestFare, day.currency) : '—'}
                </Typography>
                <Typography sx={{ fontSize: 10, color: '#6B7C93' }}>{day.available ? 'lowest' : 'no flights'}</Typography>
              </Box>
            );
          })}
        </Box>
      </Card>

      {fallbackNotice && (
        <Alert
          severity="info"
          sx={{ mb: 2, borderRadius: 3, background: 'linear-gradient(90deg,#E7EFFF,#E4FAF6)', color: '#10254F' }}
          action={(
            <Button
              color="inherit"
              size="small"
              sx={{ whiteSpace: 'nowrap', fontWeight: 800 }}
              onClick={() => {
                const next = { ...form, airline: '', cabinClass: '', maxPrice: '' };
                setForm(next);
                runSearch(next, 1);
                loadCalendar(next);
              }}
            >
              Reset filters
            </Button>
          )}
        >
          {fallbackNotice}
        </Alert>
      )}
      {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 3 }}>{error}</Alert>}
      {message && <Alert severity={message.toLowerCase().includes('could not') || message.includes('up to') || message.includes('at least') ? 'warning' : 'success'} sx={{ mb: 2, borderRadius: 3 }}>{message}</Alert>}

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.2 }}>
        <Typography sx={{ fontSize: 14 }}>
          <Box component="span" sx={{ fontWeight: 800, color: '#10254F' }}>{pagination.total} flights found</Box>
          <Box component="span" sx={{ color: '#64748B', fontSize: 12, ml: 1 }}>· sample demonstration data</Box>
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center' }}>
          <TextField select label="Sort" value={form.sort} onChange={(e) => { const next = { ...form, sort: e.target.value }; setForm(next); runSearch(next, 1); }} sx={{ width: 180 }}>
            <MenuItem value="departure_asc">Departure (earliest)</MenuItem>
            <MenuItem value="departure_desc">Departure (latest)</MenuItem>
            <MenuItem value="price_asc">Fare (lowest)</MenuItem>
            <MenuItem value="price_desc">Fare (highest)</MenuItem>
          </TextField>
        </Box>
      </Box>

      <Card sx={{ overflow: 'hidden' }}>
        {loading ? <LoadingBox label="Searching demo flights…" /> : results.length === 0 ? (
          <EmptyState title="No flights match your filters" subtitle="Try another route, date, cabin class or increase the maximum fare." />
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell padding="checkbox">Compare</TableCell>
                  <TableCell>Airline / Flight</TableCell>
                  <TableCell>Route</TableCell>
                  <TableCell>Departure</TableCell>
                  <TableCell>Arrival</TableCell>
                  <TableCell>Duration</TableCell>
                  <TableCell>Cabin</TableCell>
                  <TableCell align="right">Fare</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {results.map((f) => {
                  const dep = formatDateTimeParts(f.departureAt);
                  const arr = formatDateTimeParts(f.arrivalAt);
                  const nextDay = formatDate(f.departureAt) !== formatDate(f.arrivalAt);
                  return (
                    <TableRow key={f.id} hover>
                      <TableCell padding="checkbox">
                        <Checkbox checked={selectedIds.includes(f.id)} onChange={() => toggleCompare(f.id)} size="small" />
                      </TableCell>
                      <TableCell>
                        <Typography sx={{ fontSize: 13, fontWeight: 800, color: '#1F2937' }}>{f.airline.name}</Typography>
                        <Typography sx={{ fontSize: 11.5, color: '#64748B' }}>{f.flightNumber}</Typography>
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>{f.origin.iataCode} → {f.destination.iataCode}</TableCell>
                      <TableCell>
                        <Typography sx={{ fontSize: 12.5, fontWeight: 700 }}>{formatTime(f.departureAt)}</Typography>
                        <Typography sx={{ fontSize: 11, color: '#64748B' }}>{formatDate(f.departureAt)}</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography sx={{ fontSize: 12.5, fontWeight: 700 }}>{formatTime(f.arrivalAt)}{nextDay ? ' +1' : ''}</Typography>
                        <Typography sx={{ fontSize: 11, color: '#64748B' }}>{formatDate(f.arrivalAt)}</Typography>
                      </TableCell>
                      <TableCell>{formatDuration(f.durationMinutes)}</TableCell>
                      <TableCell>{cabinChip(f.cabinClass)}</TableCell>
                      <TableCell align="right"><Typography sx={{ fontWeight: 800, color: '#10254F' }}>{formatCurrency(f.baseFare, f.currency)}</Typography></TableCell>
                      <TableCell align="right">
                        <Box sx={{ display: 'flex', gap: 0.6, justifyContent: 'flex-end' }}>
                          <Button size="small" variant="outlined" onClick={() => saveFlight(f)} disabled={savingId === f.id}>
                            {savingId === f.id ? 'Saving…' : 'Save'}
                          </Button>
                          <Button size="small" variant="contained" color="secondary" onClick={() => navigate(`/bookings/new?flightId=${f.id}`)}>
                            Book
                          </Button>
                        </Box>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Card>

      {!loading && results.length > 0 && (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
          <Typography sx={{ fontSize: 12.5, color: '#64748B' }}>{selectedIds.length} flight(s) selected for comparison</Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center' }}>
            <Button size="small" variant="text" onClick={() => setSelectedIds([])} disabled={selectedIds.length === 0}>Clear selection</Button>
            <Button size="small" variant="outlined" disabled={pagination.page <= 1} onClick={() => runSearch(form, pagination.page - 1)}>Previous</Button>
            <Typography sx={{ fontSize: 12.5, color: '#64748B' }}>Page {pagination.page} of {Math.max(pagination.totalPages, 1)}</Typography>
            <Button size="small" variant="outlined" disabled={pagination.page >= pagination.totalPages} onClick={() => runSearch(form, pagination.page + 1)}>Next</Button>
            <Button variant="contained" onClick={compareSelected} disabled={selectedIds.length < 2}>Compare selected ({selectedIds.length})</Button>
          </Box>
        </Box>
      )}
    </Box>
  );
}
