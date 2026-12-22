import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Box, Button, Card, Chip, Typography } from '@mui/material';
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
      {/* Admin homepage hero */}
      <Card className="travel-hero-card" sx={{ mb: 2.3, position: 'relative', overflow: 'hidden', border: 'none', borderRadius: 4, background: 'linear-gradient(115deg, #10254F 0%, #2363EA 46%, #14B7A5 78%, #8C5BF4 100%)', boxShadow: '0 16px 36px rgba(35,99,234,0.28)' }}>
        <Box sx={{ position: 'absolute', right: -40, top: -70, width: 230, height: 230, borderRadius: '50%', background: 'rgba(255,255,255,0.10)' }} />
        <Box sx={{ position: 'absolute', left: '42%', bottom: -90, width: 200, height: 200, borderRadius: '50%', background: 'rgba(255,255,255,0.08)' }} />
        <Box sx={{ position: 'relative', display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 2, p: '20px 26px' }}>
          <Box sx={{ flex: '1 1 360px', minWidth: 0 }}>
            <Chip label="FLYMATE · ADMIN HOMEPAGE" size="small" sx={{ bgcolor: 'rgba(255,255,255,0.20)', color: '#FFFFFF', fontWeight: 800, border: '1px solid rgba(255,255,255,0.35)', letterSpacing: '.05em' }} />
            <Typography component="h2" sx={{ fontSize: 31, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.12, mt: 1.1, letterSpacing: '-0.3px' }}>
              Book Your <Box component="span" sx={{ color: '#FFE3C2' }}>Travel Assistant</Box>
            </Typography>
            <Typography sx={{ fontSize: 13.2, color: 'rgba(255,255,255,0.92)', mt: 0.9, lineHeight: 1.6, maxWidth: 545 }}>
              Welcome back, Administrator! Manage flights, bookings, policies and travelers — plan smarter journeys with FlyMate, your all-in-one travel assistant.
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 1.8 }}>
              <Button size="small" variant="contained" color="secondary" onClick={() => navigate('/admin/flights')}>Manage flights</Button>
              <Button size="small" variant="outlined" onClick={() => navigate('/admin/catalogue')} sx={{ borderColor: 'rgba(255,255,255,0.72)', color: '#FFFFFF', background: 'rgba(255,255,255,0.12)', '&:hover': { borderColor: '#FFFFFF', background: 'rgba(255,255,255,0.22)' } }}>Airlines &amp; airports</Button>
              <Button size="small" variant="text" onClick={() => navigate('/policies')} sx={{ color: '#FFE3C2', fontWeight: 800 }}>Policies →</Button>
            </Box>
          </Box>
          <Box
            component="img"
            src="/travel-hero.svg"
            alt="Airplane flying above travelers with luggage — FlyMate travel assistant"
            sx={{ flex: '1 1 260px', width: '100%', maxWidth: 400, display: 'block', mx: 'auto', filter: 'drop-shadow(0 12px 22px rgba(0,0,0,0.25))' }}
          />
        </Box>
      </Card>

      <PageHeader title="Admin dashboard" subtitle="Aggregate system statistics · read-only overview" />
      {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 3 }} action={<Button color="inherit" size="small" onClick={load}>Retry</Button>}>{error}</Alert>}
      {stats && (
        <>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1.5, mb: 2.2 }}>
            <StatCard label="Total users" value={stats.users.total} sub={`${stats.users.travelers} travelers · ${stats.users.admins} admin${stats.users.admins === 1 ? '' : 's'}`} color="#2363EA" bg="#DCE9FF" icon="👥" />
            <StatCard label="Registered active users" value={stats.users.active} sub={`${stats.users.blocked} account(s) blocked`} color="#0FBA82" bg="#D5F8EA" icon="✅" />
            <StatCard label="Flight records" value={stats.flights} sub="Active route network · worldwide" color="#F97216" bg="#FFE6D0" icon="🛫" />
            <StatCard label="Airlines" value={stats.airlines} sub="Active catalogue entries" color="#8C5BF4" bg="#EADFFF" icon="🏢" />
            <StatCard label="Airports" value={stats.airports} sub="International airport catalogue" color="#14B7A5" bg="#D2F5F1" icon="🌍" />
            <StatCard label="Trips / saved flights" value={`${stats.trips} / ${stats.savedFlights}`} sub="Personal planning records" color="#EF4444" bg="#FFDCDC" icon="🧳" />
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
