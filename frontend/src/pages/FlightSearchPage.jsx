import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert, Box, Button, Card, Checkbox, Chip, IconButton, MenuItem, Tab, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, Tabs, TextField, Typography,
} from '@mui/material';
import api, { getApiError } from '../api/client.js';
import { PageHeader, LoadingBox, EmptyState } from '../components/UI.jsx';
import AirportAutocomplete from '../components/SearchableSelect.jsx';
import TravelGuidePanel from '../components/TravelGuidePanel.jsx';
import { CABIN_CLASSES, formatCurrency, formatDate, formatDuration, formatTime } from '../utils/format.js';

const DEFAULT_FORM = {
  origin: 'DAC', destination: 'PEK', date: '2026-12-28', returnDate: '',
  airline: '', cabinClass: '', maxPrice: '', sort: 'departure_asc',
};
const EMPTY_PAGINATION = { page: 1, limit: 10, total: 0, totalPages: 0 };

const addDays = (dateStr, days) => {
  const d = new Date(`${dateStr}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return dateStr;
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

const nightsBetween = (start, end) => {
  if (!start || !end) return 0;
  const a = new Date(`${start}T00:00:00Z`);
  const b = new Date(`${end}T00:00:00Z`);
  if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return 0;
  return Math.max(0, Math.round((b - a) / 86400000));
};

const cabinChip = (cabin) => {
  const map = {
    Economy: { bg: '#E6F0FF', color: '#1F4E9C' },
    'Premium Economy': { bg: '#E7F8FF', color: '#0F9E95' },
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
  const [tripType, setTripType] = useState('one_way'); // 'one_way' | 'round_trip'
  const [form, setForm] = useState(DEFAULT_FORM);
  const [results, setResults] = useState([]);
  const [pagination, setPagination] = useState(EMPTY_PAGINATION);
  const [returnResults, setReturnResults] = useState([]);
  const [returnPagination, setReturnPagination] = useState(EMPTY_PAGINATION);
  const [activeLeg, setActiveLeg] = useState('outbound');
  const [notices, setNotices] = useState({ outbound: '', return: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [savingId, setSavingId] = useState(null);
  const [calendar, setCalendar] = useState([]);
  const [selectedTransitId, setSelectedTransitId] = useState(null);

  const isRound = tripType === 'round_trip';
  const displayResults = isRound && activeLeg === 'return' ? returnResults : results;
  const displayPagination = isRound && activeLeg === 'return' ? returnPagination : pagination;
  const activeNotice = notices[isRound ? activeLeg : 'outbound'];
  const nights = isRound ? nightsBetween(form.date, form.returnDate) : 0;
  const transitFlights = displayResults.filter((f) => f.transit);
  const activeTransitFlight = transitFlights.find((f) => f.id === selectedTransitId) || transitFlights[0] || null;
  const guideDestination = isRound && activeLeg === 'return' ? form.origin : form.destination;

  const buildFlightParams = (criteria, page, keys) => {
    const params = { page, limit: 10, sort: criteria.sort || 'departure_asc' };
    keys.forEach((key) => {
      if (criteria[key] !== '' && criteria[key] !== null && criteria[key] !== undefined) params[key] = criteria[key];
    });
    return params;
  };

  const returnCriteria = (criteria) => ({
    ...criteria,
    origin: criteria.destination,
    destination: criteria.origin,
    date: criteria.returnDate,
  });

  // Fetch one leg; on no exact match, relax filters and finally show other dates on the route.
  const fetchWithFallback = async (criteria, page) => {
    const exactParams = buildFlightParams(criteria, page, ['origin', 'destination', 'date', 'airline', 'cabinClass', 'maxPrice']);
    const { data } = await api.get('/flights', { params: exactParams });
    if (data.data.length > 0 || data.pagination.total > 0) {
      return { data: data.data, pagination: data.pagination, notice: '' };
    }

    const hasExtraFilters = Boolean(criteria.airline || criteria.cabinClass || criteria.maxPrice !== '');
    if (hasExtraFilters && criteria.origin && criteria.destination) {
      const relaxed = await api.get('/flights', { params: buildFlightParams(criteria, page, ['origin', 'destination', 'date']) });
      if (relaxed.data.data.length > 0) {
        return {
          data: relaxed.data.data,
          pagination: relaxed.data.pagination,
          notice: `No exact match for the selected Airline / Cabin class / Max fare filters. Showing all ${relaxed.data.pagination.total} flight(s) for ${criteria.origin} → ${criteria.destination} on ${criteria.date} instead.`,
        };
      }
    }

    if (criteria.origin && criteria.destination) {
      const anyDate = await api.get('/flights', {
        params: { origin: criteria.origin, destination: criteria.destination, page, limit: 10, sort: criteria.sort || 'departure_asc' },
      });
      if (anyDate.data.data.length > 0) {
        return {
          data: anyDate.data.data,
          pagination: anyDate.data.pagination,
          notice: `No flights found for ${criteria.date || 'the selected date'} on ${criteria.origin} → ${criteria.destination}. Showing ${anyDate.data.pagination.total} available flight(s) on this route across other dates — use the price calendar to pick a date.`,
        };
      }
    }
    return { data: [], pagination: data.pagination, notice: '' };
  };

  const searchAll = async (criteria, type = tripType, pageOut = 1, pageRet = 1) => {
    setLoading(true); setError(''); setMessage('');
    try {
      const round = type === 'round_trip';
      const out = await fetchWithFallback(criteria, pageOut);
      let ret = { data: [], pagination: EMPTY_PAGINATION, notice: '' };
      if (round) ret = await fetchWithFallback(returnCriteria(criteria), pageRet);
      setResults(out.data);
      setPagination(out.pagination);
      setReturnResults(round ? ret.data : []);
      setReturnPagination(round ? ret.pagination : EMPTY_PAGINATION);
      setNotices({ outbound: out.notice || '', return: round ? (ret.notice || '') : '' });
      setSelectedIds([]);
      setActiveLeg('outbound');
    } catch (err) {
      setError(getApiError(err, 'Could not load flights'));
      setResults([]); setPagination(EMPTY_PAGINATION);
      setReturnResults([]); setReturnPagination(EMPTY_PAGINATION);
    } finally {
      setLoading(false);
    }
  };

  const loadCalendar = async (criteria) => {
    if (!criteria.origin || !criteria.destination || !criteria.date) { setCalendar([]); return; }
    try {
      const { data } = await api.get('/flights/price-calendar', {
        params: { origin: criteria.origin, destination: criteria.destination, from: criteria.date, days: 7 },
      });
      setCalendar(data.data || []);
    } catch { setCalendar([]); }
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
    searchAll(initial, 'one_way', 1, 1);
    loadCalendar(initial);
    return () => { cancelled = true; };
  }, []);

  const switchTripType = (nextType) => {
    if (nextType === tripType) return;
    let next = { ...form };
    if (nextType === 'round_trip' && (!next.returnDate || next.returnDate < next.date)) {
      next = { ...next, returnDate: addDays(next.date || '2026-12-28', 8) };
    }
    setTripType(nextType);
    setForm(next);
    setError(''); setMessage('');
    if (next.origin && next.destination) {
      searchAll(next, nextType, 1, 1);
      loadCalendar(next);
    }
  };

  const handleDepartureDateChange = (value) => {
    const next = { ...form, date: value };
    if (tripType === 'round_trip' && (!next.returnDate || next.returnDate < value)) {
      next.returnDate = addDays(value, 8);
    }
    setForm(next);
  };

  const selectCalendarDate = (date) => {
    const next = { ...form, date };
    if (tripType === 'round_trip' && (!next.returnDate || next.returnDate < date)) {
      next.returnDate = addDays(date, 8);
    }
    setForm(next);
    searchAll(next, tripType, 1, 1);
    loadCalendar(next);
  };

  const swapRoute = () => {
    if (!form.origin || !form.destination) return;
    const next = { ...form, origin: form.destination, destination: form.origin };
    setForm(next);
    searchAll(next, tripType, 1, 1);
    loadCalendar(next);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (!form.origin || !form.destination) { setError('Please select both origin and destination airports.'); return; }
    if (form.origin === form.destination) { setError('Origin and destination must be different airports.'); return; }
    if (isRound) {
      if (!form.returnDate) { setError('Please select a return date for your round trip.'); return; }
      if (form.returnDate < form.date) { setError('Return date must be on or after the departure date.'); return; }
    }
    setError('');
    searchAll(form, tripType, 1, 1);
    loadCalendar(form);
  };

  const changeLegPage = async (leg, targetPage) => {
    setLoading(true); setError(''); setMessage('');
    try {
      if (isRound && leg === 'return') {
        const ret = await fetchWithFallback(returnCriteria(form), targetPage);
        setReturnResults(ret.data);
        setReturnPagination(ret.pagination);
        setNotices((n) => ({ ...n, return: ret.notice || '' }));
      } else {
        const out = await fetchWithFallback(form, targetPage);
        setResults(out.data);
        setPagination(out.pagination);
        setNotices((n) => ({ ...n, outbound: out.notice || '' }));
      }
      setSelectedIds([]);
    } catch (err) {
      setError(getApiError(err, 'Could not load flights'));
    } finally { setLoading(false); }
  };

  const resetFilters = () => {
    const next = { ...form, airline: '', cabinClass: '', maxPrice: '' };
    setForm(next);
    searchAll(next, tripType, 1, 1);
    loadCalendar(next);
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

  const activeTabStyle = {
    background: 'linear-gradient(135deg, #2363EA 0%, #14B7A5 100%)',
    color: '#FFFFFF',
    boxShadow: '0 4px 12px rgba(35,99,234,0.28)',
    '&:hover': { background: 'linear-gradient(135deg, #1D55D5 0%, #12A696 100%)' },
  };

  return (
    <Box>
      <PageHeader title="Search flights" subtitle="Compare fares across airlines, times and cabin classes" />

      <Card sx={{ p: 2, mb: 2.5, borderTop: '5px solid #2363EA', background: 'linear-gradient(135deg, #E7F0FF 0%, #FFFFFF 65%, #E8FAF6 100%)' }}>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 1.2, mb: 1.6 }}>
          <Box role="group" aria-label="Trip type" sx={{ display: 'inline-flex', p: 0.45, borderRadius: 3, background: 'linear-gradient(90deg,#DCE9FF 0%,#D8F7F1 55%,#ECDFFF 100%)', border: '1px solid #CFE0FA' }}>
            <Button
              size="small"
              onClick={() => switchTripType('one_way')}
              aria-pressed={tripType === 'one_way'}
              sx={{ borderRadius: 2.3, px: 2, py: 0.6, minHeight: 32, fontWeight: 800, fontSize: 12.5, ...(tripType === 'one_way' ? activeTabStyle : { color: '#3B5478', background: 'transparent' }) }}
            >
              ➡️ One way
            </Button>
            <Button
              size="small"
              onClick={() => switchTripType('round_trip')}
              aria-pressed={tripType === 'round_trip'}
              sx={{ borderRadius: 2.3, px: 2, py: 0.6, minHeight: 32, fontWeight: 800, fontSize: 12.5, ...(tripType === 'round_trip' ? activeTabStyle : { color: '#3B5478', background: 'transparent' }) }}
            >
              🔁 Round trip
            </Button>
          </Box>
          {isRound ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, flexWrap: 'wrap' }}>
              <Chip label={`${form.origin} ⇄ ${form.destination}`} size="small" sx={{ bgcolor: '#E7EFFF', color: '#2363EA', fontWeight: 800 }} />
              <Chip label={`${nights} night${nights === 1 ? '' : 's'}`} size="small" sx={{ bgcolor: '#FFF0DC', color: '#A15C07', fontWeight: 800 }} />
              <Typography sx={{ fontSize: 11.5, color: '#586B86' }}>Search outbound &amp; return with the same filters</Typography>
            </Box>
          ) : (
            <Typography sx={{ fontSize: 11.5, color: '#586B86' }}>One-way search · select a single departure date</Typography>
          )}
        </Box>

        <Box component="form" onSubmit={handleSearch}>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.2, alignItems: 'flex-end' }}>
            <Box sx={{ flex: isRound ? '2 1 330px' : '2 1 380px', display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto minmax(0, 1fr)', gap: 1, alignItems: 'end', minWidth: 0 }}>
              <AirportAutocomplete label="Origin" airports={airports} value={form.origin} onChange={(code) => setForm({ ...form, origin: code })} />
              <IconButton
                onClick={swapRoute}
                disabled={!form.origin || !form.destination}
                aria-label="Swap origin and destination"
                title="Swap origin & destination"
                sx={{
                  width: 36, height: 36, mb: '1px', border: '2px solid #FFFFFF',
                  background: 'linear-gradient(135deg, #2363EA 0%, #14B7A5 100%)', color: '#FFFFFF',
                  boxShadow: '0 4px 12px rgba(35,99,234,0.32)', transition: 'transform .25s ease, background .25s ease',
                  '&:hover': { background: 'linear-gradient(135deg, #F97216 0%, #8C5BF4 100%)', transform: 'rotate(180deg)' },
                  '&.Mui-disabled': { background: '#CBD5E1', color: '#FFFFFF', border: '2px solid #E2E8F0' },
                }}
              >
                <span style={{ fontSize: 20, fontWeight: 900, lineHeight: 1 }}>⇄</span>
              </IconButton>
              <AirportAutocomplete label="Destination" airports={airports} value={form.destination} onChange={(code) => setForm({ ...form, destination: code })} />
            </Box>

            <TextField
              label="Departure date"
              type="date"
              required
              InputLabelProps={{ shrink: true }}
              value={form.date}
              onChange={(e) => handleDepartureDateChange(e.target.value)}
              sx={{ flex: '1 1 140px' }}
            />

            {isRound && (
              <TextField
                label="Return date"
                type="date"
                required
                InputLabelProps={{ shrink: true }}
                value={form.returnDate}
                onChange={(e) => setForm({ ...form, returnDate: e.target.value })}
                error={Boolean(form.returnDate && form.date && form.returnDate < form.date)}
                sx={{ flex: '1 1 140px' }}
              />
            )}

            <Button
              type="submit"
              variant="contained"
              sx={{ height: 40, minWidth: isRound ? 168 : 130, whiteSpace: 'nowrap', flex: '0 0 auto' }}
            >
              {isRound ? 'Search round trip' : 'Search'}
            </Button>
          </Box>

          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 1.2, alignItems: 'end', mt: 1.2 }}>
            <TextField select label="Airline" value={form.airline} onChange={(e) => setForm({ ...form, airline: e.target.value })}>
              <MenuItem value="">Any airline</MenuItem>
              {airlines.map((a) => <MenuItem key={a.id} value={a.code}>{a.name}</MenuItem>)}
            </TextField>
            <TextField select label="Cabin class" value={form.cabinClass} onChange={(e) => setForm({ ...form, cabinClass: e.target.value })}>
              <MenuItem value="">Any cabin</MenuItem>
              {CABIN_CLASSES.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
            </TextField>
            <TextField label="Max fare (USD)" type="number" inputProps={{ min: 0 }} value={form.maxPrice} onChange={(e) => setForm({ ...form, maxPrice: e.target.value })} />
          </Box>
        </Box>
        {isRound && form.date && form.returnDate && form.returnDate < form.date && (
          <Alert severity="error" sx={{ mt: 1.5, borderRadius: 2.5 }}>
            Return date must be on or after the departure date ({formatDate(form.date)}).
          </Alert>
        )}
      </Card>

      {isRound && (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center', mb: 2 }}>
          <Chip label={`Outbound · ${form.origin} → ${form.destination} · ${formatDate(form.date)}`} size="small" sx={{ bgcolor: '#E7EFFF', color: '#10254F', fontWeight: 800, border: '1px solid #C9DEFF' }} />
          <Typography sx={{ color: '#8C5BF4', fontWeight: 900 }}>⇄</Typography>
          <Chip label={`Return · ${form.destination} → ${form.origin} · ${formatDate(form.returnDate)}`} size="small" sx={{ bgcolor: '#E4F9F3', color: '#0A7C6C', fontWeight: 800, border: '1px solid #BCEFE5' }} />
          <Chip label={`Round trip · ${nights} night${nights === 1 ? '' : 's'}`} size="small" sx={{ bgcolor: '#FFF0DC', color: '#A15C07', fontWeight: 800, border: '1px solid #FFDDB6' }} />
        </Box>
      )}

      <Card sx={{ p: 1.7, mb: 2.2, borderTop: '4px solid #F97216', background: 'linear-gradient(135deg, #FFE8D3 0%, #FFFAF2 60%, #FFF4E8 100%)' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1, mb: 1.2 }}>
          <Box>
            <Typography sx={{ fontSize: 13.5, fontWeight: 800, color: '#10254F' }}>{isRound ? 'Outbound price calendar · next 7 days' : 'Price calendar · next 7 days'}</Typography>
            <Typography sx={{ fontSize: 11.5, color: '#5B6B82' }}>Lowest fare per day · click a date to search</Typography>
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

      {activeNotice && (
        <Alert
          severity="info"
          sx={{ mb: 2, borderRadius: 3, background: 'linear-gradient(90deg,#E7EFFF,#E4FAF6)', color: '#10254F' }}
          action={<Button color="inherit" size="small" sx={{ whiteSpace: 'nowrap', fontWeight: 800 }} onClick={resetFilters}>Reset filters</Button>}
        >
          {activeNotice}
        </Alert>
      )}
      {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 3 }}>{error}</Alert>}
      {message && <Alert severity={message.toLowerCase().includes('could not') || message.includes('up to') || message.includes('at least') ? 'warning' : 'success'} sx={{ mb: 2, borderRadius: 3 }}>{message}</Alert>}

      {isRound && (
        <Card sx={{ mb: 1.6, overflow: 'hidden', border: '1px solid #D5E3FA' }}>
          <Tabs
            value={activeLeg}
            onChange={(e, val) => { setActiveLeg(val); setSelectedIds([]); setMessage(''); }}
            variant="fullWidth"
            sx={{
              minHeight: 46,
              '& .MuiTabs-indicator': { height: 4, borderRadius: 99, background: 'linear-gradient(90deg,#2363EA,#14B7A5)' },
              '& .MuiTab-root': { fontWeight: 800, fontSize: 13, minHeight: 46, textTransform: 'none' },
            }}
          >
            <Tab value="outbound" label={`✈️ Outbound · ${form.origin} → ${form.destination} (${pagination.total})`} />
            <Tab value="return" label={`🔁 Return · ${form.destination} → ${form.origin} (${returnPagination.total})`} />
          </Tabs>
        </Card>
      )}

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.2, flexWrap: 'wrap', gap: 1 }}>
        <Typography sx={{ fontSize: 14 }}>
          <Box component="span" sx={{ fontWeight: 800, color: '#10254F' }}>
            {isRound ? `${activeLeg === 'return' ? 'Return' : 'Outbound'} · ` : ''}{displayPagination.total} flights found
          </Box>
          <Box component="span" sx={{ color: '#586B86', fontSize: 12, ml: 1 }}>· fares per person</Box>
        </Typography>
        <TextField
          select label="Sort" value={form.sort}
          onChange={(e) => { const next = { ...form, sort: e.target.value }; setForm(next); searchAll(next, tripType, 1, 1); }}
          sx={{ width: 180 }}
        >
          <MenuItem value="departure_asc">Departure (earliest)</MenuItem>
          <MenuItem value="departure_desc">Departure (latest)</MenuItem>
          <MenuItem value="price_asc">Fare (lowest)</MenuItem>
          <MenuItem value="price_desc">Fare (highest)</MenuItem>
        </TextField>
      </Box>

      <Card sx={{ overflow: 'hidden' }}>
        {loading ? <LoadingBox label={isRound ? 'Searching outbound & return flights…' : 'Searching flights…'} /> : displayResults.length === 0 ? (
          <EmptyState
            title={isRound ? `No ${activeLeg === 'return' ? 'return' : 'outbound'} flights match your filters` : 'No flights match your filters'}
            subtitle="Try another route, date, cabin class, airline or increase the maximum fare."
          />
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
                {displayResults.map((f) => {
                  const nextDay = formatDate(f.departureAt) !== formatDate(f.arrivalAt);
                  return (
                    <TableRow key={f.id} hover>
                      <TableCell padding="checkbox">
                        <Checkbox checked={selectedIds.includes(f.id)} onChange={() => toggleCompare(f.id)} size="small" />
                      </TableCell>
                      <TableCell>
                        <Typography sx={{ fontSize: 13, fontWeight: 800, color: '#10254F' }}>{f.airline.name}</Typography>
                        <Typography sx={{ fontSize: 11.5, color: '#586B86' }}>{f.flightNumber}</Typography>
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>
                        {f.origin.iataCode} → {f.destination.iataCode}
                        {f.transit && (
                          <Box sx={{ mt: 0.5 }}>
                            <Chip
                              label={`1 stop · via ${f.transit.airport.iataCode} · ${Math.floor(f.transit.layoverMinutes / 60)}h ${f.transit.layoverMinutes % 60}m`}
                              size="small"
                              sx={{ bgcolor: '#FFF0DC', color: '#A15C07', fontWeight: 800, fontSize: 10, height: 20 }}
                            />
                            <Button
                              size="small"
                              variant="text"
                              onClick={() => { setSelectedTransitId(f.id); window.setTimeout(() => document.getElementById('stay-explore')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60); }}
                              sx={{ display: 'block', minHeight: 0, p: 0, mt: 0.2, fontSize: 10.5, fontWeight: 800, textTransform: 'none' }}
                            >
                              🛬 Layover guide →
                            </Button>
                          </Box>
                        )}
                      </TableCell>
                      <TableCell>
                        <Typography sx={{ fontSize: 12.5, fontWeight: 700 }}>{formatTime(f.departureAt)}</Typography>
                        <Typography sx={{ fontSize: 11, color: '#586B86' }}>{formatDate(f.departureAt)}</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography sx={{ fontSize: 12.5, fontWeight: 700 }}>{formatTime(f.arrivalAt)}{nextDay ? ' +1' : ''}</Typography>
                        <Typography sx={{ fontSize: 11, color: '#586B86' }}>{formatDate(f.arrivalAt)}</Typography>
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

      <Box id="stay-explore" sx={{ mt: 2.4, scrollMarginTop: 80 }}>
        <TravelGuidePanel
          destination={guideDestination}
          transit={activeTransitFlight?.transit?.airport?.iataCode}
          layover={activeTransitFlight?.transit?.layoverMinutes}
          title="Stay & Explore — auto suggestions"
        />
      </Box>

      {!loading && displayResults.length > 0 && (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
          <Typography sx={{ fontSize: 12.5, color: '#586B86' }}>
            {selectedIds.length} flight(s) selected for comparison{isRound ? ` · ${activeLeg === 'return' ? 'return' : 'outbound'} leg` : ''}
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center' }}>
            <Button size="small" variant="text" onClick={() => setSelectedIds([])} disabled={selectedIds.length === 0}>Clear selection</Button>
            <Button size="small" variant="outlined" disabled={displayPagination.page <= 1} onClick={() => changeLegPage(activeLeg, displayPagination.page - 1)}>Previous</Button>
            <Typography sx={{ fontSize: 12.5, color: '#586B86' }}>Page {displayPagination.page} of {Math.max(displayPagination.totalPages, 1)}</Typography>
            <Button size="small" variant="outlined" disabled={displayPagination.page >= displayPagination.totalPages} onClick={() => changeLegPage(activeLeg, displayPagination.page + 1)}>Next</Button>
            <Button variant="contained" onClick={compareSelected} disabled={selectedIds.length < 2}>Compare selected ({selectedIds.length})</Button>
          </Box>
        </Box>
      )}
    </Box>
  );
}
