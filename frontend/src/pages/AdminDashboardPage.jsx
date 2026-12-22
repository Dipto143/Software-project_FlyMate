import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Box, Button, Card, Typography } from '@mui/material';
import api, { getApiError } from '../api/client.js';
import { PageHeader, StatCard, LoadingBox } from '../components/UI.jsx';

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true); setError('');
    try {
      const { data } = await api.get('/admin/stats');
      setStats(data);
    } catch (err) {
      setError(getApiError(err, 'Could not load statistics'));
    } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  if (loading) return <LoadingBox label="Loading dashboard…" />;

  return (
    <Box>
      <PageHeader title="Admin dashboard" subtitle="Aggregate system statistics · read-only overview" />
      {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 3 }} action={<Button color="inherit" size="small" onClick={load}>Retry</Button>}>{error}</Alert>}
      {stats && (
        <>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1.5, mb: 2.2 }}>
            <StatCard label="Total users" value={stats.users.total} sub={`${stats.users.travelers} travelers · ${stats.users.admins} admin${stats.users.admins === 1 ? '' : 's'}`} color="#287DFA" bg="#F5FAFF" icon="👥" />
            <StatCard label="Registered active users" value={stats.users.active} sub={`${stats.users.blocked} account(s) blocked`} color="#0F8F82" bg="#F1FCFA" icon="✅" />
            <StatCard label="Flight records" value={stats.flights} sub="Demo catalogue · seeded dataset" color="#C77A05" bg="#FFF9EE" icon="🛫" />
            <StatCard label="Airlines" value={stats.airlines} sub="Active catalogue entries" color="#0E7490" bg="#F2FBFF" icon="🏢" />
            <StatCard label="Airports" value={stats.airports} sub="International airport catalogue" color="#E8590C" bg="#FFF4E8" icon="🌍" />
            <StatCard label="Trips / saved flights" value={`${stats.trips} / ${stats.savedFlights}`} sub="Personal planning records" color="#0C8A61" bg="#F0FCF5" icon="🧳" />
          </Box>
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.8 }}>
            <Card sx={{ p: 2.2, borderTop: '4px solid #287DFA' }}>
              <Typography sx={{ fontSize: 15, fontWeight: 800, color: '#0F294D', mb: 1.5 }}>Quick actions</Typography>
              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.2 }}>
                <Button variant="outlined" onClick={() => navigate('/admin/flights')}>Manage flights</Button>
                <Button variant="outlined" onClick={() => navigate('/admin/catalogue')}>Airlines &amp; airports</Button>
                <Button variant="outlined" onClick={() => navigate('/admin/users')}>View users</Button>
                <Button variant="outlined" onClick={() => navigate('/admin/flights')}>Review catalogue</Button>
              </Box>
            </Card>
            <Card sx={{ p: 2.2, borderTop: '4px solid #F59E0B' }}>
              <Typography sx={{ fontSize: 15, fontWeight: 800, color: '#0F294D', mb: 1 }}>Administration scope</Typography>
              <Typography sx={{ fontSize: 12.5, color: '#475569', lineHeight: 1.65 }}>
                Administrators manage flight records, airlines, airports and user account status. Private trip details, itineraries and expenses are not shown in admin reports, and password hashes are never returned by any endpoint.
              </Typography>
            </Card>
          </Box>
        </>
      )}
    </Box>
  );
}
