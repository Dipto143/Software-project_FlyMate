import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Alert, Box, Button, Card, Chip, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography,
} from '@mui/material';
import api, { getApiError } from '../api/client.js';
import { PageHeader, LoadingBox, ErrorAlert } from '../components/UI.jsx';
import { formatCurrency, formatDate, formatDuration, formatTime } from '../utils/format.js';

export default function ComparePage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const ids = params.get('ids') || '';
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [savingId, setSavingId] = useState(null);

  const load = async () => {
    setLoading(true); setError('');
    try {
      const res = await api.get('/flights/compare', { params: { ids } });
      setData(res.data);
    } catch (err) {
      setError(getApiError(err, 'Could not compare flights'));
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [ids]);

  const saveFlight = async (flight) => {
    setSavingId(flight.id); setMessage('');
    try {
      await api.post('/saved-flights', { flightId: flight.id });
      setMessage(`Saved ${flight.airline.name} ${flight.flightNumber}.`);
    } catch (err) {
      setMessage(getApiError(err, 'Could not save flight'));
    } finally { setSavingId(null); }
  };

  if (loading) return <LoadingBox label="Loading comparison…" />;
  if (error) return (
    <Box>
      <PageHeader title="Compare flights" />
      <ErrorAlert message={error} onRetry={load} />
      <Button variant="outlined" onClick={() => navigate('/flights')}>← Back to search results</Button>
    </Box>
  );

  const flights = data?.flights || [];
  const comparable = data?.comparable;
  const lowestFare = comparable ? Math.min(...flights.map((f) => f.baseFare)) : null;
  const lowestDuration = comparable ? Math.min(...flights.map((f) => f.durationMinutes)) : null;
  const rows = [
    ['Airline', (f) => f.airline.name],
    ['Flight number', (f) => f.flightNumber],
    ['Route', (f) => `${f.origin.city} (${f.origin.iataCode}) → ${f.destination.city} (${f.destination.iataCode})`],
    ['Departure', (f) => `${formatDate(f.departureAt)} · ${formatTime(f.departureAt)}`],
    ['Arrival', (f) => `${formatDate(f.arrivalAt)} · ${formatTime(f.arrivalAt)}`],
    ['Duration', (f) => formatDuration(f.durationMinutes)],
    ['Cabin class', (f) => f.cabinClass],
    ['Base fare', (f) => formatCurrency(f.baseFare, f.currency)],
  ];

  return (
    <Box>
      <PageHeader title="Compare flights" subtitle="Side-by-side comparison of selected demo flights" />
      <Alert severity={comparable ? 'info' : 'warning'} sx={{ mb: 2, borderRadius: 3 }}>
        {comparable
          ? `All selected flights use a common currency (${data.currencies[0]}). Prices are demonstration data.`
          : `Selected flights use different currencies (${data.currencies.join(', ')}). Fares are shown but not ranked as directly comparable.`}
      </Alert>
      {message && <Alert severity={message.toLowerCase().includes('could not') ? 'error' : 'success'} sx={{ mb: 2, borderRadius: 3 }}>{message}</Alert>}

      <Card sx={{ overflow: 'hidden' }}>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={{ width: 160 }}>Attribute</TableCell>
                {flights.map((f) => (
                  <TableCell key={f.id}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                      <span>{f.airline.name} · {f.flightNumber}</span>
                      {comparable && f.baseFare === lowestFare && <Chip label="Lowest fare" size="small" sx={{ bgcolor: '#FFF0D5', color: '#A15C07', fontSize: 10 }} />}
                      {comparable && f.durationMinutes === lowestDuration && <Chip label="Lowest duration" size="small" sx={{ bgcolor: '#DCF7EA', color: '#0F7A4F', fontSize: 10 }} />}
                    </Box>
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map(([label, render]) => (
                <TableRow key={label}>
                  <TableCell sx={{ fontWeight: 800, color: '#0F294D', bgcolor: '#F8FAFD' }}>{label}</TableCell>
                  {flights.map((f) => (
                    <TableCell key={f.id} sx={{ fontWeight: ['Base fare', 'Duration'].includes(label) ? 800 : 400 }}>
                      {render(f)}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
              <TableRow>
                <TableCell sx={{ fontWeight: 800, color: '#0F294D', bgcolor: '#F8FAFD' }}>Actions</TableCell>
                {flights.map((f) => (
                  <TableCell key={f.id}>
                    <Box sx={{ display: 'flex', gap: 0.8, flexWrap: 'wrap' }}>
                      <Button size="small" variant="outlined" disabled={savingId === f.id} onClick={() => saveFlight(f)}>
                        {savingId === f.id ? 'Saving…' : 'Save flight'}
                      </Button>
                      <Button size="small" variant="contained" color="secondary" onClick={() => navigate(`/bookings/new?flightId=${f.id}`)}>
                        Book (Demo)
                      </Button>
                    </Box>
                  </TableCell>
                ))}
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      <Box sx={{ display: 'flex', gap: 1.2, mt: 2.5 }}>
        <Button variant="outlined" onClick={() => navigate('/flights')}>← Back to search results</Button>
        <Button variant="outlined" color="error" onClick={() => navigate('/flights')}>Choose different flights</Button>
      </Box>
      <Typography sx={{ fontSize: 12, color: '#64748B', mt: 2 }}>
        Duration is derived from departure and arrival timestamps. If selected flights use different currencies, a notice is shown and fares are not ranked.
      </Typography>
    </Box>
  );
}
