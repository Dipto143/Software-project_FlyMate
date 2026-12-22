import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert, Box, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent,
  DialogTitle, MenuItem, TextField, Typography,
} from '@mui/material';
import api, { getApiError } from '../api/client.js';
import { PageHeader, LoadingBox, EmptyState, ConfirmDialog } from '../components/UI.jsx';
import { formatCurrency, formatDate } from '../utils/format.js';

const CURRENCIES = ['USD', 'EUR', 'GBP', 'CNY', 'BDT', 'SGD', 'AED'];
const EMPTY_TRIP = { title: '', destination: '', startDate: '', endDate: '', plannedBudget: '500', currency: 'USD' };
const EMPTY_ACTIVITY = { title: '', activityDate: '', startTime: '', location: '', notes: '' };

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
        <Card><EmptyState title="No trips yet" subtitle="Create your first trip to organise activities and track a budget." action={<Button variant="contained" onClick={openCreateTrip}>+ Create trip</Button>} /></Card>
      ) : (
        <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(250px, 310px) minmax(0, 1fr)', gap: 2, alignItems: 'start' }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.4 }}>
            {trips.map((t) => {
              const active = t.id === selectedId;
              return (
                <Card
                  key={t.id}
                  onClick={() => setSelectedId(t.id)}
                  className="card-hover"
                  sx={{
                    cursor: 'pointer',
                    border: active ? '1.5px solid #2363EA' : '1px solid #D6E0EE',
                    background: active ? 'linear-gradient(135deg, #EEF6FF, #F2FBFF)' : '#fff',
                    boxShadow: active ? '0 6px 16px rgba(46,117,182,0.12)' : undefined,
                  }}
                >
                  <CardContent sx={{ p: 1.8, '&:last-child': { pb: 1.8 } }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
                      <Typography sx={{ fontWeight: 800, color: '#10254F', fontSize: 14.5 }}>{t.title}</Typography>
                      {active && <Chip label="Selected" size="small" sx={{ bgcolor: '#DCEBFF', color: '#0B4A9E', fontSize: 10 }} />}
                    </Box>
                    <Typography sx={{ fontSize: 12, color: '#64748B', mt: 0.5, mb: 1 }}>
                      {formatDate(t.startDate)} → {formatDate(t.endDate)}
                    </Typography>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                      <span>Budget <b>{formatCurrency(t.plannedBudget, t.currency)}</b></span>
                      <span>Spent <b>{formatCurrency(t.totalExpenses, t.currency)}</b></span>
                    </Box>
                  </CardContent>
                </Card>
              );
            })}
            <Typography sx={{ fontSize: 12, color: '#64748B', textAlign: 'center', mt: 0.5 }}>
              {trips.length} trip(s) · select a card to view its itinerary
            </Typography>
          </Box>

          {detailLoading || !detail ? <LoadingBox label="Loading trip details…" /> : (
            <Card sx={{ p: 2.2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 2 }}>
                <Box>
                  <Typography sx={{ fontSize: 20, fontWeight: 800, color: '#10254F' }}>{detail.title}</Typography>
                  <Typography sx={{ fontSize: 12.5, color: '#64748B', mt: 0.5 }}>
                    {detail.destination} · {formatDate(detail.startDate)} → {formatDate(detail.endDate)} · Currency: {detail.currency}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button size="small" variant="outlined" onClick={openEditTrip}>Edit trip</Button>
                  <Button size="small" variant="outlined" color="error" onClick={() => setDeleteTripOpen(true)}>Delete trip</Button>
                </Box>
              </Box>

              <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 1.2, my: 2 }}>
                <Box sx={{ p: 1.5, borderRadius: 2.5, bgcolor: '#F6FAFF', borderTop: '4px solid #2363EA' }}>
                  <Typography sx={{ fontSize: 11, color: '#64748B', fontWeight: 700 }}>Planned budget</Typography>
                  <Typography sx={{ fontSize: 19, fontWeight: 800, color: '#2363EA' }}>{formatCurrency(budget?.plannedBudget ?? detail.plannedBudget, detail.currency)}</Typography>
                </Box>
                <Box sx={{ p: 1.5, borderRadius: 2.5, bgcolor: '#FFF9EE', borderTop: '4px solid #F59E0B' }}>
                  <Typography sx={{ fontSize: 11, color: '#64748B', fontWeight: 700 }}>Spent</Typography>
                  <Typography sx={{ fontSize: 19, fontWeight: 800, color: '#D9650A' }}>{formatCurrency(budget?.totalExpenses ?? detail.totalExpenses, detail.currency)}</Typography>
                </Box>
                <Box sx={{ p: 1.5, borderRadius: 2.5, bgcolor: '#F0FCF5', borderTop: '4px solid #10B981' }}>
                  <Typography sx={{ fontSize: 11, color: '#64748B', fontWeight: 700 }}>Remaining</Typography>
                  <Typography sx={{ fontSize: 19, fontWeight: 800, color: '#0A8F66' }}>{formatCurrency(budget?.remaining ?? detail.remaining, detail.currency)}</Typography>
                </Box>
              </Box>

              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.2, justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                <Typography sx={{ fontSize: 15, fontWeight: 800, color: '#10254F' }}>Itinerary activities</Typography>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button size="small" variant="outlined" onClick={() => navigate(`/trips/${detail.id}/expenses`)}>Manage expenses & budget</Button>
                  <Button size="small" variant="contained" onClick={openCreateActivity}>+ Add activity</Button>
                </Box>
              </Box>

              {activities.length === 0 ? (
                <Box sx={{ py: 4, textAlign: 'center', color: '#64748B', fontSize: 13 }}>
                  No activities planned yet. Add an activity dated between {formatDate(detail.startDate)} and {formatDate(detail.endDate)}.
                </Box>
              ) : (
                <Box sx={{ ml: 1, pl: 2.2, borderLeft: '2px solid #BFD7F2' }}>
                  {activities.map((a) => (
                    <Box key={a.id} sx={{ position: 'relative', pb: 1.8 }}>
                      <Box sx={{ position: 'absolute', left: -31, top: 3, width: 12, height: 12, borderRadius: '50%', background: 'linear-gradient(135deg, #2363EA, #14B7A5)', border: '2px solid #fff' }} />
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 2 }}>
                        <Box>
                          <Typography sx={{ fontSize: 11, fontWeight: 800, color: '#2363EA', textTransform: 'uppercase', letterSpacing: '.04em' }}>
                            {formatDate(a.activityDate)}
                          </Typography>
                          <Typography sx={{ fontSize: 14.5, fontWeight: 800, color: '#111827' }}>{a.title}</Typography>
                          <Typography sx={{ fontSize: 12, color: '#64748B' }}>
                            {[a.startTime, a.location, a.notes].filter(Boolean).join(' · ') || 'No extra details'}
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', gap: 0.5, flexShrink: 0 }}>
                          <Button size="small" variant="text" onClick={() => openEditActivity(a)}>Edit</Button>
                          <Button size="small" variant="text" color="error" onClick={() => setDeleteActivity(a)}>Delete</Button>
                        </Box>
                      </Box>
                    </Box>
                  ))}
                </Box>
              )}
              <Typography sx={{ fontSize: 11.5, color: '#64748B', mt: 1 }}>
                Activity dates must fall within {formatDate(detail.startDate)} – {formatDate(detail.endDate)}. Deleting this trip also removes its activities and expenses after confirmation.
              </Typography>
            </Card>
          )}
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
