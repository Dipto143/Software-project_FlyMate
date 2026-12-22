import { useEffect, useState } from 'react';
import {
  Alert, Box, Button, Card, Chip, MenuItem, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, TextField, Typography,
} from '@mui/material';
import api, { getApiError } from '../api/client.js';
import { PageHeader, LoadingBox, EmptyState, ConfirmDialog } from '../components/UI.jsx';
import AirportAutocomplete from '../components/SearchableSelect.jsx';
import { CABIN_CLASSES, formatCurrency, formatDate, formatTime, fromDateTimeLocal, toDateTimeLocal } from '../utils/format.js';

const EMPTY_FORM = {
  airlineId: '', flightNumber: '', originAirportId: '', destinationAirportId: '',
  departureAt: '2027-01-15T08:00', arrivalAt: '2027-01-15T14:00',
  cabinClass: 'Economy', baseFare: '500', currency: 'USD',
};

export default function AdminFlightsPage() {
  const [flights, setFlights] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [filters, setFilters] = useState({ search: '', airlineId: '', cabinClass: '' });
  const [airlines, setAirlines] = useState([]);
  const [airports, setAirports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadFlights = async (page = 1, currentFilters = filters) => {
    setLoading(true); setError('');
    try {
      const params = { page, limit: 8 };
      if (currentFilters.search) params.search = currentFilters.search;
      if (currentFilters.airlineId) params.airlineId = currentFilters.airlineId;
      if (currentFilters.cabinClass) params.cabinClass = currentFilters.cabinClass;
      const { data } = await api.get('/admin/flights', { params });
      setFlights(data.data);
      setPagination(data.pagination);
    } catch (err) {
      setError(getApiError(err, 'Could not load flights'));
    } finally { setLoading(false); }
  };

  useEffect(() => {
    (async () => {
      try {
        const [a, p] = await Promise.all([api.get('/airlines'), api.get('/airports')]);
        setAirlines(a.data.data); setAirports(p.data.data);
      } catch { /* selects remain empty */ }
    })();
    loadFlights(1, { search: '', airlineId: '', cabinClass: '' });
  }, []);

  const applyFilters = (e) => {
    e.preventDefault();
    loadFlights(1, filters);
  };

  const startEdit = (flight) => {
    setEditingId(flight.id);
    setFormError(''); setMessage('');
    setForm({
      airlineId: String(flight.airline.id),
      flightNumber: flight.flightNumber,
      originAirportId: String(flight.origin.id),
      destinationAirportId: String(flight.destination.id),
      departureAt: toDateTimeLocal(flight.departureAt),
      arrivalAt: toDateTimeLocal(flight.arrivalAt),
      cabinClass: flight.cabinClass,
      baseFare: String(flight.baseFare),
      currency: flight.currency,
    });
  };

  const resetForm = () => { setEditingId(null); setForm(EMPTY_FORM); setFormError(''); };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setFormError(''); setMessage('');
    try {
      const payload = {
        airlineId: Number(form.airlineId),
        originAirportId: Number(form.originAirportId),
        destinationAirportId: Number(form.destinationAirportId),
        flightNumber: form.flightNumber.trim(),
        departureAt: fromDateTimeLocal(form.departureAt),
        arrivalAt: fromDateTimeLocal(form.arrivalAt),
        cabinClass: form.cabinClass,
        baseFare: Number(form.baseFare),
        currency: form.currency,
      };
      if (editingId) await api.put(`/admin/flights/${editingId}`, payload);
      else await api.post('/admin/flights', payload);
      setMessage(editingId ? 'Flight updated.' : 'Flight created.');
      resetForm();
      await loadFlights(1, filters);
    } catch (err) {
      setFormError(getApiError(err, 'Could not save flight'));
    } finally { setBusy(false); }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true); setError(''); setMessage('');
    try {
      await api.delete(`/admin/flights/${deleteTarget.id}`);
      setDeleteTarget(null);
      setMessage(`Deleted flight ${deleteTarget.flightNumber}.`);
      await loadFlights(pagination.page, filters);
    } catch (err) {
      setError(getApiError(err, 'Could not delete flight'));
      setDeleteTarget(null);
    } finally { setBusy(false); }
  };

  const cabinColor = (cabin) => {
    const map = { Economy: ['#E6F0FF', '#1F4E9C'], 'Premium Economy': ['#E7F8FF', '#0E7F8C'], Business: ['#FFF0D5', '#A15C07'], First: ['#FFE1E9', '#BE185D'] };
    const [bgcolor, color] = map[cabin] || map.Economy;
    return <Chip label={cabin} size="small" sx={{ bgcolor, color, fontSize: 10.5 }} />;
  };

  return (
    <Box>
      <PageHeader title="Manage flights" subtitle="Create, view, update and delete demo flight records" />
      {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 3 }}>{error}</Alert>}
      {message && <Alert severity="success" onClose={() => setMessage('')} sx={{ mb: 2, borderRadius: 3 }}>{message}</Alert>}

      <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(250px, 300px)', gap: 2, alignItems: 'start' }}>
        <Box>
          <Card sx={{ p: 1.4, mb: 1.4 }}>
            <Box component="form" onSubmit={applyFilters} sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.2, alignItems: 'center' }}>
              <TextField placeholder="Search flight number, airline or airport…" value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} sx={{ flex: 1 }} />
              <TextField select value={filters.airlineId} onChange={(e) => setFilters({ ...filters, airlineId: e.target.value })} sx={{ width: 150 }} label="Airline">
                <MenuItem value="">All airlines</MenuItem>
                {airlines.map((a) => <MenuItem key={a.id} value={a.id}>{a.code}</MenuItem>)}
              </TextField>
              <TextField select value={filters.cabinClass} onChange={(e) => setFilters({ ...filters, cabinClass: e.target.value })} sx={{ width: 140 }} label="Cabin">
                <MenuItem value="">All cabins</MenuItem>
                {CABIN_CLASSES.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
              </TextField>
              <Button type="submit" variant="contained">Filter</Button>
            </Box>
          </Card>

          <Card sx={{ overflow: 'hidden' }}>
            {loading ? <LoadingBox label="Loading flights…" /> : flights.length === 0 ? (
              <EmptyState title="No flights found" subtitle="Adjust your search or add a new flight using the form." />
            ) : (
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Airline / Flight</TableCell>
                      <TableCell>Route</TableCell>
                      <TableCell>Departure</TableCell>
                      <TableCell>Arrival</TableCell>
                      <TableCell>Cabin</TableCell>
                      <TableCell align="right">Fare</TableCell>
                      <TableCell align="right">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {flights.map((f) => (
                      <TableRow key={f.id} hover>
                        <TableCell>
                          <Typography sx={{ fontSize: 12.5, fontWeight: 800 }}>{f.airline.name}</Typography>
                          <Typography sx={{ fontSize: 11, color: '#64748B' }}>{f.flightNumber}</Typography>
                        </TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>{f.origin.iataCode} → {f.destination.iataCode}</TableCell>
                        <TableCell>{formatDate(f.departureAt)} · {formatTime(f.departureAt)}</TableCell>
                        <TableCell>{formatDate(f.arrivalAt)} · {formatTime(f.arrivalAt)}</TableCell>
                        <TableCell>{cabinColor(f.cabinClass)}</TableCell>
                        <TableCell align="right"><b>{formatCurrency(f.baseFare, f.currency)}</b></TableCell>
                        <TableCell align="right">
                          <Button size="small" variant="text" onClick={() => startEdit(f)}>Edit</Button>
                          <Button size="small" variant="text" color="error" onClick={() => setDeleteTarget(f)}>Delete</Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 1.4, borderTop: '1px solid #EDF1F7' }}>
              <Typography sx={{ fontSize: 12, color: '#64748B' }}>
                Showing page {pagination.page} of {Math.max(pagination.totalPages, 1)} · {pagination.total} flights total
              </Typography>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button size="small" variant="outlined" disabled={pagination.page <= 1} onClick={() => loadFlights(pagination.page - 1, filters)}>Previous</Button>
                <Button size="small" variant="outlined" disabled={pagination.page >= pagination.totalPages} onClick={() => loadFlights(pagination.page + 1, filters)}>Next</Button>
              </Box>
            </Box>
          </Card>
          <Typography sx={{ fontSize: 11.5, color: '#64748B', mt: 1.2 }}>
            Deleting a flight referenced by saved flights is restricted (409 Conflict). Origin and destination must differ; arrival must be later than departure; fare cannot be negative.
          </Typography>
        </Box>

        <Card sx={{ p: 2 }}>
          <Box component="form" onSubmit={submit}>
            <Typography sx={{ fontSize: 15, fontWeight: 800, color: '#10254F' }}>{editingId ? 'Edit flight' : 'Add flight'}</Typography>
            <Typography sx={{ fontSize: 12, color: '#64748B', mt: 0.3, mb: 1.4 }}>Demo catalogue record · times are UTC</Typography>
            {formError && <Alert severity="error" sx={{ mb: 1.5, fontSize: 12 }}>{formError}</Alert>}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.2 }}>
              <TextField select label="Airline" required value={form.airlineId} onChange={(e) => setForm({ ...form, airlineId: e.target.value })}>
                {airlines.map((a) => <MenuItem key={a.id} value={a.id}>{a.code} · {a.name}</MenuItem>)}
              </TextField>
              <TextField label="Flight number" required value={form.flightNumber} onChange={(e) => setForm({ ...form, flightNumber: e.target.value })} />
              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.2 }}>
                <AirportAutocomplete
                  label="Origin airport"
                  airports={airports}
                  value={airports.find((a) => String(a.id) === String(form.originAirportId))?.iataCode || ''}
                  onChange={(code) => setForm({ ...form, originAirportId: String(airports.find((a) => a.iataCode === code)?.id ?? '') })}
                />
                <AirportAutocomplete
                  label="Destination airport"
                  airports={airports}
                  value={airports.find((a) => String(a.id) === String(form.destinationAirportId))?.iataCode || ''}
                  onChange={(code) => setForm({ ...form, destinationAirportId: String(airports.find((a) => a.iataCode === code)?.id ?? '') })}
                />
              </Box>
              <TextField label="Departure (UTC)" type="datetime-local" required InputLabelProps={{ shrink: true }} value={form.departureAt} onChange={(e) => setForm({ ...form, departureAt: e.target.value })} />
              <TextField label="Arrival (UTC)" type="datetime-local" required InputLabelProps={{ shrink: true }} value={form.arrivalAt} onChange={(e) => setForm({ ...form, arrivalAt: e.target.value })} />
              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.2 }}>
                <TextField select label="Cabin class" value={form.cabinClass} onChange={(e) => setForm({ ...form, cabinClass: e.target.value })}>
                  {CABIN_CLASSES.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
                </TextField>
                <TextField select label="Currency" value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value })}>
                  {['USD', 'EUR', 'GBP', 'CNY', 'BDT', 'SGD', 'AED'].map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
                </TextField>
              </Box>
              <TextField label="Base fare" type="number" inputProps={{ min: 0, step: '0.01' }} required value={form.baseFare} onChange={(e) => setForm({ ...form, baseFare: e.target.value })} />
              <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
                <Button type="submit" variant="contained" disabled={busy} fullWidth>{busy ? 'Saving…' : editingId ? 'Update flight' : 'Save flight'}</Button>
                {editingId && <Button variant="outlined" onClick={resetForm} disabled={busy}>Cancel</Button>}
              </Box>
            </Box>
          </Box>
        </Card>
      </Box>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete flight?"
        content={deleteTarget ? `Delete ${deleteTarget.airline.name} ${deleteTarget.flightNumber} (${deleteTarget.origin.iataCode} → ${deleteTarget.destination.iataCode})? This fails if a saved flight still references it.` : ''}
        confirmLabel="Delete flight"
        loading={busy}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </Box>
  );
}
