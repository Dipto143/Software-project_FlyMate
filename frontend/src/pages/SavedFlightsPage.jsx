import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert, Box, Button, Card, Chip, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography,
} from '@mui/material';
import api, { getApiError } from '../api/client.js';
import { PageHeader, LoadingBox, EmptyState, ConfirmDialog } from '../components/UI.jsx';
import { formatCurrency, formatDate, formatDuration, formatTime } from '../utils/format.js';

const cabinChip = (cabin) => {
  const map = { Economy: ['#E6F0FF', '#1F4E9C'], 'Premium Economy': ['#E7F8FF', '#0E7F8C'], Business: ['#FFF0D5', '#A15C07'], First: ['#FFE1E9', '#BE185D'] };
  const [bgcolor, color] = map[cabin] || map.Economy;
  return <Chip label={cabin} size="small" sx={{ bgcolor, color, fontSize: 11 }} />;
};

export default function SavedFlightsPage() {
  const navigate = useNavigate();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [removeTarget, setRemoveTarget] = useState(null);
  const [removing, setRemoving] = useState(false);

  const load = async () => {
    setLoading(true); setError('');
    try {
      const { data } = await api.get('/saved-flights');
      setList(data.data);
    } catch (err) {
      setError(getApiError(err, 'Could not load saved flights'));
    } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const confirmRemove = async () => {
    if (!removeTarget) return;
    setRemoving(true); setError(''); setMessage('');
    try {
      await api.delete(`/saved-flights/${removeTarget.id}`);
      setMessage(`Removed ${removeTarget.airline.name} ${removeTarget.flightNumber} from saved flights.`);
      setRemoveTarget(null);
      await load();
    } catch (err) {
      setError(getApiError(err, 'Could not remove saved flight'));
      setRemoveTarget(null);
    } finally { setRemoving(false); }
  };

  return (
    <Box>
      <PageHeader
        title="Saved flights"
        subtitle="Bookmarked demo flights · saved flights are not bookings and are independent of trips"
        action={<Button variant="outlined" onClick={() => navigate('/flights')}>Search more flights</Button>}
      />
      {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 3 }}>{error}</Alert>}
      {message && <Alert severity="success" sx={{ mb: 2, borderRadius: 3 }}>{message}</Alert>}

      <Card sx={{ overflow: 'hidden' }}>
        {loading ? <LoadingBox label="Loading saved flights…" /> : list.length === 0 ? (
          <EmptyState
            title="No saved flights yet"
            subtitle="Browse the demo flight catalogue and save options you want to compare later."
            action={<Button variant="contained" onClick={() => navigate('/flights')}>Search flights</Button>}
          />
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Airline / Flight</TableCell>
                  <TableCell>Route</TableCell>
                  <TableCell>Departure</TableCell>
                  <TableCell>Arrival</TableCell>
                  <TableCell>Duration</TableCell>
                  <TableCell>Cabin</TableCell>
                  <TableCell align="right">Fare</TableCell>
                  <TableCell>Saved on</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {list.map((f) => (
                  <TableRow key={f.id} hover>
                    <TableCell>
                      <Typography sx={{ fontSize: 13, fontWeight: 800 }}>{f.airline.name}</Typography>
                      <Typography sx={{ fontSize: 11.5, color: '#64748B' }}>{f.flightNumber}</Typography>
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>{f.origin.iataCode} → {f.destination.iataCode}</TableCell>
                    <TableCell>{formatDate(f.departureAt)} · {formatTime(f.departureAt)}</TableCell>
                    <TableCell>{formatDate(f.arrivalAt)} · {formatTime(f.arrivalAt)}</TableCell>
                    <TableCell>{formatDuration(f.durationMinutes)}</TableCell>
                    <TableCell>{cabinChip(f.cabinClass)}</TableCell>
                    <TableCell align="right"><Typography sx={{ fontWeight: 800, color: '#10254F' }}>{formatCurrency(f.baseFare, f.currency)}</Typography></TableCell>
                    <TableCell sx={{ fontSize: 12, color: '#64748B' }}>{formatDate(f.savedAt)}</TableCell>
                    <TableCell align="right">
                      <Box sx={{ display: 'flex', gap: 0.6, justifyContent: 'flex-end' }}>
                        <Button size="small" variant="contained" color="secondary" onClick={() => navigate(`/bookings/new?flightId=${f.id}`)}>Book</Button>
                        <Button size="small" variant="outlined" color="error" onClick={() => setRemoveTarget(f)}>Remove</Button>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Card>
      {!loading && list.length > 0 && (
        <Typography sx={{ fontSize: 12, color: '#64748B', mt: 1.5 }}>
          {list.length} saved flight(s) · removing an item updates this list immediately
        </Typography>
      )}

      <ConfirmDialog
        open={Boolean(removeTarget)}
        title="Remove saved flight?"
        content={removeTarget ? `Remove ${removeTarget.airline.name} ${removeTarget.flightNumber} (${removeTarget.origin.iataCode} → ${removeTarget.destination.iataCode}) from your saved flights?` : ''}
        confirmLabel="Remove"
        loading={removing}
        onConfirm={confirmRemove}
        onCancel={() => setRemoveTarget(null)}
      />
    </Box>
  );
}
