import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert, Box, Button, Card, Checkbox, Chip, CircularProgress, FormControlLabel, LinearProgress,
  MenuItem, TextField, Typography,
} from '@mui/material';
import api, { getApiError } from '../api/client.js';
import AirportAutocomplete from './SearchableSelect.jsx';
import TravelGuidePanel from './TravelGuidePanel.jsx';
import { formatCurrency, formatDate, formatDuration, formatTime } from '../utils/format.js';

const INTERESTS = ['Culture', 'Food', 'Nature', 'Shopping', 'Nightlife', 'Family'];
const INTEREST_ICONS = { Culture: '🏛️', Food: '🍜', Nature: '🌿', Shopping: '🛍️', Nightlife: '🌃', Family: '🎡' };
const DEFAULT_FORM = { origin: 'DAC', destination: 'PEK', date: '2026-12-28', days: '5', budget: '1500', travelers: '1', interests: ['Culture', 'Food'] };
const KIND_STYLE = {
  flight: { icon: '✈️', color: '#2363EA', bg: '#E7EFFF' },
  hotel: { icon: '🏨', color: '#8C5BF4', bg: '#F1E9FF' },
  area: { icon: '📍', color: '#0FBA82', bg: '#E4F9F3' },
  food: { icon: '🍜', color: '#F97216', bg: '#FFF0E2' },
};

function BudgetRow({ icon, label, amount }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, py: 0.55, borderBottom: '1px dashed #E1EAFB' }}>
      <Typography sx={{ fontSize: 12.5, color: '#586B86' }}>{icon} {label}</Typography>
      <Typography sx={{ fontSize: 13, fontWeight: 800, color: '#10254F', whiteSpace: 'nowrap' }}>{formatCurrency(amount, 'USD')}</Typography>
    </Box>
  );
}

export default function AIAssistantPanel({ defaultOrigin = 'DAC' }) {
  const navigate = useNavigate();
  const [airports, setAirports] = useState([]);
  const [form, setForm] = useState({ ...DEFAULT_FORM, origin: defaultOrigin });
  const [autoDestination, setAutoDestination] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [plan, setPlan] = useState(null);
  const [flightBusy, setFlightBusy] = useState(null);
  const [savingTrip, setSavingTrip] = useState(false);
  const [tripMessage, setTripMessage] = useState('');

  useEffect(() => {
    api.get('/airports').then(({ data }) => setAirports(data.data || [])).catch(() => setAirports([]));
  }, []);

  const selectedOrigin = useMemo(() => airports.find((a) => a.iataCode === form.origin), [airports, form.origin]);
  const destinationLabel = plan ? plan.destination.city : (autoDestination ? 'Anywhere' : form.destination);

  const toggleInterest = (interest) => {
    setForm((f) => ({
      ...f,
      interests: f.interests.includes(interest) ? f.interests.filter((i) => i !== interest) : [...f.interests, interest],
    }));
  };

  const runPlan = async (extra = {}, replace = true) => {
    const setBusy = extra.flightId ? setFlightBusy : setLoading;
    const idKey = extra.flightId ? extra.flightId : 'main';
    setBusy(idKey);
    if (!extra.flightId) { setError(''); setTripMessage(''); }
    try {
      const payload = {
        origin: form.origin,
        date: form.date,
        days: Number(form.days),
        budget: Number(form.budget),
        travelers: Number(form.travelers),
        interests: form.interests,
        ...(autoDestination ? {} : { destination: form.destination }),
        ...extra,
      };
      const { data } = await api.post('/assistant/plan', payload);
      setPlan(data.plan);
      setError('');
      if (extra.flightId) setTripMessage('');
      return data.plan;
    } catch (err) {
      const msg = getApiError(err, 'Could not build your travel plan');
      if (extra.flightId) setError(msg);
      else setError(msg);
      return null;
    } finally {
      setBusy(null);
    }
  };

  const submit = (e) => {
    e.preventDefault();
    runPlan();
  };

  const useFlight = (flightId) => {
    if (!plan) return;
    runPlan({ flightId, ...(plan.destinationSuggested ? { destination: plan.destination.iataCode } : {}) });
  };

  const addPlanToTrips = async () => {
    if (!plan) return;
    setSavingTrip(true); setError(''); setTripMessage('');
    try {
      const title = `${plan.days}-day ${plan.guide.city} trip`.slice(0, 120);
      const destText = `${plan.guide.city}, ${plan.guide.country}`.slice(0, 150);
      const { data: tripRes } = await api.post('/trips', {
        title, destination: destText, startDate: plan.startDate, endDate: plan.endDate,
        plannedBudget: plan.budget, currency: 'USD',
      });
      const tripId = tripRes.trip.id;
      for (const item of plan.itinerary) {
        await api.post(`/trips/${tripId}/activities`, {
          title: String(item.title).slice(0, 120),
          activityDate: item.activityDate,
          startTime: item.startTime || null,
          location: item.location ? String(item.location).slice(0, 150) : null,
          notes: item.notes ? String(item.notes).slice(0, 1000) : null,
        });
      }
      setTripMessage(`Trip “${title}” saved with ${plan.itinerary.length} itinerary items. Opening My Trips…`);
      window.setTimeout(() => navigate('/trips'), 900);
    } catch (err) {
      setError(getApiError(err, 'Could not save the plan to My Trips'));
    } finally {
      setSavingTrip(false);
    }
  };

  const interestChips = (
    <Box sx={{ display: 'flex', gap: 0.7, flexWrap: 'wrap' }}>
      {INTERESTS.map((interest) => {
        const active = form.interests.includes(interest);
        return (
          <Chip
            key={interest}
            label={`${INTEREST_ICONS[interest]} ${interest}`}
            onClick={() => toggleInterest(interest)}
            size="small"
            sx={{
              cursor: 'pointer', fontWeight: 800,
              bgcolor: active ? '#2363EA' : '#EEF4FF', color: active ? '#fff' : '#3B5478',
              border: active ? '1px solid #2363EA' : '1px solid #D5E3FA',
              '&:hover': { bgcolor: active ? '#1D55D5' : '#E3EEFF' },
            }}
          />
        );
      })}
    </Box>
  );

  return (
    <Box>
      {/* AI assistant form card */}
      <Card sx={{ mb: 2, overflow: 'hidden', border: 'none', borderRadius: 4, boxShadow: '0 12px 30px rgba(35,99,234,0.16)' }}>
        <Box sx={{ p: '16px 20px', background: 'linear-gradient(115deg, #10254F 0%, #2363EA 44%, #8C5BF4 100%)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1.2, flexWrap: 'wrap' }}>
          <Box>
            <Typography sx={{ fontSize: 18, fontWeight: 900, color: '#FFFFFF', display: 'flex', alignItems: 'center', gap: 0.8 }}>🤖 AI Travel Assistant</Typography>
            <Typography sx={{ fontSize: 12.2, color: 'rgba(255,255,255,0.88)', mt: 0.2 }}>
              Give your budget, travel date and time — get an auto flight, stay, area & layover plan.
            </Typography>
          </Box>
          <Chip label="Budget-aware · Date-aware · Transit-aware" size="small" sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff', fontWeight: 800, border: '1px solid rgba(255,255,255,0.35)' }} />
        </Box>
        <Box component="form" onSubmit={submit} sx={{ p: 2 }}>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(168px, 1fr))', gap: 1.2, alignItems: 'start' }}>
            <AirportAutocomplete label="From" airports={airports} value={form.origin} onChange={(v) => setForm({ ...form, origin: v })} required />
            {autoDestination ? (
              <TextField
                label="Destination"
                value="✨ AI will choose the best fit"
                InputLabelProps={{ shrink: true }}
                InputProps={{ readOnly: true }}
                onClick={() => setAutoDestination(false)}
                sx={{ cursor: 'pointer', '& .MuiOutlinedInput-root': { background: 'linear-gradient(135deg,#F2F7FF,#EEFBF8)' } }}
              />
            ) : (
              <AirportAutocomplete label="Destination" airports={airports} value={form.destination} onChange={(v) => setForm({ ...form, destination: v })} required />
            )}
            <TextField label="Start date" type="date" required InputLabelProps={{ shrink: true }} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            <TextField label="Time (days)" type="number" select value={form.days} onChange={(e) => setForm({ ...form, days: e.target.value })}>
              {Array.from({ length: 14 }, (_, i) => i + 1).map((n) => <MenuItem key={n} value={String(n)}>{n} day{n > 1 ? 's' : ''}</MenuItem>)}
            </TextField>
            <TextField label="Budget (USD)" type="number" required value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} inputProps={{ min: 50, step: 50 }} />
            <TextField label="Travelers" select value={form.travelers} onChange={(e) => setForm({ ...form, travelers: e.target.value })}>
              {[1, 2, 3, 4].map((n) => <MenuItem key={n} value={String(n)}>{n} traveler{n > 1 ? 's' : ''}</MenuItem>)}
            </TextField>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1.2, flexWrap: 'wrap', mt: 1.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6, flexWrap: 'wrap' }}>
              <Typography sx={{ fontSize: 11.5, fontWeight: 800, color: '#586B86' }}>Interests:</Typography>
              {interestChips}
            </Box>
            <FormControlLabel
              sx={{ m: 0 }}
              control={<Checkbox size="small" checked={autoDestination} onChange={(e) => setAutoDestination(e.target.checked)} />}
              label={<Typography sx={{ fontSize: 12, color: '#586B86' }}>Let AI pick destination</Typography>}
            />
          </Box>
          <Box sx={{ display: 'flex', gap: 1.2, alignItems: 'center', flexWrap: 'wrap', mt: 1.5 }}>
            <Button type="submit" variant="contained" color="secondary" disabled={loading} sx={{ height: 42, px: 2.6, fontWeight: 900 }} startIcon={loading ? <CircularProgress size={16} color="inherit" /> : null}>
              {loading ? 'Planning your trip…' : '✨ Plan my trip with AI'}
            </Button>
            {plan && (
              <Button variant="outlined" onClick={() => { setPlan(null); setError(''); setTripMessage(''); }} disabled={loading}>Clear plan</Button>
            )}
            <Typography sx={{ fontSize: 11, color: '#8494AA' }}>
              Suggests flights from FlyMate, stays & areas in {destinationLabel || 'your destination'}, and handles layovers automatically.
            </Typography>
          </Box>
          {error && <Alert severity="error" sx={{ mt: 1.4, borderRadius: 2.5 }} onClose={() => setError('')}>{error}</Alert>}
          {tripMessage && <Alert severity="success" sx={{ mt: 1.4, borderRadius: 2.5 }}>{tripMessage}</Alert>}
        </Box>
      </Card>

      {loading && !plan && (
        <Card sx={{ p: 2.4, mb: 2, borderTop: '4px solid #8C5BF4', display: 'flex', alignItems: 'center', gap: 1.4 }}>
          <CircularProgress size={22} />
          <Typography sx={{ fontSize: 13.5, color: '#586B86' }}>AI is comparing flights, hotels, areas and your budget…</Typography>
        </Card>
      )}

      {plan && (
        <Box>
          {/* Plan summary hero */}
          <Card className="travel-hero-card" sx={{ mb: 1.8, overflow: 'hidden', border: 'none', borderRadius: 4, background: 'linear-gradient(115deg, #10254F 0%, #2363EA 46%, #14B7A5 80%, #8C5BF4 100%)', boxShadow: '0 14px 34px rgba(35,99,234,0.26)' }}>
            <Box sx={{ position: 'relative', p: '20px 24px' }}>
              <Box sx={{ position: 'absolute', right: -40, top: -60, width: 200, height: 200, borderRadius: '50%', background: 'rgba(255,255,255,0.10)' }} />
              <Box sx={{ position: 'relative', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 2, flexWrap: 'wrap' }}>
                <Box>
                  <Chip label={plan.destinationSuggested ? '🤖 AI-PICKED DESTINATION' : '✨ YOUR PLAN'} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.20)', color: '#fff', fontWeight: 800, border: '1px solid rgba(255,255,255,0.35)', letterSpacing: '.05em' }} />
                  <Typography sx={{ fontSize: 28, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.15, mt: 1 }}>{plan.guide.city}, {plan.guide.country}</Typography>
                  <Typography sx={{ fontSize: 13.5, color: 'rgba(255,255,255,0.92)', mt: 0.5, maxWidth: 620 }}>{plan.guide.tagline}</Typography>
                  <Box sx={{ display: 'flex', gap: 0.8, flexWrap: 'wrap', mt: 1.2 }}>
                    <Chip label={`📅 ${formatDate(plan.startDate)} → ${formatDate(plan.endDate)}`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.20)', color: '#fff', fontWeight: 700 }} />
                    <Chip label={`⏱️ ${plan.days} day${plan.days > 1 ? 's' : ''} · ${plan.nights} night${plan.nights === 1 ? '' : 's'}`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.20)', color: '#fff', fontWeight: 700 }} />
                    <Chip label={`👥 ${plan.travelers} traveler${plan.travelers > 1 ? 's' : ''}`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.20)', color: '#fff', fontWeight: 700 }} />
                    <Chip label={`🎨 ${plan.style}`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.20)', color: '#fff', fontWeight: 700 }} />
                  </Box>
                </Box>
                <Box sx={{ textAlign: 'right' }}>
                  <Typography sx={{ fontSize: 11, fontWeight: 800, color: 'rgba(255,255,255,0.80)', textTransform: 'uppercase', letterSpacing: '.06em' }}>Estimated total</Typography>
                  <Typography sx={{ fontSize: 30, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.15 }}>{formatCurrency(plan.costs.estimatedTotal, 'USD')}</Typography>
                  <Typography sx={{ fontSize: 12, fontWeight: 800, color: plan.costs.withinBudget ? '#B9FFE6' : '#FFD0A8' }}>
                    {plan.costs.withinBudget ? `${formatCurrency(plan.costs.remaining, 'USD')} left of ${formatCurrency(plan.budget, 'USD')}` : `${formatCurrency(Math.abs(plan.costs.remaining), 'USD')} over ${formatCurrency(plan.budget, 'USD')} budget`}
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end', mt: 1.2, flexWrap: 'wrap' }}>
                    <Button size="small" variant="contained" color="secondary" disabled={savingTrip} onClick={addPlanToTrips} sx={{ fontWeight: 800 }}>
                      {savingTrip ? 'Saving plan…' : '＋ Add plan to My Trips'}
                    </Button>
                  </Box>
                </Box>
              </Box>
            </Box>
          </Card>

          {plan.dateAdjusted && (
            <Alert severity="info" sx={{ mb: 1.6, borderRadius: 2.5 }}>
              No flights exactly on {formatDate(plan.dateAdjusted.requestedDate)} — AI selected the nearest available departure on {formatDate(plan.dateAdjusted.usedDate)} and built the plan around it.
            </Alert>
          )}

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1.25fr) minmax(300px, 0.75fr)' }, gap: 1.8, alignItems: 'start', mb: 1.8 }}>
            {/* Flight + options */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              <Card sx={{ borderTop: '5px solid #2363EA' }}>
                <Box sx={{ p: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                    <Typography sx={{ fontSize: 14.5, fontWeight: 900, color: '#10254F' }}>✈️ Recommended flight</Typography>
                    <Box sx={{ display: 'flex', gap: 0.7, flexWrap: 'wrap' }}>
                      <Chip label={plan.flight.cabinClass} size="small" sx={{ bgcolor: '#E8F1FF', color: '#2363EA', fontWeight: 800 }} />
                      {plan.flight.transit ? (
                        <Chip label={`1 stop · via ${plan.flight.transit.airport.iataCode} (${plan.flight.transit.airport.city}) · ${Math.floor(plan.flight.transit.layoverMinutes / 60)}h ${plan.flight.transit.layoverMinutes % 60}m layover`} size="small" sx={{ bgcolor: '#FFF0DC', color: '#A15C07', fontWeight: 800 }} />
                      ) : (
                        <Chip label="Direct flight" size="small" sx={{ bgcolor: '#DCF7EA', color: '#0F7A4F', fontWeight: 800 }} />
                      )}
                    </Box>
                  </Box>
                  <Typography sx={{ fontSize: 17, fontWeight: 900, color: '#10254F', mt: 1 }}>{plan.flight.airline.name} · {plan.flight.flightNumber}</Typography>
                  <Typography sx={{ fontSize: 12.5, color: '#586B86', mt: 0.2 }}>
                    {plan.flight.origin.city} ({plan.flight.origin.iataCode}) → {plan.flight.destination.city} ({plan.flight.destination.iataCode})
                  </Typography>
                  <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 1, mt: 1.4 }}>
                    <Box sx={{ p: 1.1, borderRadius: 2.5, bgcolor: '#F4F8FF' }}>
                      <Typography sx={{ fontSize: 10.5, fontWeight: 800, color: '#6B7C93', textTransform: 'uppercase' }}>Departure</Typography>
                      <Typography sx={{ fontSize: 13.5, fontWeight: 900, color: '#10254F' }}>{formatDate(plan.flight.departureAt)} · {formatTime(plan.flight.departureAt)}</Typography>
                    </Box>
                    <Box sx={{ p: 1.1, borderRadius: 2.5, bgcolor: '#F4F8FF' }}>
                      <Typography sx={{ fontSize: 10.5, fontWeight: 800, color: '#6B7C93', textTransform: 'uppercase' }}>Arrival</Typography>
                      <Typography sx={{ fontSize: 13.5, fontWeight: 900, color: '#10254F' }}>{formatDate(plan.flight.arrivalAt)} · {formatTime(plan.flight.arrivalAt)}</Typography>
                    </Box>
                    <Box sx={{ p: 1.1, borderRadius: 2.5, bgcolor: '#F0FCF5' }}>
                      <Typography sx={{ fontSize: 10.5, fontWeight: 800, color: '#6B7C93', textTransform: 'uppercase' }}>Duration / Fare</Typography>
                      <Typography sx={{ fontSize: 13.5, fontWeight: 900, color: '#0F7A60' }}>{formatDuration(plan.flight.durationMinutes)} · {formatCurrency(plan.flight.baseFare, plan.flight.currency)}</Typography>
                    </Box>
                  </Box>
                  {plan.flight.transit && (
                    <Alert severity="warning" sx={{ mt: 1.3, borderRadius: 2.5, py: 0.4 }}>
                      Layover at <b>{plan.flight.transit.airport.city} ({plan.flight.transit.airport.iataCode})</b> — hotel rest options and nearby areas for this transit point are suggested below.
                    </Alert>
                  )}
                  <Box sx={{ display: 'flex', gap: 1, mt: 1.5, flexWrap: 'wrap' }}>
                    <Button size="small" variant="contained" color="secondary" onClick={() => navigate(`/bookings/new?flightId=${plan.flight.id}`)}>Book this flight →</Button>
                    <Button size="small" variant="outlined" onClick={() => navigate('/flights')}>Compare more flights</Button>
                  </Box>
                </Box>
              </Card>

              {plan.flightOptions.length > 1 && (
                <Card sx={{ p: 1.7 }}>
                  <Typography sx={{ fontSize: 13, fontWeight: 900, color: '#10254F', mb: 0.8 }}>↔ Other flights for these dates — pick one to re-plan</Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.9 }}>
                    {plan.flightOptions.map((f) => {
                      const active = f.id === plan.flight.id;
                      return (
                        <Box key={f.id} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, flexWrap: 'wrap', p: '9px 12px', borderRadius: 2.5, border: active ? '1.5px solid #F97216' : '1px solid #D9E4F5', background: active ? 'linear-gradient(135deg,#FFF7EE,#F4FAFF)' : '#fff' }}>
                          <Box sx={{ minWidth: 0 }}>
                            <Typography sx={{ fontSize: 12.5, fontWeight: 800, color: '#10254F' }}>
                              {f.airlineName} {f.flightNumber} · {formatTime(f.departureAt)} → {formatTime(f.arrivalAt)} · {formatDuration(f.durationMinutes)}
                            </Typography>
                            <Typography sx={{ fontSize: 11, color: '#586B86' }}>
                              {formatCurrency(f.baseFare, f.currency)} per person · {f.transit ? `1 stop via ${f.transit.airport.iataCode} (${f.transit.layoverMinutes}m)` : 'Direct'}
                            </Typography>
                          </Box>
                          {active ? (
                            <Chip label="Selected ✓" size="small" sx={{ bgcolor: '#F97216', color: '#fff', fontWeight: 800 }} />
                          ) : (
                            <Button size="small" variant="outlined" disabled={flightBusy === f.id} onClick={() => useFlight(f.id)} sx={{ minHeight: 28, py: 0.2, fontSize: 11.5 }}>
                              {flightBusy === f.id ? 'Re-planning…' : 'Use this flight'}
                            </Button>
                          )}
                        </Box>
                      );
                    })}
                  </Box>
                </Card>
              )}
            </Box>

            {/* Budget + hotel */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              <Card sx={{ p: 1.9, borderTop: '5px solid #0FBA82' }}>
                <Typography sx={{ fontSize: 14.5, fontWeight: 900, color: '#10254F' }}>💵 Budget breakdown</Typography>
                <Box sx={{ mt: 1 }}>
                  {plan.costs.lines.map((line) => <BudgetRow key={line.key} icon={line.icon} label={line.label} amount={line.amount} />)}
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 1.1 }}>
                  <Typography sx={{ fontSize: 13.5, fontWeight: 900, color: '#10254F' }}>Estimated total</Typography>
                  <Typography sx={{ fontSize: 19, fontWeight: 900, color: plan.costs.withinBudget ? '#0F7A4F' : '#E8590C' }}>{formatCurrency(plan.costs.estimatedTotal, 'USD')}</Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={Math.min(100, Math.round((plan.costs.estimatedTotal / plan.budget) * 100))}
                  sx={{ mt: 1, height: 9, borderRadius: 99, bgcolor: '#E6EEF9', '& .MuiLinearProgress-bar': { borderRadius: 99, background: plan.costs.withinBudget ? 'linear-gradient(90deg,#2363EA,#0FBA82)' : 'linear-gradient(90deg,#F97216,#EF4444)' } }}
                />
                <Typography sx={{ fontSize: 11.5, color: '#586B86', mt: 0.7 }}>
                  Budget {formatCurrency(plan.budget, 'USD')} · {Math.round((plan.costs.estimatedTotal / plan.budget) * 100)}% used · {plan.costs.withinBudget ? `${formatCurrency(plan.costs.remaining, 'USD')} remaining` : `${formatCurrency(Math.abs(plan.costs.remaining), 'USD')} over`}
                </Typography>
              </Card>

              <Card sx={{ p: 1.9, borderTop: '5px solid #8C5BF4' }}>
                <Typography sx={{ fontSize: 14.5, fontWeight: 900, color: '#10254F' }}>🎯 AI-picked stay</Typography>
                <Typography sx={{ fontSize: 15, fontWeight: 900, color: '#8C5BF4', mt: 0.8 }}>{plan.hotel.icon} {plan.hotel.name}</Typography>
                <Box sx={{ display: 'flex', gap: 0.6, flexWrap: 'wrap', mt: 0.6 }}>
                  <Chip label={plan.hotel.tier} size="small" sx={{ bgcolor: '#F1E9FF', color: '#8C5BF4', fontWeight: 800 }} />
                  <Chip label={`★ ${plan.hotel.rating}`} size="small" sx={{ bgcolor: '#FFF3D6', color: '#96620B', fontWeight: 800 }} />
                  <Chip label={plan.nights > 0 ? `${formatCurrency(plan.hotel.nightlyUSD, 'USD')} / night` : 'Day trip — no overnight'} size="small" sx={{ bgcolor: '#E8F1FF', color: '#2363EA', fontWeight: 800 }} />
                </Box>
                <Typography sx={{ fontSize: 12, color: '#586B86', mt: 0.9 }}>📍 {plan.hotel.area} · {plan.hotel.distance}</Typography>
                <Typography sx={{ fontSize: 12, color: '#586B86', mt: 0.3 }}>{plan.hotel.perks.join(' · ')}</Typography>
                <Typography sx={{ fontSize: 11.5, color: '#6B7C93', mt: 0.4 }}>Best for: {plan.hotel.bestFor}</Typography>
              </Card>
            </Box>
          </Box>

          {plan.transit && (
            <Alert severity="warning" sx={{ mb: 1.8, borderRadius: 2.5 }}>
              <b>Transit layover in {plan.transit.city} ({plan.transit.airportCode}) · {plan.transit.layoverLabel}:</b> {plan.transit.tips[1]}
            </Alert>
          )}

          {/* Itinerary timeline */}
          <Card sx={{ p: 2, mb: 1.8, borderTop: '5px solid #2363EA' }}>
            <Typography sx={{ fontSize: 15, fontWeight: 900, color: '#10254F' }}>🗓️ Auto-generated {plan.days}-day travel plan</Typography>
            <Typography sx={{ fontSize: 12, color: '#586B86', mt: 0.3, mb: 1.3 }}>
              Flights, hotel check-in, interesting areas and food stops — all timed within {formatDate(plan.startDate)} → {formatDate(plan.endDate)}. Use “Add plan to My Trips” to save it as a real itinerary.
            </Typography>
            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 1.3 }}>
              {Array.from({ length: plan.days }, (_, i) => i + 1).map((day) => {
                const items = plan.itinerary.filter((it) => it.day === day);
                const first = items[0];
                return (
                  <Card key={day} sx={{ borderLeft: '4px solid #2363EA', background: 'linear-gradient(135deg,#F4F8FF 0%,#FFFFFF 70%)' }}>
                    <Box sx={{ p: 1.5 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.8 }}>
                        <Typography sx={{ fontSize: 13, fontWeight: 900, color: '#2363EA' }}>Day {day}</Typography>
                        <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#586B86' }}>{first ? formatDate(first.activityDate) : ''}</Typography>
                      </Box>
                      {items.map((it, idx) => {
                        const st = KIND_STYLE[it.kind] || KIND_STYLE.area;
                        return (
                          <Box key={idx} sx={{ display: 'flex', gap: 0.8, mb: 0.8 }}>
                            <Box sx={{ width: 26, height: 26, borderRadius: 2, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, bgcolor: st.bg }}>{st.icon}</Box>
                            <Box sx={{ minWidth: 0 }}>
                              <Typography sx={{ fontSize: 12.3, fontWeight: 800, color: '#10254F', lineHeight: 1.3 }}>{it.title}</Typography>
                              <Typography sx={{ fontSize: 10.8, color: '#586B86', mt: 0.15 }}>
                                {it.startTime ? `${it.startTime} · ` : ''}{it.location}
                              </Typography>
                              {it.notes && <Typography sx={{ fontSize: 10.5, color: '#6B7C93', mt: 0.15, lineHeight: 1.4 }}>{it.notes}</Typography>}
                            </Box>
                          </Box>
                        );
                      })}
                    </Box>
                  </Card>
                );
              })}
            </Box>
          </Card>

          <Card sx={{ p: 1.8, mb: 1.8, borderTop: '5px solid #F97216' }}>
            <Typography sx={{ fontSize: 14, fontWeight: 900, color: '#10254F', mb: 0.8 }}>💡 AI tips for this plan</Typography>
            {plan.tips.map((tip, idx) => (
              <Typography key={idx} sx={{ fontSize: 12.3, color: '#586B86', lineHeight: 1.65 }}>• {tip}</Typography>
            ))}
          </Card>

          {/* Detailed destination + transit guide with hotels & areas */}
          <TravelGuidePanel
            destination={plan.destination.iataCode}
            transit={plan.flight.transit?.airport?.iataCode}
            layover={plan.flight.transit?.layoverMinutes}
            title="Stay & Explore suggestions"
            accent="#8C5BF4"
          />
        </Box>
      )}
    </Box>
  );
}
