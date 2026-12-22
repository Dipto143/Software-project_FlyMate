import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Alert, Box, Button, Card, CardContent, Chip, Radio, Typography,
} from '@mui/material';
import api, { getApiError } from '../api/client.js';
import { PageHeader, LoadingBox, ConfirmDialog } from '../components/UI.jsx';
import { formatCurrency, formatDate, formatDuration, formatTime } from '../utils/format.js';

export default function ChangeFlightPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [result, setResult] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const load = async () => {
    setLoading(true); setError('');
    try {
      const { data: res } = await api.get(`/bookings/${id}/change-options`);
      setData(res);
      setSelectedId(res.options[0]?.flight.id ?? null);
    } catch (err) {
      setError(getApiError(err, 'Could not load flight change options'));
    } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [id]);

  const selected = data?.options.find((o) => o.flight.id === selectedId) || null;

  const submitChange = async () => {
    if (!selected) return;
    setBusy(true); setError(''); setMessage('');
    try {
      const { data: res } = await api.post(`/bookings/${id}/change`, { newFlightId: selected.flight.id });
      setResult(res);
      setConfirmOpen(false);
      setMessage(`Flight changed (Demo) to ${res.booking.flight.airline.name} ${res.booking.flight.flightNumber}. New total ${formatCurrency(res.booking.totalAmount, res.booking.currency)}.`);
      await load();
    } catch (err) {
      setError(getApiError(err, 'Could not change flight'));
      setConfirmOpen(false);
    } finally { setBusy(false); }
  };

  if (loading) return <LoadingBox label="Loading change options…" />;
  if (!data) {
    return (
      <Box>
        <PageHeader title="Change flight (Demo)" />
        <Alert severity="error" sx={{ mb: 2, borderRadius: 3 }}>{error || 'Booking not found'}</Alert>
        <Button variant="outlined" onClick={() => navigate('/bookings')}>← My bookings</Button>
      </Box>
    );
  }

  const { booking, policy, options } = data;

  return (
    <Box>
      <PageHeader
        title="Change flight (Demo)"
        subtitle={`Booking ${booking.bookingRef} · ${booking.flight.origin.iataCode} → ${booking.flight.destination.iataCode} · same route & currency only`}
        action={<Button variant="outlined" onClick={() => navigate('/bookings')}>← My bookings</Button>}
      />
      <Alert severity="warning" sx={{ mb: 2, borderRadius: 3 }}>
        <b>Demo flight change:</b> simulated only — no real ticket is reissued and no real charge is made. Change fees and fare differences are demonstration calculations.
      </Alert>
      {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 3 }}>{error}</Alert>}
      {message && <Alert severity="success" onClose={() => setMessage('')} sx={{ mb: 2, borderRadius: 3 }}>{message}</Alert>}

      <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 330px', gap: 2, alignItems: 'start' }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.6 }}>
          <Card sx={{ borderTop: '4px solid #14B7A5' }}>
            <CardContent sx={{ p: 2 }}>
              <Typography sx={{ fontSize: 12, fontWeight: 800, color: '#5B6B82', textTransform: 'uppercase', letterSpacing: '.05em', mb: 0.8 }}>Current flight</Typography>
              <Typography component="div" sx={{ fontSize: 17, fontWeight: 800, color: '#10254F', display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                <span>{booking.flight.airline.name} · {booking.flight.flightNumber}</span>
                <Chip label={booking.flight.cabinClass} size="small" sx={{ bgcolor: '#E8F1FF', color: '#0F4C9C' }} />
              </Typography>
              <Typography sx={{ fontSize: 13, color: '#5B6B82', mt: 0.4 }}>
                {booking.flight.origin.city} ({booking.flight.origin.iataCode}) → {booking.flight.destination.city} ({booking.flight.destination.iataCode}) · {formatDate(booking.flight.departureAt)} {formatTime(booking.flight.departureAt)} → {formatDate(booking.flight.arrivalAt)} {formatTime(booking.flight.arrivalAt)} · {formatDuration(booking.flight.durationMinutes)}
              </Typography>
              <Typography sx={{ fontSize: 13, fontWeight: 800, color: '#2363EA', mt: 1 }}>
                Paid total: {formatCurrency(booking.totalAmount, booking.currency)} · Seats: {booking.seats} · Changes used: {policy.changesUsed}/{policy.maxChanges}
              </Typography>
            </CardContent>
          </Card>

          {result && (
            <Alert severity="success" sx={{ borderRadius: 3 }}>
              <b>Flight changed successfully (Demo).</b> New flight: {result.booking.flight.airline.name} {result.booking.flight.flightNumber}. Change fee {formatCurrency(result.change.changeFee, result.booking.currency)} · New total {formatCurrency(result.booking.totalAmount, result.booking.currency)} · Remaining changes {result.change.remainingChanges}.
            </Alert>
          )}

          <Typography sx={{ fontSize: 15, fontWeight: 800, color: '#10254F', mt: 0.5 }}>
            Available alternative demo flights ({options.length})
          </Typography>
          {options.length === 0 ? (
            <Card><Box sx={{ p: 4, textAlign: 'center' }}>
              <Typography sx={{ fontSize: 32, mb: 1 }}>🔄</Typography>
              <Typography sx={{ fontSize: 15, fontWeight: 800, color: '#10254F' }}>No more changes available</Typography>
              <Typography sx={{ fontSize: 13, color: '#5B6B82', mt: 0.5 }}>
                {policy.remainingChanges === 0
                  ? `This booking has used all ${policy.maxChanges} allowed demo flight changes.`
                  : 'No alternative demo flights exist for this route and currency.'}
              </Typography>
            </Box></Card>
          ) : options.map((opt) => {
            const f = opt.flight;
            const active = selectedId === f.id;
            return (
              <Card
                key={f.id}
                onClick={() => setSelectedId(f.id)}
                className="card-hover"
                sx={{
                  cursor: 'pointer',
                  border: active ? '2px solid #F97216' : '1px solid #D9E4F5',
                  background: active ? 'linear-gradient(135deg,#FFF7EE,#F3FAFF)' : '#fff',
                }}
              >
                <CardContent sx={{ p: 2, display: 'flex', gap: 2, alignItems: 'center', '&:last-child': { pb: 2 } }}>
                  <Radio checked={active} onChange={() => setSelectedId(f.id)} value={f.id} size="small" />
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography component="div" sx={{ fontSize: 14.5, fontWeight: 800, color: '#10254F', display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                      <span>{f.airline.name} · {f.flightNumber}</span>
                      <Chip label={f.cabinClass} size="small" sx={{ bgcolor: '#E8F1FF', color: '#0F4C9C' }} />
                    </Typography>
                    <Typography sx={{ fontSize: 12.5, color: '#5B6B82', mt: 0.3 }}>
                      {formatDate(f.departureAt)} · {formatTime(f.departureAt)} → {formatDate(f.arrivalAt)} · {formatTime(f.arrivalAt)} · {formatDuration(f.durationMinutes)}
                    </Typography>
                    <Typography sx={{ fontSize: 12, color: '#6B7C93', mt: 0.3 }}>
                      Base fare × {booking.seats} seat(s): {formatCurrency(opt.newBase, booking.currency)} + change fee {formatCurrency(opt.changeFee, booking.currency)}
                    </Typography>
                  </Box>
                  <Box sx={{ textAlign: 'right', flexShrink: 0 }}>
                    <Typography sx={{ fontSize: 10.5, fontWeight: 800, color: '#5B6B82', textTransform: 'uppercase' }}>New total</Typography>
                    <Typography sx={{ fontSize: 19, fontWeight: 900, color: '#E8590C' }}>{formatCurrency(opt.newTotal, booking.currency)}</Typography>
                    <Typography sx={{ fontSize: 11, color: '#5B6B82' }}>was {formatCurrency(booking.totalAmount, booking.currency)}</Typography>
                  </Box>
                </CardContent>
              </Card>
            );
          })}
        </Box>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.6 }}>
          <Card sx={{ borderTop: '5px solid #F97216', p: 2.2 }}>
            <Typography sx={{ fontSize: 15, fontWeight: 800, color: '#10254F' }}>Change summary</Typography>
            <Typography sx={{ fontSize: 12, color: '#5B6B82', mt: 0.3, mb: 1.5 }}>Mock change policy applies</Typography>
            {selected ? (
              <>
                <Box sx={{ p: 1.4, borderRadius: 2.5, bgcolor: '#F3F9FF', mb: 1.2 }}>
                  <Typography sx={{ fontSize: 11, fontWeight: 800, color: '#5B6B82', textTransform: 'uppercase' }}>Selected flight</Typography>
                  <Typography sx={{ fontSize: 13.5, fontWeight: 800 }}>{selected.flight.airline.name} · {selected.flight.flightNumber}</Typography>
                  <Typography sx={{ fontSize: 12, color: '#5B6B82' }}>{formatDate(selected.flight.departureAt)} · {formatTime(selected.flight.departureAt)}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, mb: 0.5 }}><span>New base fare ({booking.seats} seat{booking.seats > 1 ? 's' : ''})</span><b>{formatCurrency(selected.newBase, booking.currency)}</b></Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, mb: 0.5 }}><span>Change fee ({policy.changeFeeForCabin ? booking.flight.cabinClass : ''})</span><b>{formatCurrency(selected.changeFee, booking.currency)}</b></Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', fontSize: 15, fontWeight: 900, color: '#E8590C', borderTop: '1px solid #FFE0C2', pt: 1, mt: 1 }}><span>New booking total</span><span>{formatCurrency(selected.newTotal, booking.currency)}</span></Box>
                <Button variant="contained" color="secondary" fullWidth disabled={busy} onClick={() => setConfirmOpen(true)} sx={{ mt: 1.8, height: 42 }}>
                  {busy ? 'Changing flight…' : 'Review & confirm change'}
                </Button>
              </>
            ) : <Typography sx={{ fontSize: 13, color: '#5B6B82' }}>Select an alternative flight to see the change fee and new total.</Typography>}
            <Button variant="text" fullWidth sx={{ mt: 0.8 }} onClick={() => navigate('/bookings')}>Cancel</Button>
          </Card>
          <Card sx={{ p: 2 }}>
            <Typography sx={{ fontSize: 13, fontWeight: 800, color: '#10254F', mb: 0.8 }}>Demo change policy</Typography>
            <Typography sx={{ fontSize: 12, color: '#5B6B82', lineHeight: 1.65 }}>
              Up to {policy.maxChanges} changes per booking ({policy.remainingChanges} remaining). Same origin, destination and currency required. Change fee by cabin: First $0 · Business $20 · Premium Economy $35 · Economy $50. New total = new fare × seats + fee.
            </Typography>
            <Typography component="span" sx={{ display: 'inline-block', mt: 1, fontSize: 11.5, fontWeight: 800, color: '#2363EA', cursor: 'pointer', textDecoration: 'underline' }} onClick={() => navigate('/policies')}>
              Read full Flight Change Policy →
            </Typography>
          </Card>
        </Box>
      </Box>

      <ConfirmDialog
        open={confirmOpen}
        title="Confirm demo flight change?"
        content={selected ? `Change from ${booking.flight.flightNumber} to ${selected.flight.flightNumber}? New total ${formatCurrency(selected.newTotal, booking.currency)} includes a ${formatCurrency(selected.changeFee, booking.currency)} demo change fee. No real charge or reissued ticket occurs.` : ''}
        confirmLabel="Confirm change (Mock)"
        loading={busy}
        color="secondary"
        onConfirm={submitChange}
        onCancel={() => setConfirmOpen(false)}
      />
    </Box>
  );
}
