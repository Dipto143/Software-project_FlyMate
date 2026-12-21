import { useEffect, useState } from 'react';
import { Alert, Avatar, Box, Button, Card, Chip, TextField, Typography } from '@mui/material';
import api, { getApiError } from '../api/client.js';
import { useAuth } from '../contexts/AuthContext.jsx';
import { PageHeader, LoadingBox } from '../components/UI.jsx';
import { formatDate } from '../utils/format.js';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [profile, setProfile] = useState(user);
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '' });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get('/profile');
        setProfile(data.user);
        setForm({ name: data.user.name, email: data.user.email });
      } catch (err) {
        setError(getApiError(err, 'Could not load profile'));
      } finally { setLoading(false); }
    })();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError(''); setMessage('');
    try {
      const { data } = await api.put('/profile', form);
      setProfile(data.user);
      updateUser({ ...user, ...data.user });
      setMessage('Profile updated successfully.');
    } catch (err) {
      setError(getApiError(err, 'Could not update profile'));
    } finally { setBusy(false); }
  };

  if (loading) return <LoadingBox label="Loading profile…" />;
  const initials = (profile?.name || 'FM').split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();

  return (
    <Box>
      <PageHeader title="My profile" subtitle="View and update your personal account information" />
      {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 3 }}>{error}</Alert>}
      {message && <Alert severity="success" onClose={() => setMessage('')} sx={{ mb: 2, borderRadius: 3 }}>{message}</Alert>}

      <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(250px, 285px) minmax(0, 1fr)', gap: 2, alignItems: 'start' }}>
        <Card sx={{ textAlign: 'center', pt: 3.5, pb: 2.5, px: 2.5 }}>
          <Avatar sx={{ width: 76, height: 76, fontSize: 26, fontWeight: 800, mx: 'auto', mb: 1.5, background: 'linear-gradient(135deg, #2E75B6, #7C5CDB)' }}>
            {initials}
          </Avatar>
          <Typography sx={{ fontSize: 18, fontWeight: 800, color: '#1F3864' }}>{profile?.name}</Typography>
          <Typography sx={{ fontSize: 12.5, color: '#64748B', mt: 0.4, mb: 1.5 }}>{profile?.email}</Typography>
          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1 }}>
            <Chip label={profile?.role === 'admin' ? 'Administrator' : 'Traveler'} size="small" sx={{ bgcolor: '#E6F0FF', color: '#1F4E9C' }} />
            <Chip label={`Status: ${profile?.status === 'active' ? 'Active' : 'Blocked'}`} size="small" sx={{ bgcolor: profile?.status === 'active' ? '#DCF7EA' : '#FEE2E2', color: profile?.status === 'active' ? '#0F7A4F' : '#991B1B' }} />
          </Box>
          <Box sx={{ borderTop: '1px solid #E2E8F0', mt: 2.2, pt: 1.8, textAlign: 'left' }}>
            <Typography sx={{ fontSize: 12, color: '#64748B', mb: 0.6 }}>Account ID · #{profile?.id}</Typography>
            <Typography sx={{ fontSize: 12, color: '#64748B' }}>Member since · {formatDate(profile?.createdAt)}</Typography>
          </Box>
        </Card>

        <Card sx={{ p: 2.8 }}>
          <Typography sx={{ fontSize: 15, fontWeight: 800, color: '#1F3864' }}>Profile information</Typography>
          <Typography sx={{ fontSize: 12, color: '#64748B', mt: 0.4, mb: 2 }}>Your email address must remain unique across all FlyMate accounts.</Typography>
          <Box component="form" onSubmit={submit}>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.8 }}>
              <TextField label="Full name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <TextField label="Email address" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </Box>
            <TextField label="Role" value={profile?.role === 'admin' ? 'Administrator (managed by system)' : 'Traveler (managed by administrator)'} disabled fullWidth sx={{ mt: 1.8 }} />
            <TextField label="Account status" value={profile?.status === 'active' ? 'Active (managed by administrator)' : 'Blocked'} disabled fullWidth sx={{ mt: 1.8 }} />
            <Box sx={{ display: 'flex', gap: 1.2, mt: 2.2 }}>
              <Button type="submit" variant="contained" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</Button>
              <Button variant="outlined" onClick={() => { setForm({ name: profile?.name || '', email: profile?.email || '' }); setError(''); setMessage(''); }} disabled={busy}>Cancel</Button>
            </Box>
          </Box>
          <Alert severity="info" sx={{ mt: 2.2, borderRadius: 2.5 }}>
            Role and account status cannot be changed from this form. Changes to role or status are rejected by the API.
          </Alert>
          <Typography sx={{ fontSize: 11, color: '#94A3B8', mt: 2 }}>Signed in as {user?.email}</Typography>
        </Card>
      </Box>
    </Box>
  );
}
