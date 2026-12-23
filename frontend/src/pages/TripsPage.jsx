import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert, Box, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent,
  DialogTitle, LinearProgress, MenuItem, TextField, Typography,
} from '@mui/material';
import api, { getApiError } from '../api/client.js';
import { PageHeader, LoadingBox, EmptyState, ConfirmDialog } from '../components/UI.jsx';
import { formatCurrency, formatDate } from '../utils/format.js';
import TravelGuidePanel from '../components/TravelGuidePanel.jsx';

const CURRENCIES = ['USD', 'EUR', 'GBP', 'CNY', 'BDT', 'SGD', 'AED'];
const EMPTY_TRIP = { title: '', destination: '', startDate: '', endDate: '', plannedBudget: '500', currency: 'USD' };
const EMPTY_ACTIVITY = { title: '', activityDate: '', startTime: '', location: '', notes: '' };

const TRIP_THEMES = [
  { emoji: '🏯', from: '#2363EA', to: '#14B7A5', tint: '#E7EFFF', place: 'Beijing, China' },
  { emoji: '🌸', from: '#8C5BF4', to: '#F472B6', tint: '#F1E9FF', place: 'Seoul, South Korea' },
  { emoji: '🗼', from: '#F97216', to: '#EF4444', tint: '#FFF0E5', place: 'Tokyo, Japan' },
  { emoji: '🌆', from: '#14B7A5', to: '#0FBA82', tint: '#E4F9F3', place: 'City break' },
  { emoji: '🏖️', from: '#EF4444', to: '#8C5BF4', tint: '#FFE9EE', place: 'Beach escape' },
];
const tripTheme = (trip, idx = 0) => {
  const text = `${trip?.title || ''} ${trip?.destination || ''}`.toLowerCase();
  if (/beijing|北京/.test(text)) return TRIP_THEMES[0];
  if (/seoul|korea/.test(text)) return TRIP_THEMES[1];
  if (/tokyo|japan/.test(text)) return TRIP_THEMES[2];
  return TRIP_THEMES[idx % TRIP_THEMES.length];
};
const activityIcon = (title = '') => {
  const t = title.toLowerCase();
  if (/flight|airport|arrive|depart|terminal/.test(t)) return '✈️';
  if (/forbidden|city|temple|museum|tour|square|palace/.test(t)) return '🏯';
  if (/wall|mountain|park|hike|garden/.test(t)) return '🏞️';
  if (/lunch|dinner|food|breakfast|restaurant|cafe|duck|coffee/.test(t)) return '🍜';
  if (/hotel|check|stay/.test(t)) return '🏨';
  if (/shop|market|mall/.test(t)) return '🛍️';
  return '📍';
};
const ACTIVITY_COLORS = ['#2363EA', '#14B7A5', '#8C5BF4', '#F97216', '#0FBA82', '#EF4444'];
const dateBadge = (dateStr) => {
  const d = new Date(`${String(dateStr).slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return { day: '--', month: '---' };
  return {
    day: d.toLocaleDateString('en-GB', { day: '2-digit', timeZone: 'UTC' }),
    month: d.toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' }).toUpperCase(),
  };
};

export default function TripsPage() {
  const navigate = useNavigate();
  const [trips, setTrips] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [tripDialog, setTripDialog] = useState({ open: false, mode: 'create', form: EMPTY_TRIP, error: '', busy: false });
  const [activityDialog, setActivityDialog] = useState({ open: false, mode: 'create', target: null, form: EMPTY_ACTIVITY, error: '', busy: false });
  const [deleteTripOpen, setDeleteTripOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteActivity, setDeleteActivity] = useState(null);

  const loadTrips = async (preferId = null) => {
    setLoading(true);
    try {
      const { data } = await api.get('/trips');
      setTrips(data.data);
      setSelectedId((prev) => {
        const candidate = preferId ?? prev;
        if (candidate && data.data.some((t) => t.id === candidate)) return candidate;
        return data.data[0]?.id ?? null;
      });
      if (data.data.length === 0) { setDetail(null); setActivities([]); }
    } catch (err) {
      setError(getApiError(err, 'Could not load trips'));
    } finally { setLoading(false); }
  };

  const loadDetail = async (tripId) => {
    if (!tripId) return;
    setDetailLoading(true); setError('');
    try {
      const [tripRes, actRes] = await Promise.all([api.get(`/trips/${tripId}`), api.get(`/trips/${tripId}/activities`)]);
      setDetail(tripRes.data.trip);
      setActivities(actRes.data.data);
    } catch (err) {
      setError(getApiError(err, 'Could not load trip details'));
    } finally { setDetailLoading(false); }
  };

  useEffect(() => { loadTrips(); }, []);
  useEffect(() => { if (selectedId) loadDetail(selectedId); }, [selectedId]);

  const openCreateTrip = () => setTripDialog({ open: true, mode: 'create', form: { ...EMPTY_TRIP }, error: '', busy: false });
  const openEditTrip = () => {
    if (!detail) return;
    setTripDialog({
      open: true, mode: 'edit', error: '', busy: false,
      form: {
        title: detail.title, destination: detail.destination, startDate: detail.startDate, endDate: detail.endDate,
        plannedBudget: String(detail.plannedBudget), currency: detail.currency,
      },
    });
  };

  const submitTrip = async (e) => {
    e.preventDefault();
    setTripDialog((d) => ({ ...d, busy: true, error: '' }));
    try {
      const payload = { ...tripDialog.form, plannedBudget: Number(tripDialog.form.plannedBudget || 0) };
      let res;
      if (tripDialog.mode === 'create') res = await api.post('/trips', payload);
      else res = await api.put(`/trips/${detail.id}`, payload);
      const savedId = res.data.trip.id;
      setTripDialog((d) => ({ ...d, open: false, busy: false }));
      setMessage(tripDialog.mode === 'create' ? 'Trip created.' : 'Trip updated.');
      await loadTrips(savedId);
      setSelectedId(savedId);
      await loadDetail(savedId);
    } catch (err) {
      setTripDialog((d) => ({ ...d, busy: false, error: getApiError(err, 'Could not save trip') }));
    }
  };

  const confirmDeleteTrip = async () => {
    if (!detail) return;
    setDeleting(true); setError('');
    try {
      await api.delete(`/trips/${detail.id}`);
      setDeleteTripOpen(false);
      setDetail(null); setActivities([]);
      setMessage('Trip and its dependent activities/expenses were deleted.');
      await loadTrips(null);
    } catch (err) {
      setError(getApiError(err, 'Could not delete trip'));
      setDeleteTripOpen(false);
    } finally { setDeleting(false); }
  };

  const openCreateActivity = () => setActivityDialog({
    open: true, mode: 'create', target: null, error: '', busy: false,
    form: { ...EMPTY_ACTIVITY, activityDate: detail?.startDate || '' },
  });
  const openEditActivity = (activity) => setActivityDialog({
    open: true, mode: 'edit', target: activity, error: '', busy: false,
    form: {
      title: activity.title, activityDate: activity.activityDate, startTime: activity.startTime || '',
      location: activity.location || '', notes: activity.notes || '',
    },
  });

  const submitActivity = async (e) => {
    e.preventDefault();
    setActivityDialog((d) => ({ ...d, busy: true, error: '' }));
    try {
      const payload = { ...activityDialog.form, startTime: activityDialog.form.startTime || null, location: activityDialog.form.location || null, notes: activityDialog.form.notes || null };
      if (activityDialog.mode === 'create') await api.post(`/trips/${detail.id}/activities`, payload);
      else await api.put(`/activities/${activityDialog.target.id}`, payload);
      setActivityDialog((d) => ({ ...d, open: false, busy: false }));
      setMessage(activityDialog.mode === 'create' ? 'Activity added.' : 'Activity updated.');
      await loadDetail(detail.id);
    } catch (err) {
      setActivityDialog((d) => ({ ...d, busy: false, error: getApiError(err, 'Could not save activity') }));
    }
  };

  const confirmDeleteActivity = async () => {
    if (!deleteActivity || !detail) return;
    try {
      await api.delete(`/activities/${deleteActivity.id}`);
      setDeleteActivity(null);
      setMessage('Activity deleted.');
      await loadDetail(detail.id);
    } catch (err) {
      setError(getApiError(err, 'Could not delete activity'));
      setDeleteActivity(null);
    }
  };

  const addGuideItem = async (item) => {
    if (!detail) return;
    const isHotel = item.kind === 'hotel' || item.kind === 'transit-hotel';
    const title = isHotel ? `Stay at ${item.name}` : item.name;
    const notesParts = isHotel
      ? [item.tier, item.distance, item.dayUseUSD != null ? `day-use from $${item.dayUseUSD}` : `~$${item.nightlyUSD}/night`, item.perks?.join(', '), 'Suggested via Stay & Explore']
      : [item.type, item.area, item.bestTime ? `best ${item.bestTime}` : '', item.entryUSD ? `~$${item.entryUSD}` : 'Free entry', item.why, item.transitNote, 'Suggested via Stay & Explore'];
    try {
      await api.post(`/trips/${detail.id}/activities`, {
        title: String(title).slice(0, 120),
        activityDate: detail.startDate,
        startTime: isHotel ? '15:00' : '10:00',
        location: String(item.area || detail.destination).slice(0, 150),
        notes: notesParts.filter(Boolean).join(' · ').slice(0, 1000),
      });
      await loadDetail(detail.id);
      setMessage(`${isHotel ? 'Stay' : 'Area'} “${String(item.name).slice(0, 60)}” added to your itinerary.`);
    } catch (err) {
      throw new Error(getApiError(err, 'Could not add suggestion to itinerary'));
    }
  };

  const budget = detail?.budgetSummary;

  return (
    <Box>
      <PageHeader
        title="Trips & itinerary"
        subtitle="Plan trips and schedule activities inside each trip's date range"
        action={<Button variant="contained" onClick={openCreateTrip}>+ New trip</Button>}
      />
      {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 3 }}>{error}</Alert>}
      {message && <Alert severity="success" onClose={() => setMessage('')} sx={{ mb: 2, borderRadius: 3 }}>{message}</Alert>}

      {loading ? <LoadingBox label="Loading your trips…" /> : trips.length === 0 ? (
        <Card sx={{ background: 'linear-gradient(135deg,#E7EFFF,#E4FAF6,#F1E9FF)' }}>
          <EmptyState title="No trips yet" subtitle="Create your first trip to organise activities and track a budget." action={<Button variant="contained" onClick={openCreateTrip}>+ Create trip</Button>} />
        </Card>
      ) : (
        <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(270px, 325px) minmax(0, 1fr)', gap: 2.2, alignItems: 'start' }}>
          {/* ============ SECTION 1: TRIP LIST ============ */}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.4 }}>
            <Box sx={{ p: '10px 14px', borderRadius: 3, background: 'linear-gradient(90deg,#DCE9FF 0%,#D8F7F1 52%,#ECDFFF 100%)', border: '1px solid #CFE0FA', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 5px 14px rgba(35,99,234,0.10)' }}>
              <Typography sx={{ fontSize: 14, fontWeight: 900, color: '#10254F' }}>🧳 My Trips</Typography>
              <Chip label={`${trips.length} trip${trips.length > 1 ? 's' : ''}`} size="small" sx={{ bgcolor: '#fff', color: '#2363EA', fontWeight: 800, border: '1px solid #CFE0FA' }} />
            </Box>

            {trips.map((t, idx) => {
              const active = t.id === selectedId;
              const theme = tripTheme(t, idx);
              const spent = t.totalExpenses ?? 0;
              const pct = t.plannedBudget > 0 ? Math.min(100, Math.round((spent / t.plannedBudget) * 100)) : 0;
              return (
                <Card
                  key={t.id}
                  onClick={() => setSelectedId(t.id)}
                  sx={{
                    cursor: 'pointer', position: 'relative', overflow: 'hidden',
                    border: active ? `2px solid ${theme.from}` : '1px solid #D9E4F5',
                    background: active ? `linear-gradient(135deg, ${theme.tint} 0%, #FFFFFF 78%)` : '#FFFFFF',
                    boxShadow: active ? `0 10px 24px ${theme.from}33` : '0 4px 14px rgba(16,37,79,0.06)',
                    transition: 'transform .2s ease, box-shadow .2s ease, border-color .2s ease',
                    '&:hover': { transform: 'translateY(-3px)', borderColor: theme.from, boxShadow: `0 12px 26px ${theme.from}2E` },
                  }}
                >
                  <Box sx={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 5, background: `linear-gradient(180deg, ${theme.from}, ${theme.to})` }} />
                  <CardContent sx={{ p: 1.7, pl: 2.1, '&:last-child': { pb: 1.7 } }}>
                    <Box sx={{ display: 'flex', gap: 1.2, alignItems: 'flex-start' }}>
                      <Box sx={{ width: 42, height: 42, borderRadius: 2.5, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 21, background: `linear-gradient(135deg, ${theme.from}, ${theme.to})`, boxShadow: `0 5px 12px ${theme.from}44` }}>
                        {theme.emoji}
                      </Box>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 0.8 }}>
                          <Typography sx={{ fontWeight: 900, color: '#10254F', fontSize: 14.5, lineHeight: 1.25 }}>{t.title}</Typography>
                          {active && <Chip label="Selected ✓" size="small" sx={{ bgcolor: theme.from, color: '#fff', fontSize: 10, fontWeight: 800, height: 21 }} />}
                        </Box>
                        <Typography sx={{ fontSize: 11.5, color: '#586B86', mt: 0.3 }}>📍 {t.destination}</Typography>
                        <Typography sx={{ fontSize: 11.5, color: '#586B86', mt: 0.2 }}>📅 {formatDate(t.startDate)} → {formatDate(t.endDate)}</Typography>
                      </Box>
                    </Box>
                    <Box sx={{ mt: 1.3 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, mb: 0.4 }}>
                        <span style={{ color: '#586B86' }}>Spent <b style={{ color: '#10254F' }}>{formatCurrency(spent, t.currency)}</b></span>
                        <span style={{ color: '#586B86' }}>of <b style={{ color: '#10254F' }}>{formatCurrency(t.plannedBudget, t.currency)}</b></span>
                      </Box>
                      <LinearProgress variant="determinate" value={pct} sx={{ height: 7, borderRadius: 99, bgcolor: '#E6EEF9', '& .MuiLinearProgress-bar': { borderRadius: 99, background: `linear-gradient(90deg, ${theme.from}, ${theme.to})` } }} />
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.4, fontSize: 10.5 }}>
                        <Typography sx={{ fontSize: 10.5, color: '#8A9AB0' }}>{pct}% used</Typography>
                        <Typography sx={{ fontSize: 10.5, color: t.remaining >= 0 ? '#0A8F66' : '#E8590C', fontWeight: 800 }}>
                          {t.remaining >= 0 ? `${formatCurrency(t.remaining, t.currency)} left` : `${formatCurrency(Math.abs(t.remaining), t.currency)} over`}
                        </Typography>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              );
            })}
            <Button size="small" variant="outlined" onClick={openCreateTrip} sx={{ borderRadius: 2.5, borderStyle: 'dashed', fontWeight: 800 }}>
              + Add another trip
            </Button>
          </Box>

          {/* ============ SECTION 2 + 3: TRIP DETAIL, BUDGET & ITINERARY ============ */}
          {!detail ? <LoadingBox label="Loading trip details…" /> : (() => {
            const theme = tripTheme(detail, trips.findIndex((t) => t.id === detail.id));
            const planned = budget?.plannedBudget ?? detail.plannedBudget;
            const spent = budget?.totalExpenses ?? detail.totalExpenses;
            const remaining = budget?.remaining ?? detail.remaining;
            const pct = planned > 0 ? Math.min(100, Math.round((spent / planned) * 100)) : 0;
            return (
              <Card sx={{ overflow: 'hidden', border: 'none', boxShadow: '0 12px 32px rgba(16,37,79,0.12)' }}>
                {/* SECTION 2: colourful trip header */}
                <Box sx={{ position: 'relative', overflow: 'hidden', p: '22px 24px', color: '#FFFFFF', background: `linear-gradient(120deg, #10254F 0%, ${theme.from} 52%, ${theme.to} 100%)` }}>
                  <Box sx={{ position: 'absolute', right: -36, top: -46, width: 170, height: 170, borderRadius: '50%', background: 'rgba(255,255,255,0.12)' }} />
                  <Box sx={{ position: 'absolute', right: 110, bottom: -64, width: 130, height: 130, borderRadius: '50%', background: 'rgba(255,255,255,0.08)' }} />
                  <Box sx={{ position: 'relative', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 2, flexWrap: 'wrap' }}>
                    <Box sx={{ display: 'flex', gap: 1.8, alignItems: 'center' }}>
                      <Box sx={{ width: 58, height: 58, borderRadius: 3, bgcolor: 'rgba(255,255,255,0.20)', border: '1px solid rgba(255,255,255,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, backdropFilter: 'blur(4px)' }}>
                        {theme.emoji}
                      </Box>
                      <Box>
                        <Typography sx={{ fontSize: 22, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.2 }}>{detail.title}</Typography>
                        <Box sx={{ display: 'flex', gap: 0.8, flexWrap: 'wrap', mt: 0.8 }}>
                          <Chip label={`📍 ${detail.destination}`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.20)', color: '#fff', fontWeight: 700, backdropFilter: 'blur(4px)' }} />
                          <Chip label={`📅 ${formatDate(detail.startDate)} → ${formatDate(detail.endDate)}`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.20)', color: '#fff', fontWeight: 700 }} />
                          <Chip label={`💱 ${detail.currency}`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.20)', color: '#fff', fontWeight: 700 }} />
                        </Box>
                      </Box>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Button size="small" variant="contained" onClick={openEditTrip} sx={{ background: '#FFFFFF', color: '#10254F', boxShadow: '0 4px 10px rgba(16,37,79,0.20)', '&:hover': { background: '#F1F6FF', filter: 'none' } }}>Edit trip</Button>
                      <Button size="small" variant="contained" color="secondary" onClick={() => setDeleteTripOpen(true)}>Delete trip</Button>
                    </Box>
                  </Box>
                </Box>

                <Box sx={{ p: 2.2 }}>
                  {/* Budget cards */}
                  <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 1.3, mb: 2.2 }}>
                    <Box sx={{ p: 1.6, borderRadius: 3, background: 'linear-gradient(135deg,#DCE9FF 0%,#F4F8FF 100%)', border: '1px solid #C9DCFF', borderTop: '5px solid #2363EA', boxShadow: '0 6px 16px rgba(35,99,234,0.12)' }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography sx={{ fontSize: 10.5, fontWeight: 800, color: '#4A5F82', textTransform: 'uppercase', letterSpacing: '.05em' }}>Planned budget</Typography>
                        <Typography sx={{ fontSize: 18 }}>🎯</Typography>
                      </Box>
                      <Typography sx={{ fontSize: 21, fontWeight: 900, color: '#2363EA', mt: 0.4 }}>{formatCurrency(planned, detail.currency)}</Typography>
                      <Typography sx={{ fontSize: 11, color: '#586B86' }}>Total trip budget</Typography>
                    </Box>
                    <Box sx={{ p: 1.6, borderRadius: 3, background: 'linear-gradient(135deg,#FFE7D1 0%,#FFF9F2 100%)', border: '1px solid #FFD3AE', borderTop: '5px solid #F97216', boxShadow: '0 6px 16px rgba(249,114,22,0.13)' }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography sx={{ fontSize: 10.5, fontWeight: 800, color: '#7A4B12', textTransform: 'uppercase', letterSpacing: '.05em' }}>Spent</Typography>
                        <Typography sx={{ fontSize: 18 }}>💸</Typography>
                      </Box>
                      <Typography sx={{ fontSize: 21, fontWeight: 900, color: '#D9650A', mt: 0.4 }}>{formatCurrency(spent, detail.currency)}</Typography>
                      <LinearProgress variant="determinate" value={pct} sx={{ mt: 0.6, height: 6, borderRadius: 99, bgcolor: '#FFE0C4', '& .MuiLinearProgress-bar': { borderRadius: 99, background: 'linear-gradient(90deg,#F97216,#EF4444)' } }} />
                      <Typography sx={{ fontSize: 10.5, color: '#7A4B12', mt: 0.4, fontWeight: 700 }}>{pct}% of budget used</Typography>
                    </Box>
                    <Box sx={{ p: 1.6, borderRadius: 3, background: 'linear-gradient(135deg,#D5F8EA 0%,#F5FFFB 100%)', border: '1px solid #B5EBD7', borderTop: '5px solid #0FBA82', boxShadow: '0 6px 16px rgba(15,186,130,0.13)' }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography sx={{ fontSize: 10.5, fontWeight: 800, color: '#1C5B4C', textTransform: 'uppercase', letterSpacing: '.05em' }}>Remaining</Typography>
                        <Typography sx={{ fontSize: 18 }}>💰</Typography>
                      </Box>
                      <Typography sx={{ fontSize: 21, fontWeight: 900, color: remaining >= 0 ? '#0A8F66' : '#E8590C', mt: 0.4 }}>{formatCurrency(remaining, detail.currency)}</Typography>
                      <Typography sx={{ fontSize: 11, fontWeight: 700, color: remaining >= 0 ? '#0A8F66' : '#E8590C' }}>{remaining >= 0 ? '✓ On track' : '⚠ Over budget'}</Typography>
                    </Box>
                  </Box>

                  {/* Stay & Explore — auto hotel & area suggestions for this destination */}
                  <Box sx={{ mb: 2.2 }}>
                    <TravelGuidePanel
                      destination={detail.destination}
                      onAdd={addGuideItem}
                      addLabel="Add to itinerary"
                      title="Stay & Explore — auto suggestions"
                    />
                  </Box>

                  {/* SECTION 3: itinerary */}
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.2, justifyContent: 'space-between', alignItems: 'center', mb: 1.6 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography sx={{ fontSize: 16, fontWeight: 900, color: '#10254F' }}>🗓️ Itinerary activities</Typography>
                      <Chip label={`${activities.length} planned`} size="small" sx={{ bgcolor: '#E7EFFF', color: '#2363EA', fontWeight: 800 }} />
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Button size="small" variant="outlined" color="secondary" onClick={() => navigate(`/trips/${detail.id}/expenses`)}>Manage expenses & budget</Button>
                      <Button size="small" variant="contained" onClick={openCreateActivity}>+ Add activity</Button>
                    </Box>
                  </Box>

                  {activities.length === 0 ? (
                    <Box sx={{ py: 4, px: 2, textAlign: 'center', borderRadius: 3, background: 'linear-gradient(135deg,#E7EFFF,#E4FAF6,#FFF0E5)', border: '1px dashed #BFD6FA' }}>
                      <Typography sx={{ fontSize: 34, mb: 0.5 }}>🗺️</Typography>
                      <Typography sx={{ fontSize: 14, fontWeight: 800, color: '#10254F' }}>No activities planned yet</Typography>
                      <Typography sx={{ fontSize: 12.5, color: '#586B86', mt: 0.4 }}>
                        Add an activity dated between {formatDate(detail.startDate)} and {formatDate(detail.endDate)}.
                      </Typography>
                    </Box>
                  ) : (
                    <Box sx={{ position: 'relative', pl: 3.2 }}>
                      <Box sx={{ position: 'absolute', left: 13, top: 6, bottom: 6, width: 3, borderRadius: 99, background: 'linear-gradient(180deg,#2363EA 0%,#14B7A5 40%,#8C5BF4 70%,#F97216 100%)' }} />
                      {activities.map((a, idx) => {
                        const color = ACTIVITY_COLORS[idx % ACTIVITY_COLORS.length];
                        const badge = dateBadge(a.activityDate);
                        return (
                          <Box key={a.id} sx={{ position: 'relative', mb: 1.3 }}>
                            <Box sx={{ position: 'absolute', left: -31, top: 15, width: 14, height: 14, borderRadius: '50%', background: `linear-gradient(135deg, ${color}, #FFFFFF)`, border: '2px solid #fff', boxShadow: `0 0 0 3px ${color}33` }} />
                            <Box sx={{ display: 'flex', gap: 1.4, alignItems: 'center', p: '11px 13px', borderRadius: 3, background: `linear-gradient(90deg, ${color}1A 0%, #FFFFFF 55%)`, border: `1px solid ${color}3D`, borderLeft: `4px solid ${color}`, transition: 'transform .15s ease, box-shadow .15s ease', '&:hover': { transform: 'translateX(4px)', boxShadow: `0 6px 16px ${color}26` } }}>
                              <Box sx={{ width: 46, flexShrink: 0, textAlign: 'center', borderRadius: 2.2, py: 0.5, color: '#FFFFFF', background: `linear-gradient(135deg, ${color}, ${color}CC)`, boxShadow: `0 4px 10px ${color}44` }}>
                                <Typography sx={{ fontSize: 17, fontWeight: 900, lineHeight: 1.1 }}>{badge.day}</Typography>
                                <Typography sx={{ fontSize: 9.5, fontWeight: 800, letterSpacing: '.05em' }}>{badge.month}</Typography>
                              </Box>
                              <Box sx={{ width: 36, height: 36, borderRadius: '50%', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, bgcolor: `${color}1F` }}>
                                {activityIcon(a.title)}
                              </Box>
                              <Box sx={{ flex: 1, minWidth: 0 }}>
                                <Typography sx={{ fontSize: 14, fontWeight: 800, color: '#10254F', lineHeight: 1.3 }}>{a.title}</Typography>
                                <Box sx={{ display: 'flex', gap: 0.8, flexWrap: 'wrap', mt: 0.4 }}>
                                  {a.startTime && <Chip label={`🕒 ${a.startTime}`} size="small" sx={{ height: 20, fontSize: 10.5, bgcolor: '#EEF4FF', color: '#2363EA', fontWeight: 700 }} />}
                                  {a.location && <Chip label={`📍 ${a.location}`} size="small" sx={{ height: 20, fontSize: 10.5, bgcolor: '#E8F9F5', color: '#0E7F8C', fontWeight: 700 }} />}
                                  {a.notes && <Chip label={`📝 ${a.notes}`} size="small" sx={{ height: 20, fontSize: 10.5, bgcolor: '#F3ECFF', color: '#6D3FD6', fontWeight: 700, maxWidth: 320 }} />}
                                </Box>
                              </Box>
                              <Box sx={{ display: 'flex', gap: 0.3, flexShrink: 0 }}>
                                <Button size="small" variant="text" onClick={() => openEditActivity(a)} sx={{ minWidth: 0, px: 1 }}>Edit</Button>
                                <Button size="small" variant="text" color="error" onClick={() => setDeleteActivity(a)} sx={{ minWidth: 0, px: 1 }}>Delete</Button>
                              </Box>
                            </Box>
                          </Box>
                        );
                      })}
                    </Box>
                  )}
                  <Box sx={{ mt: 1.4, p: 1.2, borderRadius: 2.2, bgcolor: '#F4F8FF', border: '1px solid #E0EAF8', display: 'flex', gap: 1, alignItems: 'flex-start' }}>
                    <Typography sx={{ fontSize: 14 }}>ℹ️</Typography>
                    <Typography sx={{ fontSize: 11.5, color: '#586B86', lineHeight: 1.5 }}>
                      Activity dates must fall within {formatDate(detail.startDate)} – {formatDate(detail.endDate)}. Deleting this trip also removes its activities and expenses after confirmation.
                    </Typography>
                  </Box>
                </Box>
              </Card>
            );
          })()}
        </Box>
      )}

      {/* Trip dialog */}
      <Dialog open={tripDialog.open} onClose={() => !tripDialog.busy && setTripDialog((d) => ({ ...d, open: false }))} maxWidth="sm" fullWidth>
        <Box component="form" onSubmit={submitTrip}>
          <DialogTitle sx={{ fontWeight: 800, color: '#10254F' }}>{tripDialog.mode === 'create' ? 'Create a new trip' : 'Edit trip'}</DialogTitle>
          <DialogContent>
            {tripDialog.error && <Alert severity="error" sx={{ mb: 2 }}>{tripDialog.error}</Alert>}
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.6, pt: 0.5 }}>
              <TextField label="Trip title" required value={tripDialog.form.title} onChange={(e) => setTripDialog((d) => ({ ...d, form: { ...d.form, title: e.target.value } }))} sx={{ gridColumn: 'span 2' }} />
              <TextField label="Destination" required value={tripDialog.form.destination} onChange={(e) => setTripDialog((d) => ({ ...d, form: { ...d.form, destination: e.target.value } }))} sx={{ gridColumn: 'span 2' }} />
              <TextField label="Start date" type="date" required InputLabelProps={{ shrink: true }} value={tripDialog.form.startDate} onChange={(e) => setTripDialog((d) => ({ ...d, form: { ...d.form, startDate: e.target.value } }))} />
              <TextField label="End date" type="date" required InputLabelProps={{ shrink: true }} value={tripDialog.form.endDate} onChange={(e) => setTripDialog((d) => ({ ...d, form: { ...d.form, endDate: e.target.value } }))} />
              <TextField label="Planned budget" type="number" inputProps={{ min: 0, step: '0.01' }} required value={tripDialog.form.plannedBudget} onChange={(e) => setTripDialog((d) => ({ ...d, form: { ...d.form, plannedBudget: e.target.value } }))} />
              <TextField select label="Currency" value={tripDialog.form.currency} onChange={(e) => setTripDialog((d) => ({ ...d, form: { ...d.form, currency: e.target.value } }))}>
                {CURRENCIES.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
              </TextField>
            </Box>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button color="inherit" onClick={() => setTripDialog((d) => ({ ...d, open: false }))} disabled={tripDialog.busy}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={tripDialog.busy}>{tripDialog.busy ? 'Saving…' : tripDialog.mode === 'create' ? 'Create trip' : 'Save changes'}</Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Activity dialog */}
      <Dialog open={activityDialog.open} onClose={() => !activityDialog.busy && setActivityDialog((d) => ({ ...d, open: false }))} maxWidth="sm" fullWidth>
        <Box component="form" onSubmit={submitActivity}>
          <DialogTitle sx={{ fontWeight: 800, color: '#10254F' }}>{activityDialog.mode === 'create' ? 'Add activity' : 'Edit activity'}</DialogTitle>
          <DialogContent>
            {activityDialog.error && <Alert severity="error" sx={{ mb: 2 }}>{activityDialog.error}</Alert>}
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.6, pt: 0.5 }}>
              <TextField label="Activity title" required value={activityDialog.form.title} onChange={(e) => setActivityDialog((d) => ({ ...d, form: { ...d.form, title: e.target.value } }))} sx={{ gridColumn: 'span 2' }} />
              <TextField label="Activity date" type="date" required InputLabelProps={{ shrink: true }} value={activityDialog.form.activityDate} onChange={(e) => setActivityDialog((d) => ({ ...d, form: { ...d.form, activityDate: e.target.value } }))} helperText={detail ? `Between ${detail.startDate} and ${detail.endDate}` : ''} />
              <TextField label="Start time" type="time" InputLabelProps={{ shrink: true }} value={activityDialog.form.startTime} onChange={(e) => setActivityDialog((d) => ({ ...d, form: { ...d.form, startTime: e.target.value } }))} />
              <TextField label="Location" value={activityDialog.form.location} onChange={(e) => setActivityDialog((d) => ({ ...d, form: { ...d.form, location: e.target.value } }))} sx={{ gridColumn: 'span 2' }} />
              <TextField label="Notes" multiline minRows={2} value={activityDialog.form.notes} onChange={(e) => setActivityDialog((d) => ({ ...d, form: { ...d.form, notes: e.target.value } }))} sx={{ gridColumn: 'span 2' }} />
            </Box>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button color="inherit" onClick={() => setActivityDialog((d) => ({ ...d, open: false }))} disabled={activityDialog.busy}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={activityDialog.busy}>{activityDialog.busy ? 'Saving…' : activityDialog.mode === 'create' ? 'Add activity' : 'Save changes'}</Button>
          </DialogActions>
        </Box>
      </Dialog>

      <ConfirmDialog
        open={deleteTripOpen}
        title="Delete this trip?"
        content={`Delete "${detail?.title || ''}"? All activities and expenses inside this trip will also be removed. Saved flights are not affected.`}
        confirmLabel="Delete trip"
        loading={deleting}
        onConfirm={confirmDeleteTrip}
        onCancel={() => setDeleteTripOpen(false)}
      />
      <ConfirmDialog
        open={Boolean(deleteActivity)}
        title="Delete activity?"
        content={deleteActivity ? `Remove "${deleteActivity.title}" from this trip's itinerary?` : ''}
        confirmLabel="Delete activity"
        onConfirm={confirmDeleteActivity}
        onCancel={() => setDeleteActivity(null)}
      />
    </Box>
  );
}
