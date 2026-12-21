import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Box, Button, Card, CardContent, Chip, Typography } from '@mui/material';
import api, { getApiError } from '../api/client.js';
import { PageHeader, LoadingBox, EmptyState, ConfirmDialog } from '../components/UI.jsx';
import { formatCurrency, formatDate, formatTime } from '../utils/format.js';

const bookingChip = (status) => {
  const map = {
    pending_payment: { bg: '#FFF0D5', color: '#A15C07', label: 'Pending payment' },
    confirmed: { bg: '#DCF7EA', color: '#0F7A4F', label: 'Confirmed (Demo)' },
    cancelled: { bg: '#FEE2E2', color: '#991B1B', label: 'Cancelled' },
  };
  const s = map[status] || map.pending_payment;
  return <Chip label={s.label} size="small" sx={{ bgcolor: s.bg, color: s.color, fontWeight: 700 }} />;
};
const paymentChip = (status) => {
  if (!status) return <Chip label="Not paid" size="small" sx={{ bgcolor: '#E2E8F0', color: '#475569', fontWeight: 700 }} />;
  const map = {
    paid: { bg: '#DCF7EA', color: '#0F7A4F', label: 'Mock paid' },
    failed: { bg: '#FEE2E2', color: '#991B1B', label: 'Mock failed' },
    refunded: { bg: '#EDE9FE', color: '#5B21B6', label: 'Mock refunded' },
  };
  const s = map[status] || { bg: '#E2E8F0', color: '#475569', label: status };
  return <Chip label={s.label} size="small" sx={{ bgcolor: s.bg, color: s.color, fontWeight: 700 }} />;
};

export default function MyBookingsPage() {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [cancelTarget, setCancelTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true); setError('');
    try {
      const { data } = await api.get('/bookings');
      setBookings(data.data);
    } catch (err) {
      setError(getApiError(err, 'Could not load bookings'));
    } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const confirmCancel = async () => {
    if (!cancelTarget) return;
    setBusy(true); setError(''); setMessage('');
    try {
      await api.post(`/bookings/${cancelTarget.id}/cancel`);
      setMessage(`Booking ${cancelTarget.bookingRef} cancelled. Mock payment refunded where applicable.`);
      setCancelTarget(null);
      await load();
    } catch (err) {
      setError(getApiError(err, 'Could not cancel booking'));
      setCancelTarget(null);
    } finally { setBusy(false); }
  };

  return (
    <Box>
      <PageHeader
        title="My bookings"
        subtitle="Demo bookings and mock payments — no real charge or airline ticket is issued"
        action={<Button variant="contained" onClick={() => navigate('/flights')}>+ Book a flight</Button>}
      />
      <Alert severity="warning" sx={{ mb: 2, borderRadius: 3 }}>
        <b>Demo module:</b> bookings and payments here are simulated for the project demonstration. No real money is transferred and no ticket is issued.
      </Alert>
      {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 3 }}>{error}</Alert>}
      {message && <Alert severity="success" onClose={() => setMessage('')} sx={{ mb: 2, borderRadius: 3 }}>{message}</Alert>}

      {loading ? <LoadingBox label="Loading bookings…" /> : bookings.length === 0 ? (
        <Card>
          <EmptyState
            title="No demo bookings yet"
            subtitle="Search the demo flight catalogue and choose “Book” to try the booking and mock payment flow."
            action={<Button variant="contained" onClick={() => navigate('/flights')}>Search flights</Button>}
          />
        </Card>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.6 }}>
          {bookings.map((b) => (
            <Card key={b.id} sx={{ borderLeft: `5px solid ${b.status === 'confirmed' ? '#10B981' : b.status === 'cancelled' ? '#E5484D' : '#F59E0B'}` }}>
              <CardContent sx={{ p: 2.2, '&:last-child': { pb: 2.2 } }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 2, flexWrap: 'wrap' }}>
                  <Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5, flexWrap: 'wrap' }}>
                      <Typography sx={{ fontSize: 16, fontWeight: 900, color: '#1F3864', letterSpacing: '.03em' }}>{b.bookingRef}</Typography>
                      {bookingChip(b.status)}
                      {paymentChip(b.payment?.status)}
                    </Box>
                    <Typography sx={{ fontSize: 15, fontWeight: 800 }}>
                      {b.flight ? `${b.flight.airline.name} · ${b.flight.flightNumber}` : 'Flight unavailable'}
                    </Typography>
                    {b.flight && (
                      <Typography sx={{ fontSize: 12.5, color: '#64748B', mt: 0.3 }}>
                        {b.flight.origin.iataCode} → {b.flight.destination.iataCode} · {formatDate(b.flight.departureAt)} {formatTime(b.flight.departureAt)} → {formatDate(b.flight.arrivalAt)} {formatTime(b.flight.arrivalAt)} · {b.flight.cabinClass}
                      </Typography>
                    )}
                  </Box>
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    {b.status === 'pending_payment' && (
                      <Button size="small" variant="contained" onClick={() => navigate(`/bookings/${b.id}/pay`)}>Pay now (Mock)</Button>
                    )}
                    {b.status === 'confirmed' && (
                      <Button size="small" variant="outlined" onClick={() => navigate(`/bookings/${b.id}/pay`)}>View receipt</Button>
                    )}
                    {b.status !== 'cancelled' && (
                      <Button size="small" variant="outlined" color="error" onClick={() => setCancelTarget(b)}>Cancel</Button>
                    )}
                  </Box>
                </Box>

                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 1.2, mt: 1.6 }}>
                  <Box sx={{ p: 1.2, borderRadius: 2, bgcolor: '#F8FAFD' }}>
                    <Typography sx={{ fontSize: 10.5, fontWeight: 800, color: '#64748B', textTransform: 'uppercase' }}>Passenger</Typography>
                    <Typography sx={{ fontSize: 13, fontWeight: 700 }}>{b.passengerName}</Typography>
                  </Box>
                  <Box sx={{ p: 1.2, borderRadius: 2, bgcolor: '#F8FAFD' }}>
                    <Typography sx={{ fontSize: 10.5, fontWeight: 800, color: '#64748B', textTransform: 'uppercase' }}>Seats</Typography>
                    <Typography sx={{ fontSize: 13, fontWeight: 700 }}>{b.seats}</Typography>
                  </Box>
                  <Box sx={{ p: 1.2, borderRadius: 2, bgcolor: '#F8FAFD' }}>
                    <Typography sx={{ fontSize: 10.5, fontWeight: 800, color: '#64748B', textTransform: 'uppercase' }}>Total (Demo)</Typography>
                    <Typography sx={{ fontSize: 13, fontWeight: 800, color: '#1F3864' }}>{formatCurrency(b.totalAmount, b.currency)}</Typography>
                  </Box>
                  <Box sx={{ p: 1.2, borderRadius: 2, bgcolor: '#F8FAFD' }}>
                    <Typography sx={{ fontSize: 10.5, fontWeight: 800, color: '#64748B', textTransform: 'uppercase' }}>Payment</Typography>
                    <Typography sx={{ fontSize: 12.5, fontWeight: 700 }}>
                      {b.payment ? `${b.payment.method}${b.payment.transactionRef ? ` · ${b.payment.transactionRef}` : ''}` : 'Not attempted'}
                    </Typography>
                  </Box>
                </Box>
                {b.payment?.status === 'failed' && b.status === 'pending_payment' && (
                  <Typography sx={{ fontSize: 11.5, color: '#B45309', mt: 1 }}>
                    Last mock payment attempt failed. Use “Pay now (Mock)” to retry.
                  </Typography>
                )}
              </CardContent>
            </Card>
          ))}
        </Box>
      )}

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel this demo booking?"
        content={cancelTarget ? cancelTarget.status === 'confirmed'
          ? `Cancel ${cancelTarget.bookingRef}? The mock payment of ${formatCurrency(cancelTarget.totalAmount, cancelTarget.currency)} will be marked as refunded (demo only).`
          : `Cancel ${cancelTarget.bookingRef}? No payment has been taken yet.` : ''}
        confirmLabel="Cancel booking"
        loading={busy}
        onConfirm={confirmCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </Box>
  );
}
