import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  Alert, Box, Button, Card, CardContent, Checkbox, Chip, FormControlLabel, MenuItem,
  TextField, Typography,
} from '@mui/material';
import api, { getApiError } from '../api/client.js';
import { useAuth } from '../contexts/AuthContext.jsx';
import { PageHeader, LoadingBox, ConfirmDialog } from '../components/UI.jsx';
import { formatCurrency, formatDate, formatDuration, formatTime } from '../utils/format.js';

const METHODS = [
  { value: 'card', label: 'Card (Mock) 💳' },
  { value: 'bkash', label: 'bKash (Mock) 📱' },
  { value: 'paypal', label: 'PayPal (Mock) 🌐' },
  { value: 'bank_transfer', label: 'Bank transfer (Demo) 🏦' },
];

const statusChip = (status) => {
  const map = {
    pending_payment: { bg: '#FFF0D5', color: '#A15C07', label: 'Pending payment' },
    confirmed: { bg: '#DCF7EA', color: '#0F7A4F', label: 'Confirmed (Demo)' },
    cancelled: { bg: '#FEE2E2', color: '#991B1B', label: 'Cancelled' },
  };
  const s = map[status] || map.pending_payment;
  return <Chip label={s.label} size="small" sx={{ bgcolor: s.bg, color: s.color, fontWeight: 700 }} />;
};

export default function BookingPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const flightId = searchParams.get('flightId');
  const isPayMode = Boolean(id);

  const [flight, setFlight] = useState(null);
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ passengerName: user?.name || '', seats: '1', passportNumber: '', passportExpiry: '', nationality: '' });
  const [method, setMethod] = useState('card');
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [refundOpen, setRefundOpen] = useState(false);

  const loadBooking = async () => {
    const { data } = await api.get(`/bookings/${id}`);
    setBooking(data.booking);
    return data.booking;
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true); setError('');
      try {
        if (isPayMode) {
          const { data } = await api.get(`/bookings/${id}`);
          if (!cancelled) setBooking(data.booking);
        } else {
          if (!flightId) throw new Error('Flight id is missing');
          const { data } = await api.get(`/flights/${flightId}`);
          if (!cancelled) setFlight(data.flight);
        }
      } catch (err) {
        if (!cancelled) setError(getApiError(err, 'Could not load booking information'));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [id, flightId, isPayMode]);

  const submitBooking = async (e) => {
    e.preventDefault();
    setBusy(true); setError(''); setMessage('');
    try {
      const { data } = await api.post('/bookings', {
        flightId: Number(flightId),
        passengerName: form.passengerName,
        passportNumber: form.passportNumber,
        passportExpiry: form.passportExpiry,
        nationality: form.nationality,
        seats: Number(form.seats),
      });
      navigate(`/bookings/${data.booking.id}/pay`, { replace: true });
    } catch (err) {
      setError(getApiError(err, 'Could not create booking'));
    } finally { setBusy(false); }
  };

  const submitPayment = async (e) => {
    e.preventDefault();
    setBusy(true); setError(''); setMessage('');
    try {
      const { data } = await api.post(`/bookings/${id}/pay`, { method, simulateFailure });
      setBooking(data.booking);
      setMessage(`Mock payment successful — transaction ${data.payment.transactionRef}.`);
    } catch (err) {
      setError(getApiError(err, 'Mock payment could not be completed'));
      try { await loadBooking(); } catch { /* keep previous state */ }
    } finally { setBusy(false); }
  };

  const submitRefund = async () => {
    setBusy(true); setError(''); setMessage('');
    try {
      const { data } = await api.post(`/bookings/${id}/refund`);
      setBooking(data.booking);
      setMessage(`Mock refund completed: ${formatCurrency(data.booking.refundAmount, data.booking.currency)} (fee ${formatCurrency(data.booking.refundFee, data.booking.currency)}, ref ${data.booking.refundRef}).`);
      setRefundOpen(false);
    } catch (err) {
      setError(getApiError(err, 'Could not refund booking'));
      setRefundOpen(false);
    } finally { setBusy(false); }
  };

  if (loading) return <LoadingBox label="Loading booking…" />;

  const currentFlight = booking?.flight || flight;
  const total = booking ? booking.totalAmount : (currentFlight ? currentFlight.baseFare * Number(form.seats || 1) : 0);

  const FlightSummary = currentFlight ? (
    <Card sx={{ borderTop: '4px solid #2363EA' }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
          <Typography sx={{ fontSize: 15, fontWeight: 800, color: '#10254F' }}>Flight summary (Demo data)</Typography>
          <Chip label={currentFlight.cabinClass} size="small" sx={{ bgcolor: '#E6F0FF', color: '#1F4E9C' }} />
        </Box>
        <Typography sx={{ fontSize: 18, fontWeight: 800 }}>{currentFlight.airline.name} · {currentFlight.flightNumber}</Typography>
        <Typography sx={{ fontSize: 13, color: '#64748B', mt: 0.3 }}>
          {currentFlight.origin.city} ({currentFlight.origin.iataCode}) → {currentFlight.destination.city} ({currentFlight.destination.iataCode})
        </Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1.2, my: 2 }}>
          <Box sx={{ p: 1.4, borderRadius: 2.5, bgcolor: '#F6FAFF' }}>
            <Typography sx={{ fontSize: 11, color: '#64748B', fontWeight: 700 }}>Departure</Typography>
            <Typography sx={{ fontSize: 13.5, fontWeight: 800 }}>{formatDate(currentFlight.departureAt)} · {formatTime(currentFlight.departureAt)}</Typography>
          </Box>
          <Box sx={{ p: 1.4, borderRadius: 2.5, bgcolor: '#F4F8FF' }}>
            <Typography sx={{ fontSize: 11, color: '#64748B', fontWeight: 700 }}>Arrival</Typography>
            <Typography sx={{ fontSize: 13.5, fontWeight: 800 }}>{formatDate(currentFlight.arrivalAt)} · {formatTime(currentFlight.arrivalAt)}</Typography>
          </Box>
          <Box sx={{ p: 1.4, borderRadius: 2.5, bgcolor: '#F0FCF5' }}>
            <Typography sx={{ fontSize: 11, color: '#64748B', fontWeight: 700 }}>Duration</Typography>
            <Typography sx={{ fontSize: 13.5, fontWeight: 800 }}>{formatDuration(currentFlight.durationMinutes)}</Typography>
          </Box>
        </Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography sx={{ fontSize: 12.5, color: '#64748B' }}>Base fare per seat</Typography>
          <Typography sx={{ fontSize: 18, fontWeight: 800, color: '#10254F' }}>{formatCurrency(currentFlight.baseFare, currentFlight.currency)}</Typography>
        </Box>
      </CardContent>
    </Card>
  ) : null;

  if (isPayMode && booking) {
    if (booking.status === 'confirmed') {
      return (
        <Box>
          <PageHeader title="Booking confirmed (Demo)" subtitle="Mock payment completed — no real charge or ticket was issued" />
          <Alert severity="success" sx={{ mb: 2, borderRadius: 3 }}>
            {message || `Booking ${booking.bookingRef} is confirmed with mock payment ${booking.payment?.transactionRef}.`}
          </Alert>
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 2, alignItems: 'start' }}>
            {FlightSummary}
            <Card sx={{ borderTop: '5px solid #10B981' }}>
              <CardContent>
                <Typography sx={{ fontSize: 15, fontWeight: 800, color: '#10254F', mb: 1.2 }}>Booking receipt (Demo)</Typography>
                <Typography sx={{ fontSize: 12.5, color: '#64748B' }}>Booking reference</Typography>
                <Typography sx={{ fontSize: 20, fontWeight: 900, color: '#10254F', letterSpacing: '.04em', mb: 1.2 }}>{booking.bookingRef}</Typography>
                <Typography sx={{ fontSize: 13 }}><b>Passenger:</b> {booking.passengerName}</Typography>
                <Typography sx={{ fontSize: 13 }}><b>Passport:</b> {booking.passportNumber} · exp {formatDate(booking.passportExpiry)} · {booking.nationality}</Typography>
                <Typography sx={{ fontSize: 13 }}><b>Seats:</b> {booking.seats}</Typography>
                <Typography sx={{ fontSize: 13 }}><b>Total:</b> {formatCurrency(booking.totalAmount, booking.currency)}</Typography>
                <Typography sx={{ fontSize: 13 }}><b>Payment:</b> {booking.payment?.method} · {booking.payment?.status}</Typography>
                <Typography sx={{ fontSize: 12, color: '#64748B', mt: 0.5 }}>Transaction: {booking.payment?.transactionRef}</Typography>
                <Alert severity="info" sx={{ mt: 2, borderRadius: 2.5, fontSize: 12 }}>
                  This is a demonstration booking. No real payment was taken and no airline ticket was issued.
                </Alert>
                <Box sx={{ display: 'flex', gap: 1, mt: 2, flexWrap: 'wrap' }}>
                  <Button variant="contained" color="secondary" onClick={() => navigate(`/bookings/${booking.id}/change`)} disabled={booking.changeCount >= 2}>Change flight</Button>
                  <Button variant="outlined" color="secondary" onClick={() => setRefundOpen(true)}>Request refund</Button>
                  <Button variant="outlined" onClick={() => navigate('/bookings')}>My bookings</Button>
                  <Button variant="text" onClick={() => navigate('/flights')}>Search flights</Button>
                </Box>
                {booking.refundEstimate && (
                  <Typography sx={{ fontSize: 11.5, color: '#5B6B82', mt: 1.2 }}>
                    Refund policy (Demo): {booking.refundEstimate.feePct}% fee now → mock refund {formatCurrency(booking.refundEstimate.refundAmount, booking.currency)}.
                  </Typography>
                )}
                {booking.changeCount > 0 && (
                  <Typography sx={{ fontSize: 11.5, color: '#5B6B82', mt: 0.5 }}>
                    Flight changes used: {booking.changeCount} of 2 · change fees paid (demo): {formatCurrency(booking.changeFeeTotal, booking.currency)}
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Box>
          <ConfirmDialog
            open={refundOpen}
            title="Request demo refund?"
            content={booking.refundEstimate ? `Refund ${booking.bookingRef}? Mock refund ${formatCurrency(booking.refundEstimate.refundAmount, booking.currency)} after a ${booking.refundEstimate.feePct}% fee (${formatCurrency(booking.refundEstimate.fee, booking.currency)}). Simulated only — no real money is returned.` : ''}
            confirmLabel="Request refund (Mock)"
            loading={busy}
            color="secondary"
            onConfirm={submitRefund}
            onCancel={() => setRefundOpen(false)}
          />
        </Box>
      );
    }
    if (booking.status === 'cancelled') {
      return (
        <Box>
          <PageHeader title="Booking cancelled" subtitle={`Reference ${booking.bookingRef}`} />
          {message && <Alert severity="success" onClose={() => setMessage('')} sx={{ mb: 2, borderRadius: 3 }}>{message}</Alert>}
          <Alert severity={booking.refundAmount != null ? 'info' : 'warning'} sx={{ mb: 2, borderRadius: 3 }}>
            This demo booking was cancelled. {booking.refundAmount != null
              ? `Mock refund ${formatCurrency(booking.refundAmount, booking.currency)} after ${formatCurrency(booking.refundFee, booking.currency)} fee (refund ref ${booking.refundRef}) — no real money was returned.`
              : 'No payment was taken.'}
          </Alert>
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 2, alignItems: 'start' }}>
            {FlightSummary}
            <Card><CardContent>
              <Typography sx={{ fontSize: 14, fontWeight: 800, color: '#10254F', mb: 1 }}>Booking details</Typography>
              <Typography sx={{ fontSize: 13 }}><b>Reference:</b> {booking.bookingRef}</Typography>
              <Typography sx={{ fontSize: 13 }}><b>Passenger:</b> {booking.passengerName} · {booking.seats} seat(s)</Typography>
              <Typography sx={{ fontSize: 13 }}><b>Passport:</b> {booking.passportNumber} · exp {formatDate(booking.passportExpiry)} · {booking.nationality}</Typography>
              <Typography sx={{ fontSize: 13 }}><b>Total:</b> {formatCurrency(booking.totalAmount, booking.currency)}</Typography>
              {booking.refundAmount != null && (
                <>
                  <Typography sx={{ fontSize: 13 }}><b>Mock refund:</b> {formatCurrency(booking.refundAmount, booking.currency)} (fee {formatCurrency(booking.refundFee, booking.currency)})</Typography>
                  <Typography sx={{ fontSize: 12, color: '#5B6B82' }}>Refund ref: {booking.refundRef}</Typography>
                </>
              )}
              <Button variant="contained" sx={{ mt: 2 }} onClick={() => navigate('/bookings')}>My bookings</Button>
            </CardContent></Card>
          </Box>
        </Box>
      );
    }
    return (
      <Box>
        <PageHeader title="Mock payment (Demo)" subtitle={`Booking ${booking.bookingRef} · no real charge or ticket is issued`} />
        <Alert severity="warning" sx={{ mb: 2, borderRadius: 3 }}>
          <b>Demo payment only:</b> choose a mock method below. Do not enter real card or bank details — none are requested or stored.
        </Alert>
        {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 3 }}>{error}</Alert>}
        {booking.payment?.status === 'failed' && (
          <Alert severity="warning" sx={{ mb: 2, borderRadius: 3 }}>
            The previous mock payment attempt failed (transaction {booking.payment.transactionRef}). You can retry below.
          </Alert>
        )}
        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 2, alignItems: 'start' }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {FlightSummary}
            <Card>
              <CardContent>
                <Typography sx={{ fontSize: 15, fontWeight: 800, color: '#10254F', mb: 1.2 }}>Booking summary</Typography>
                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0.8, fontSize: 13 }}>
                  <Typography sx={{ fontSize: 13 }}><b>Passenger:</b> {booking.passengerName}</Typography>
                  <Typography sx={{ fontSize: 13 }}><b>Seats:</b> {booking.seats}</Typography>
                  <Typography sx={{ fontSize: 13, gridColumn: 'span 2' }}><b>Passport:</b> {booking.passportNumber} · exp {formatDate(booking.passportExpiry)} · {booking.nationality}</Typography>
                  <Typography component="div" sx={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 0.8 }}><b>Status:</b> {statusChip(booking.status)}</Typography>
                  <Typography sx={{ fontSize: 13 }}><b>Total:</b> {formatCurrency(booking.totalAmount, booking.currency)}</Typography>
                </Box>
              </CardContent>
            </Card>
          </Box>
          <Card sx={{ p: 2.4, borderTop: '5px solid #14B7A5' }}>
            <Box component="form" onSubmit={submitPayment}>
              <Typography sx={{ fontSize: 15, fontWeight: 800, color: '#10254F' }}>Mock payment method</Typography>
              <Typography sx={{ fontSize: 12, color: '#64748B', mt: 0.3, mb: 1.5 }}>Simulated checkout for project demonstration.</Typography>
              <TextField select fullWidth label="Payment method" value={method} onChange={(e) => setMethod(e.target.value)}>
                {METHODS.map((m) => <MenuItem key={m.value} value={m.value}>{m.label}</MenuItem>)}
              </TextField>
              <Box sx={{ p: 1.5, mt: 1.5, borderRadius: 2.5, bgcolor: '#F4F8FF', border: '1px solid #E5DBFF' }}>
                <Typography sx={{ fontSize: 11, fontWeight: 800, color: '#0E7F8C', textTransform: 'uppercase', letterSpacing: '.05em' }}>Amount to pay (mock)</Typography>
                <Typography sx={{ fontSize: 25, fontWeight: 900, color: '#0E7F8C' }}>{formatCurrency(total, booking.currency)}</Typography>
              </Box>
              <FormControlLabel
                sx={{ mt: 1.2 }}
                control={<Checkbox checked={simulateFailure} onChange={(e) => setSimulateFailure(e.target.checked)} size="small" />}
                label={<Typography sx={{ fontSize: 12.5, color: '#64748B' }}>Simulate failed payment (demo test)</Typography>}
              />
              <Button type="submit" variant="contained" color="secondary" fullWidth disabled={busy} sx={{ mt: 1.5, height: 42 }}>
                {busy ? 'Processing mock payment…' : `Pay ${formatCurrency(total, booking.currency)} (Mock)`}
              </Button>
              <Button variant="text" fullWidth sx={{ mt: 1 }} onClick={() => navigate('/bookings')} disabled={busy}>
                Back to my bookings
              </Button>
              <Typography sx={{ fontSize: 11.5, color: '#64748B', mt: 1.2 }}>
                No real card details, OTP or bank credentials are collected. A mock transaction reference is generated for every attempt.
              </Typography>
            </Box>
          </Card>
        </Box>
      </Box>
    );
  }

  // New booking mode
  if (!isPayMode) {
    if (error && !flight) {
      return (
        <Box>
          <PageHeader title="Book flight (Demo)" />
          <Alert severity="error" sx={{ mb: 2, borderRadius: 3 }}>{error}</Alert>
          <Button variant="outlined" onClick={() => navigate('/flights')}>← Back to search flights</Button>
        </Box>
      );
    }
    return (
      <Box>
        <PageHeader title="Book flight (Demo)" subtitle="Reserve a demonstration flight and complete a mock payment" />
        <Alert severity="warning" sx={{ mb: 2, borderRadius: 3 }}>
          <b>Demo booking & mock payment:</b> no real payment is charged and no airline ticket is issued. This module is an optional extension beyond the D-1 baseline.
        </Alert>
        {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 3 }}>{error}</Alert>}
        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 2, alignItems: 'start' }}>
          {FlightSummary}
          <Card sx={{ p: 2.4, borderTop: '5px solid #2363EA' }}>
            <Box component="form" onSubmit={submitBooking}>
              <Typography sx={{ fontSize: 15, fontWeight: 800, color: '#10254F' }}>Passenger details</Typography>
              <Typography sx={{ fontSize: 12, color: '#64748B', mt: 0.3, mb: 1.5 }}>Up to 4 seats per demo booking.</Typography>
              <TextField label="Passenger full name" required fullWidth value={form.passengerName} onChange={(e) => setForm({ ...form, passengerName: e.target.value })} sx={{ mb: 1.5 }} />
              <TextField select label="Seats" fullWidth value={form.seats} onChange={(e) => setForm({ ...form, seats: e.target.value })} sx={{ mb: 1.5 }}>
                {[1, 2, 3, 4].map((n) => <MenuItem key={n} value={String(n)}>{n} seat{n > 1 ? 's' : ''}</MenuItem>)}
              </TextField>
              <Box sx={{ p: 1.5, mb: 1.6, borderRadius: 2.5, background: 'linear-gradient(135deg,#E7EFFF 0%,#E4FAF6 55%,#F1E9FF 100%)', border: '1px solid #CFE0FA' }}>
                <Typography sx={{ fontSize: 12, fontWeight: 900, color: '#10254F', mb: 1.1, display: 'flex', alignItems: 'center', gap: 0.6 }}>
                  🛂 Passport details
                  <Chip label="Demo data only" size="small" sx={{ bgcolor: '#FFFFFF', color: '#2363EA', fontSize: 9.5, height: 19, fontWeight: 800 }} />
                </Typography>
                <TextField
                  label="Passport number"
                  required
                  fullWidth
                  placeholder="e.g. A01234567"
                  value={form.passportNumber}
                  onChange={(e) => setForm({ ...form, passportNumber: e.target.value.toUpperCase() })}
                  inputProps={{ maxLength: 20 }}
                  helperText="5–20 letters or digits · stored as demo booking data only"
                  sx={{ mb: 1.3, '& .MuiOutlinedInput-root': { background: '#fff' } }}
                />
                <TextField
                  label="Passport expiry date"
                  type="date"
                  required
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  value={form.passportExpiry}
                  onChange={(e) => setForm({ ...form, passportExpiry: e.target.value })}
                  helperText="Must remain valid on or after the flight departure date"
                  sx={{ mb: 1.3, '& .MuiOutlinedInput-root': { background: '#fff' } }}
                />
                <TextField
                  label="Nationality"
                  required
                  fullWidth
                  placeholder="e.g. Bangladeshi"
                  value={form.nationality}
                  onChange={(e) => setForm({ ...form, nationality: e.target.value })}
                  sx={{ '& .MuiOutlinedInput-root': { background: '#fff' } }}
                />
              </Box>
              <Box sx={{ p: 1.6, borderRadius: 2.5, bgcolor: '#F6FAFF', border: '1px solid #D8E7FB', mb: 1.6 }}>
                <Typography sx={{ fontSize: 11, fontWeight: 800, color: '#1F4E9C', textTransform: 'uppercase', letterSpacing: '.05em' }}>Estimated total</Typography>
                <Typography sx={{ fontSize: 25, fontWeight: 900, color: '#10254F' }}>{currentFlight ? formatCurrency(total, currentFlight.currency) : '—'}</Typography>
                <Typography sx={{ fontSize: 11.5, color: '#64748B' }}>
                  {currentFlight ? `${formatCurrency(currentFlight.baseFare, currentFlight.currency)} × ${form.seats} seat(s)` : ''}
                </Typography>
              </Box>
              <Button type="submit" variant="contained" color="secondary" fullWidth disabled={busy || !currentFlight} sx={{ height: 42 }}>
                {busy ? 'Creating booking…' : 'Continue to mock payment →'}
              </Button>
              <Button variant="text" fullWidth sx={{ mt: 1 }} onClick={() => navigate('/flights')} disabled={busy}>Cancel</Button>
            </Box>
          </Card>
        </Box>
      </Box>
    );
  }

  return (
    <Box>
      <PageHeader title="Booking" />
      <Alert severity="error">{error || 'Booking not found'}</Alert>
      <Button variant="outlined" sx={{ mt: 2 }} onClick={() => navigate('/bookings')}>My bookings</Button>
    </Box>
  );
}
