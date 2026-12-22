import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Box, Button, Card, CardContent, Chip, Typography } from '@mui/material';
import api, { getApiError } from '../api/client.js';
import { PageHeader, LoadingBox, EmptyState, ConfirmDialog } from '../components/UI.jsx';
import { formatCurrency, formatDate, formatTime } from '../utils/format.js';

const bookingChip = (b) => {
  if (b.status === 'cancelled' && b.refundRef) {
    return <Chip label="Refunded (Demo)" size="small" sx={{ bgcolor: '#E3F8FF', color: '#0E6385', fontWeight: 800 }} />;
  }
  const map = {
    pending_payment: { bg: '#FFF0D5', color: '#A15C07', label: 'Pending payment' },
    confirmed: { bg: '#DCF7EA', color: '#0F7A60', label: 'Confirmed (Demo)' },
    cancelled: { bg: '#FEE2E2', color: '#991B1B', label: 'Cancelled' },
  };
  const s = map[b.status] || map.pending_payment;
  return <Chip label={s.label} size="small" sx={{ bgcolor: s.bg, color: s.color, fontWeight: 800 }} />;
};
const paymentChip = (status) => {
  if (!status) return <Chip label="Not paid" size="small" sx={{ bgcolor: '#E6EEF9', color: '#475569', fontWeight: 700 }} />;
  const map = {
    paid: { bg: '#DCF7EA', color: '#0F7A60', label: 'Mock paid' },
    failed: { bg: '#FEE2E2', color: '#991B1B', label: 'Mock failed' },
    refunded: { bg: '#E3F8FF', color: '#0E6385', label: 'Mock refunded' },
  };
  const s = map[status] || { bg: '#E6EEF9', color: '#475569', label: status };
  return <Chip label={s.label} size="small" sx={{ bgcolor: s.bg, color: s.color, fontWeight: 800 }} />;
};

export default function MyBookingsPage() {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [cancelTarget, setCancelTarget] = useState(null);
  const [refundTarget, setRefundTarget] = useState(null);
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
      setMessage(`Pending booking ${cancelTarget.bookingRef} cancelled. No payment was taken.`);
      setCancelTarget(null);
      await load();
    } catch (err) {
      setError(getApiError(err, 'Could not cancel booking'));
      setCancelTarget(null);
    } finally { setBusy(false); }
  };

  const confirmRefund = async () => {
    if (!refundTarget) return;
    setBusy(true); setError(''); setMessage('');
    try {
      const { data } = await api.post(`/bookings/${refundTarget.id}/refund`);
      setMessage(`Refund requested (Demo) for ${refundTarget.bookingRef}: ${formatCurrency(data.booking.refundAmount, data.booking.currency)} mock refund (fee ${formatCurrency(data.booking.refundFee, data.booking.currency)}, ref ${data.booking.refundRef}).`);
      setRefundTarget(null);
      await load();
    } catch (err) {
      setError(getApiError(err, 'Could not refund booking'));
      setRefundTarget(null);
    } finally { setBusy(false); }
  };

  return (
    <Box>
      <PageHeader
        title="My bookings"
        subtitle="Demo bookings, mock payments, refunds and flight changes — no real charge or airline ticket is issued"
        action={<Button variant="contained" color="secondary" onClick={() => navigate('/flights')}>+ Book a flight</Button>}
      />
      <Alert severity="warning" sx={{ mb: 2, borderRadius: 3 }}>
        <b>Demo module:</b> bookings, mock payments, refunds and flight changes are simulated. No real money is transferred and no ticket is issued. See{' '}
        <Box component="span" onClick={() => navigate('/policies')} sx={{ textDecoration: 'underline', cursor: 'pointer', fontWeight: 800 }}>Policies &amp; refund rules</Box>.
      </Alert>
      {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 3 }}>{error}</Alert>}
      {message && <Alert severity="success" onClose={() => setMessage('')} sx={{ mb: 2, borderRadius: 3 }}>{message}</Alert>}

      {loading ? <LoadingBox label="Loading bookings…" /> : bookings.length === 0 ? (
        <Card>
          <EmptyState
            title="No demo bookings yet"
            subtitle="Search the demo flight catalogue and choose “Book” to try the booking, mock payment, refund and flight-change flow."
            action={<Button variant="contained" color="secondary" onClick={() => navigate('/flights')}>Search flights</Button>}
          />
        </Card>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.6 }}>
          {bookings.map((b) => (
            <Card key={b.id} sx={{ borderLeft: `5px solid ${b.status === 'confirmed' ? '#0FBA82' : b.status === 'cancelled' ? (b.refundRef ? '#F97216' : '#EF4444') : '#F97216'}` }}>
              <CardContent sx={{ p: 2.2, '&:last-child': { pb: 2.2 } }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 2, flexWrap: 'wrap' }}>
                  <Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5, flexWrap: 'wrap' }}>
                      <Typography sx={{ fontSize: 16, fontWeight: 900, color: '#10254F', letterSpacing: '.03em' }}>{b.bookingRef}</Typography>
                      {bookingChip(b)}
                      {paymentChip(b.payment?.status)}
                      {b.changeCount > 0 && <Chip label={`Changed ${b.changeCount}×`} size="small" sx={{ bgcolor: '#E8F1FF', color: '#0F4C9C', fontWeight: 700 }} />}
                    </Box>
                    <Typography sx={{ fontSize: 15, fontWeight: 800 }}>
                      {b.flight ? `${b.flight.airline.name} · ${b.flight.flightNumber}` : 'Flight unavailable'}
                    </Typography>
                    {b.flight && (
                      <Typography sx={{ fontSize: 12.5, color: '#5B6B82', mt: 0.3 }}>
                        {b.flight.origin.iataCode} → {b.flight.destination.iataCode} · {formatDate(b.flight.departureAt)} {formatTime(b.flight.departureAt)} → {formatDate(b.flight.arrivalAt)} {formatTime(b.flight.arrivalAt)} · {b.flight.cabinClass}
                      </Typography>
                    )}
                  </Box>
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    {b.status === 'pending_payment' && (
                      <>
                        <Button size="small" variant="contained" color="secondary" onClick={() => navigate(`/bookings/${b.id}/pay`)}>Pay now (Mock)</Button>
                        <Button size="small" variant="outlined" color="error" onClick={() => setCancelTarget(b)}>Cancel</Button>
                      </>
                    )}
                    {b.status === 'confirmed' && (
                      <>
                        <Button size="small" variant="outlined" onClick={() => navigate(`/bookings/${b.id}/pay`)}>View receipt</Button>
                        <Button size="small" variant="contained" onClick={() => navigate(`/bookings/${b.id}/change`)} disabled={b.changeCount >= 2}>Change flight</Button>
                        <Button size="small" variant="outlined" color="secondary" onClick={() => setRefundTarget(b)}>Request refund</Button>
                      </>
                    )}
                  </Box>
                </Box>

                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 1.2, mt: 1.6 }}>
                  <Box sx={{ p: 1.2, borderRadius: 2, bgcolor: '#F7FAFF' }}>
                    <Typography sx={{ fontSize: 10.5, fontWeight: 800, color: '#5B6B82', textTransform: 'uppercase' }}>Passenger</Typography>
                    <Typography sx={{ fontSize: 13, fontWeight: 700 }}>{b.passengerName}</Typography>
                  </Box>
                  <Box sx={{ p: 1.2, borderRadius: 2, bgcolor: '#F7FAFF' }}>
                    <Typography sx={{ fontSize: 10.5, fontWeight: 800, color: '#5B6B82', textTransform: 'uppercase' }}>Seats</Typography>
                    <Typography sx={{ fontSize: 13, fontWeight: 700 }}>{b.seats}</Typography>
                  </Box>
                  <Box sx={{ p: 1.2, borderRadius: 2, bgcolor: '#F7FAFF' }}>
                    <Typography sx={{ fontSize: 10.5, fontWeight: 800, color: '#5B6B82', textTransform: 'uppercase' }}>Total (Demo)</Typography>
                    <Typography sx={{ fontSize: 13, fontWeight: 800, color: '#10254F' }}>{formatCurrency(b.totalAmount, b.currency)}</Typography>
                  </Box>
                  <Box sx={{ p: 1.2, borderRadius: 2, bgcolor: '#F7FAFF' }}>
                    <Typography sx={{ fontSize: 10.5, fontWeight: 800, color: '#5B6B82', textTransform: 'uppercase' }}>Payment</Typography>
                    <Typography sx={{ fontSize: 12.5, fontWeight: 700 }}>
                      {b.payment ? `${b.payment.method}${b.payment.transactionRef ? ` · ${b.payment.transactionRef}` : ''}` : 'Not attempted'}
                    </Typography>
                  </Box>
                </Box>
                {b.passportNumber && (
                  <Box sx={{ mt: 1.1, px: 1.2, py: 0.8, borderRadius: 2, bgcolor: '#F2F7FF', border: '1px solid #D6E4FF', display: 'flex', gap: 1.5, flexWrap: 'wrap', alignItems: 'center', fontSize: 12 }}>
                    <Typography sx={{ fontSize: 12, fontWeight: 800, color: '#10254F' }}>🛂 Passport</Typography>
                    <Typography sx={{ fontSize: 12, color: '#34455E' }}><b>{b.passportNumber}</b> · expires {formatDate(b.passportExpiry)} · {b.nationality}</Typography>
                  </Box>
                )}

                {b.refundAmount != null && (
                  <Box sx={{ mt: 1.3, p: 1.2, borderRadius: 2.2, bgcolor: '#FFF7EE', border: '1px solid #FFE1BF', display: 'flex', gap: 2, flexWrap: 'wrap', fontSize: 12.5 }}>
                    <span><b>Mock refund:</b> {formatCurrency(b.refundAmount, b.currency)}</span>
                    <span><b>Cancellation fee:</b> {formatCurrency(b.refundFee, b.currency)}</span>
                    <span><b>Refund ref:</b> {b.refundRef}</span>
                  </Box>
                )}
                {b.changeFeeTotal > 0 && (
                  <Typography sx={{ fontSize: 11.5, color: '#5B6B82', mt: 1 }}>
                    Flight changes: {b.changeCount} · total change fees {formatCurrency(b.changeFeeTotal, b.currency)} (demo)
                  </Typography>
                )}
                {b.payment?.status === 'failed' && b.status === 'pending_payment' && (
                  <Typography sx={{ fontSize: 11.5, color: '#B45309', mt: 1 }}>
                    Last mock payment attempt failed. Use “Pay now (Mock)” to retry.
                  </Typography>
                )}
                {b.status === 'confirmed' && b.refundEstimate && (
                  <Typography sx={{ fontSize: 11.5, color: '#5B6B82', mt: 1 }}>
                    Refund if requested now: {formatCurrency(b.refundEstimate.refundAmount, b.currency)} (total {formatCurrency(b.totalAmount, b.currency)} − {b.refundEstimate.feePct}% fee {formatCurrency(b.refundEstimate.fee, b.currency)}).
                  </Typography>
                )}
              </CardContent>
            </Card>
          ))}
        </Box>
      )}

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel pending demo booking?"
        content={cancelTarget ? `Cancel ${cancelTarget.bookingRef}? No payment has been taken for this booking.` : ''}
        confirmLabel="Cancel booking"
        loading={busy}
        onConfirm={confirmCancel}
        onCancel={() => setCancelTarget(null)}
      />
      <ConfirmDialog
        open={Boolean(refundTarget)}
        title="Request demo refund?"
        content={refundTarget ? `Refund ${refundTarget.bookingRef}? Mock refund ${formatCurrency(refundTarget.refundEstimate?.refundAmount, refundTarget.currency)} after a ${refundTarget.refundEstimate?.feePct}% cancellation fee (${formatCurrency(refundTarget.refundEstimate?.fee, refundTarget.currency)}). This is a simulated refund — no real money is returned and no ticket was issued.` : ''}
        confirmLabel="Request refund (Mock)"
        loading={busy}
        color="secondary"
        onConfirm={confirmRefund}
        onCancel={() => setRefundTarget(null)}
      />
    </Box>
  );
}
