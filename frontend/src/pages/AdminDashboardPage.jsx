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
            <StatCard label="Total users" value={stats.users.total} sub={`${stats.users.travelers} travelers · ${stats.users.admins} admin${stats.users.admins === 1 ? '' : 's'}`} color="#2363EA" bg="#F2F7FF" icon="👥" />
            <StatCard label="Registered active users" value={stats.users.active} sub={`${stats.users.blocked} account(s) blocked`} color="#0FBA82" bg="#F0FCF7" icon="✅" />
            <StatCard label="Flight records" value={stats.flights} sub="Demo catalogue · seeded dataset" color="#F97216" bg="#FFF7EF" icon="🛫" />
            <StatCard label="Airlines" value={stats.airlines} sub="Active catalogue entries" color="#8C5BF4" bg="#F5F0FF" icon="🏢" />
            <StatCard label="Airports" value={stats.airports} sub="International airport catalogue" color="#14B7A5" bg="#F0FBFA" icon="🌍" />
            <StatCard label="Trips / saved flights" value={`${stats.trips} / ${stats.savedFlights}`} sub="Personal planning records" color="#EF4444" bg="#FFF4F4" icon="🧳" />
          </Box>
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.8 }}>
            <Card sx={{ p: 2.2, borderTop: '4px solid #2363EA' }}>
              <Typography sx={{ fontSize: 15, fontWeight: 800, color: '#10254F', mb: 1.5 }}>Quick actions</Typography>
              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.2 }}>
                <Button variant="outlined" onClick={() => navigate('/admin/flights')}>Manage flights</Button>
                <Button variant="outlined" onClick={() => navigate('/admin/catalogue')}>Airlines &amp; airports</Button>
                <Button variant="outlined" onClick={() => navigate('/admin/users')}>View users</Button>
                <Button variant="outlined" onClick={() => navigate('/admin/flights')}>Review catalogue</Button>
              </Box>
            </Card>
            <Card sx={{ p: 2.2, borderTop: '4px solid #F59E0B' }}>
              <Typography sx={{ fontSize: 15, fontWeight: 800, color: '#10254F', mb: 1 }}>Administration scope</Typography>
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
