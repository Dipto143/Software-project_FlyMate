import { useEffect, useState } from 'react';
import {
  Alert, Box, Button, Card, Tab, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tabs, TextField, Typography,
} from '@mui/material';
import api, { getApiError } from '../api/client.js';
import { PageHeader, LoadingBox, ConfirmDialog } from '../components/UI.jsx';

const EMPTY_AIRLINE = { code: '', name: '' };
const EMPTY_AIRPORT = { iataCode: '', name: '', city: '', country: '', timezone: '' };

export default function AdminCataloguePage() {
  const [tab, setTab] = useState(0);
  const [airlines, setAirlines] = useState([]);
  const [airports, setAirports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const [airlineForm, setAirlineForm] = useState(EMPTY_AIRLINE);
  const [editingAirlineId, setEditingAirlineId] = useState(null);
  const [airportForm, setAirportForm] = useState(EMPTY_AIRPORT);
  const [editingAirportId, setEditingAirportId] = useState(null);
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null); // { type, item }

  const load = async () => {
    setLoading(true); setError('');
    try {
      const [a, p] = await Promise.all([api.get('/airlines'), api.get('/airports')]);
      setAirlines(a.data.data);
      setAirports(p.data.data);
    } catch (err) {
      setError(getApiError(err, 'Could not load catalogue'));
    } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const submitAirline = async (e) => {
    e.preventDefault();
    setBusy(true); setFormError(''); setMessage('');
    try {
      if (editingAirlineId) await api.put(`/admin/airlines/${editingAirlineId}`, airlineForm);
      else await api.post('/admin/airlines', airlineForm);
      setMessage(editingAirlineId ? 'Airline updated.' : 'Airline created.');
      setAirlineForm(EMPTY_AIRLINE); setEditingAirlineId(null);
      await load();
    } catch (err) {
      setFormError(getApiError(err, 'Could not save airline'));
    } finally { setBusy(false); }
  };

  const startEditAirline = (a) => { setTab(0); setEditingAirlineId(a.id); setAirlineForm({ code: a.code, name: a.name }); setFormError(''); };

  const submitAirport = async (e) => {
    e.preventDefault();
    setBusy(true); setFormError(''); setMessage('');
    try {
      if (editingAirportId) await api.put(`/admin/airports/${editingAirportId}`, airportForm);
      else await api.post('/admin/airports', airportForm);
      setMessage(editingAirportId ? 'Airport updated.' : 'Airport created.');
      setAirportForm(EMPTY_AIRPORT); setEditingAirportId(null);
      await load();
    } catch (err) {
      setFormError(getApiError(err, 'Could not save airport'));
    } finally { setBusy(false); }
  };

  const startEditAirport = (a) => { setTab(1); setEditingAirportId(a.id); setAirportForm({ iataCode: a.iataCode, name: a.name, city: a.city, country: a.country, timezone: a.timezone }); setFormError(''); };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true); setError(''); setMessage('');
    try {
      if (deleteTarget.type === 'airline') await api.delete(`/admin/airlines/${deleteTarget.item.id}`);
      else await api.delete(`/admin/airports/${deleteTarget.item.id}`);
      setMessage(`${deleteTarget.type === 'airline' ? 'Airline' : 'Airport'} deleted.`);
      setDeleteTarget(null);
      await load();
    } catch (err) {
      setError(getApiError(err, 'Could not delete catalogue record'));
      setDeleteTarget(null);
    } finally { setBusy(false); }
  };

  return (
    <Box>
      <PageHeader title="Airlines & airports" subtitle="Maintain the flight catalogue reference data used by demo flights" />
      {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 3 }}>{error}</Alert>}
      {message && <Alert severity="success" onClose={() => setMessage('')} sx={{ mb: 2, borderRadius: 3 }}>{message}</Alert>}

      <Card sx={{ mb: 2 }}>
        <Tabs value={tab} onChange={(e, v) => { setTab(v); setFormError(''); }} sx={{ px: 2, borderBottom: '1px solid #E2E8F0' }}>
          <Tab label={`Airlines (${airlines.length})`} sx={{ fontWeight: 800 }} />
          <Tab label={`Airports (${airports.length})`} sx={{ fontWeight: 800 }} />
        </Tabs>
      </Card>

      {loading ? <LoadingBox label="Loading catalogue…" /> : tab === 0 ? (
        <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(250px, 290px)', gap: 2, alignItems: 'start' }}>
          <Card sx={{ overflow: 'hidden', maxHeight: 620, overflowY: 'auto' }}>
            <TableContainer>
              <Table size="small" stickyHeader>
                <TableHead><TableRow><TableCell>Code</TableCell><TableCell>Airline name</TableCell><TableCell align="right">Actions</TableCell></TableRow></TableHead>
                <TableBody>
                  {airlines.map((a) => (
                    <TableRow key={a.id} hover>
                      <TableCell><b>{a.code}</b></TableCell>
                      <TableCell>{a.name}</TableCell>
                      <TableCell align="right">
                        <Button size="small" variant="text" onClick={() => startEditAirline(a)}>Edit</Button>
                        <Button size="small" variant="text" color="error" onClick={() => setDeleteTarget({ type: 'airline', item: a })}>Delete</Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
          <Card sx={{ p: 2 }}>
            <Box component="form" onSubmit={submitAirline}>
              <Typography sx={{ fontSize: 15, fontWeight: 800, color: '#1F3864' }}>{editingAirlineId ? 'Edit airline' : 'Add airline'}</Typography>
              <Typography sx={{ fontSize: 12, color: '#64748B', mt: 0.3, mb: 1.4 }}>Code is 2–3 letters/digits and unique.</Typography>
              {formError && <Alert severity="error" sx={{ mb: 1.5, fontSize: 12 }}>{formError}</Alert>}
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.3 }}>
                <TextField label="Airline code" required inputProps={{ maxLength: 3 }} value={airlineForm.code} onChange={(e) => setAirlineForm({ ...airlineForm, code: e.target.value.toUpperCase() })} placeholder="e.g. CA" />
                <TextField label="Airline name" required value={airlineForm.name} onChange={(e) => setAirlineForm({ ...airlineForm, name: e.target.value })} />
                <Button type="submit" variant="contained" disabled={busy}>{busy ? 'Saving…' : editingAirlineId ? 'Update airline' : 'Save airline'}</Button>
                {editingAirlineId && <Button variant="outlined" onClick={() => { setEditingAirlineId(null); setAirlineForm(EMPTY_AIRLINE); setFormError(''); }}>Cancel</Button>}
              </Box>
              <Typography sx={{ fontSize: 11.5, color: '#64748B', mt: 1.5 }}>Airlines referenced by flights cannot be deleted (409 Conflict).</Typography>
            </Box>
          </Card>
        </Box>
      ) : (
        <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(250px, 290px)', gap: 2, alignItems: 'start' }}>
          <Card sx={{ overflow: 'hidden', maxHeight: 620, overflowY: 'auto' }}>
            <TableContainer>
              <Table size="small" stickyHeader>
                <TableHead><TableRow><TableCell>IATA</TableCell><TableCell>Airport</TableCell><TableCell>City</TableCell><TableCell>Country</TableCell><TableCell align="right">Actions</TableCell></TableRow></TableHead>
                <TableBody>
                  {airports.map((a) => (
                    <TableRow key={a.id} hover>
                      <TableCell><b>{a.iataCode}</b></TableCell>
                      <TableCell sx={{ fontSize: 12.5 }}>{a.name}</TableCell>
                      <TableCell sx={{ fontSize: 12.5 }}>{a.city}</TableCell>
                      <TableCell sx={{ fontSize: 12.5 }}>{a.country}</TableCell>
                      <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                        <Button size="small" variant="text" onClick={() => startEditAirport(a)}>Edit</Button>
                        <Button size="small" variant="text" color="error" onClick={() => setDeleteTarget({ type: 'airport', item: a })}>Delete</Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
          <Card sx={{ p: 2 }}>
            <Box component="form" onSubmit={submitAirport}>
              <Typography sx={{ fontSize: 15, fontWeight: 800, color: '#1F3864' }}>{editingAirportId ? 'Edit airport' : 'Add airport'}</Typography>
              <Typography sx={{ fontSize: 12, color: '#64748B', mt: 0.3, mb: 1.4 }}>IATA code is 3 letters and unique.</Typography>
              {formError && <Alert severity="error" sx={{ mb: 1.5, fontSize: 12 }}>{formError}</Alert>}
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.2 }}>
                <TextField label="IATA code" required inputProps={{ maxLength: 3 }} value={airportForm.iataCode} onChange={(e) => setAirportForm({ ...airportForm, iataCode: e.target.value.toUpperCase() })} placeholder="e.g. DAC" />
                <TextField label="Airport name" required value={airportForm.name} onChange={(e) => setAirportForm({ ...airportForm, name: e.target.value })} />
                <TextField label="City" required value={airportForm.city} onChange={(e) => setAirportForm({ ...airportForm, city: e.target.value })} />
                <TextField label="Country" required value={airportForm.country} onChange={(e) => setAirportForm({ ...airportForm, country: e.target.value })} />
                <TextField label="Timezone" required value={airportForm.timezone} onChange={(e) => setAirportForm({ ...airportForm, timezone: e.target.value })} placeholder="Asia/Dhaka" />
                <Button type="submit" variant="contained" disabled={busy}>{busy ? 'Saving…' : editingAirportId ? 'Update airport' : 'Save airport'}</Button>
                {editingAirportId && <Button variant="outlined" onClick={() => { setEditingAirportId(null); setAirportForm(EMPTY_AIRPORT); setFormError(''); }}>Cancel</Button>}
              </Box>
            </Box>
          </Card>
        </Box>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={deleteTarget?.type === 'airline' ? 'Delete airline?' : 'Delete airport?'}
        content={deleteTarget ? `Attempt to delete ${deleteTarget.item.code || deleteTarget.item.iataCode} — ${deleteTarget.item.name}? Deletion is blocked if any flight references it.` : ''}
        confirmLabel="Delete"
        loading={busy}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </Box>
  );
}
