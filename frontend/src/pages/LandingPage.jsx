import { useCallback, useEffect, useRef, useState } from 'react';
import { Link as RouterLink, Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  Alert, Box, Button, Card, CardContent, Chip, MenuItem, Tab, Tabs, TextField, Typography,
} from '@mui/material';
import { useAuth } from '../contexts/AuthContext.jsx';
import api, { getApiError } from '../api/client.js';
import { LoadingBox } from '../components/UI.jsx';
import ThemeModeSwitch from '../components/ThemeModeSwitch.jsx';
import TravelBackground from '../components/TravelBackground.jsx';
import WelcomePopup from '../components/WelcomePopup.jsx';
import { formatCurrency, formatDate } from '../utils/format.js';

const AIRPORTS_QUICK = [
  { code: 'DAC', city: 'Dhaka' }, { code: 'PEK', city: 'Beijing' }, { code: 'SIN', city: 'Singapore' },
  { code: 'DXB', city: 'Dubai' }, { code: 'LHR', city: 'London' }, { code: 'NRT', city: 'Tokyo' },
];

export default function LandingPage() {
  const { user, initializing, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [tab, setTab] = useState(location.pathname === '/register' ? 1 : 0);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [quick, setQuick] = useState({ origin: 'DAC', destination: 'PEK', date: '2026-12-28' });
  const [deals, setDeals] = useState([]);
  const [showWelcome, setShowWelcome] = useState(true);
  const [loginPulse, setLoginPulse] = useState(false);
  const loginCardRef = useRef(null);

  const handleWelcomeDone = useCallback(() => {
    setShowWelcome(false);
    setLoginPulse(true);
    window.requestAnimationFrame(() => {
      loginCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    window.setTimeout(() => setLoginPulse(false), 2300);
  }, []);

  useEffect(() => {
    if (initializing || user) return;
    api.get('/flights/deals').then(({ data }) => setDeals(data.data || [])).catch(() => setDeals([]));
  }, [initializing, user]);

  if (initializing) return <LoadingBox label="Loading FlyMate…" />;
  if (user) return <Navigate to={user.role === 'admin' ? '/admin' : (sessionStorage.getItem('flymate_quick_search') ? '/flights' : '/home')} replace />;

  const submitLogin = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const loggedIn = await login(loginForm.email, loginForm.password);
      const hasQuickSearch = Boolean(sessionStorage.getItem('flymate_quick_search'));
      navigate(loggedIn.role === 'admin' ? '/admin' : (hasQuickSearch ? '/flights' : '/home'));
    } catch (err) {
      setError(getApiError(err, 'Login failed'));
    } finally { setBusy(false); }
  };

  const submitRegister = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setBusy(true);
    try {
      await register(form);
      setNotice('Account created! You can now log in as a Traveler.');
      setLoginForm({ email: form.email, password: '' });
      setForm({ name: '', email: '', password: '' });
      setTab(0);
    } catch (err) {
      setError(getApiError(err, 'Registration failed'));
    } finally { setBusy(false); }
  };

  const quickSearchDeal = (deal) => {
    sessionStorage.setItem('flymate_quick_search', JSON.stringify({ origin: deal.origin.iataCode, destination: deal.destination.iataCode, date: deal.sampleDate }));
    setNotice(`Sign in to search ${deal.origin.city} → ${deal.destination.city} flights.`);
    setTab(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const quickSearch = () => {
    sessionStorage.setItem('flymate_quick_search', JSON.stringify(quick));
    setNotice('Sign in to view matching flights.');
    setTab(0);
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Box className="public-topbar" sx={{ height: 64, bgcolor: 'rgba(255,255,255,0.94)', borderBottom: '1px solid #D9E4F5', display: 'flex', alignItems: 'center', px: 4, gap: 2, boxShadow: '0 4px 18px rgba(46,105,180,0.06)' }}>
        <Typography className="brand-gradient" sx={{ fontSize: 26, fontWeight: 900 }}>FlyMate</Typography>
        <Box sx={{ flexGrow: 1 }} />
        <Typography sx={{ fontSize: 13.5, color: '#475569' }}>Explore flights</Typography>
        <Typography sx={{ fontSize: 13.5, color: '#475569' }}>How it works</Typography>
        <Typography component={RouterLink} to="/policies" sx={{ fontSize: 13.5, color: '#10254F', fontWeight: 700, '&:hover': { color: '#2363EA' } }}>Help &amp; Policies</Typography>
        <ThemeModeSwitch />
      </Box>

      <Box className="hero-bg" sx={{ flex: 1, display: 'flex', minHeight: 'calc(100vh - 64px)' }}>
        <TravelBackground />
        <Box sx={{ width: '55%', px: 4, py: 5 }}>
          <Chip label="T-15 · Flight & Travel Planning Assistant" size="small" sx={{ bgcolor: '#DCEBFF', color: '#0B4A9E', mb: 2 }} />
          <Typography variant="h2" sx={{ fontSize: 44, fontWeight: 900, lineHeight: 1.12, mb: 1.5 }}>
            <Box component="span" className="brand-gradient">Compare flights.<br />Plan smarter trips.</Box>
          </Typography>
          <Typography sx={{ fontSize: 15.5, color: '#475569', lineHeight: 1.6, maxWidth: 540, mb: 3.5 }}>
            Search flights, compare fares side by side, save favourites and organise every trip, activity and expense in one place.
          </Typography>

          <Card sx={{ p: 2, border: 'none', borderTop: '5px solid #2363EA', background: 'linear-gradient(135deg, #E4EEFF 0%, #FFFFFF 55%, #E4FAF6 100%)', boxShadow: '0 12px 30px rgba(35,99,234,0.20)', maxWidth: 650 }}>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: 1.5, alignItems: 'end' }}>
              <TextField select label="From" value={quick.origin} onChange={(e) => setQuick({ ...quick, origin: e.target.value })}>
                {AIRPORTS_QUICK.map((a) => <MenuItem key={a.code} value={a.code}>{a.city} ({a.code})</MenuItem>)}
              </TextField>
              <TextField select label="To" value={quick.destination} onChange={(e) => setQuick({ ...quick, destination: e.target.value })}>
                {AIRPORTS_QUICK.map((a) => <MenuItem key={a.code} value={a.code}>{a.city} ({a.code})</MenuItem>)}
              </TextField>
              <TextField label="Departure date" type="date" InputLabelProps={{ shrink: true }} value={quick.date} onChange={(e) => setQuick({ ...quick, date: e.target.value })} />
              <Button variant="contained" onClick={quickSearch} sx={{ height: 40 }}>Search</Button>
            </Box>
          </Card>

          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 2, mt: 4, maxWidth: 650 }}>
            {[
              { icon: '🔍', title: 'Search & filter', text: 'Route, date, airline, cabin class and max price.', bg: '#E4EEFF', color: '#2363EA' },
              { icon: '⚖️', title: 'Compare side by side', text: 'Fare, duration, airline and departure time.', bg: '#E7F8FF', color: '#0E7F8C' },
              { icon: '💰', title: 'Plan budgets', text: 'Trips, itinerary activities and expense tracking.', bg: '#FFF1E4', color: '#E8590C' },
            ].map((f) => (
              <Box key={f.title} sx={{ p: 1.8, borderRadius: 3.5, background: `linear-gradient(135deg, ${f.bg} 0%, rgba(255,255,255,0.92) 100%)`, borderTop: `4px solid ${f.color}`, boxShadow: '0 8px 18px rgba(16,37,79,0.08)' }}>
                <Box sx={{ width: 36, height: 36, borderRadius: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: f.bg, fontSize: 18, mb: 1 }}>{f.icon}</Box>
                <Typography sx={{ fontSize: 13.5, fontWeight: 800, color: '#10254F', mb: 0.5 }}>{f.title}</Typography>
                <Typography sx={{ fontSize: 12.5, color: '#475569', lineHeight: 1.45 }}>{f.text}</Typography>
              </Box>
            ))}
          </Box>
        </Box>

        <Box id="login" sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', px: 2 }}>
          <Card ref={loginCardRef} className={loginPulse ? 'login-card-pulse' : ''} sx={{ width: 380, p: 0, border: 'none', overflow: 'hidden', boxShadow: '0 16px 40px rgba(35,99,234,0.24)', scrollMarginTop: 90 }}>
            <Box sx={{ p: '22px 24px 18px', background: 'linear-gradient(135deg, #10254F 0%, #2363EA 48%, #14B7A5 100%)' }}>
              <Typography sx={{ fontSize: 21, fontWeight: 900, color: '#FFFFFF' }}>Welcome to FlyMate</Typography>
              <Typography sx={{ fontSize: 12.5, color: 'rgba(255,255,255,0.88)', mt: 0.3 }}>Sign in to manage your trips and saved flights.</Typography>
            </Box>
            <Box sx={{ p: 3, pt: 2.2 }}>
            <Tabs value={tab} onChange={(e, v) => { setTab(v); setError(''); }} sx={{ mb: 2, borderBottom: '1px solid #E6EEF9' }}>
              <Tab label="Log in" sx={{ flex: 1, fontWeight: 800 }} />
              <Tab label="Register" sx={{ flex: 1, fontWeight: 800 }} />
            </Tabs>

            {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 2.5 }}>{error}</Alert>}
            {notice && <Alert severity="success" sx={{ mb: 2, borderRadius: 2.5 }}>{notice}</Alert>}

            {tab === 0 ? (
              <Box component="form" onSubmit={submitLogin} sx={{ display: 'flex', flexDirection: 'column', gap: 1.6 }}>
                <TextField label="Email address" type="email" required value={loginForm.email} onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })} />
                <TextField label="Password" type="password" required value={loginForm.password} onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })} />
                <Button type="submit" variant="contained" disabled={busy} sx={{ mt: 0.5, height: 42 }}>{busy ? 'Signing in…' : 'Log in'}</Button>
                <Typography sx={{ textAlign: 'center', fontSize: 12, color: '#64748B' }}>
                  New here? <Box component="span" onClick={() => setTab(1)} sx={{ color: '#2363EA', fontWeight: 700, cursor: 'pointer' }}>Create a Traveler account</Box>
                </Typography>
              </Box>
            ) : (
              <Box component="form" onSubmit={submitRegister} sx={{ display: 'flex', flexDirection: 'column', gap: 1.6 }}>
                <TextField label="Full name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                <TextField label="Email address" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                <TextField label="Password" type="password" required helperText="8–72 characters with at least one letter and one digit" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
                <Button type="submit" variant="contained" disabled={busy} sx={{ mt: 0.5, height: 42 }}>{busy ? 'Creating account…' : 'Register as Traveler'}</Button>
              </Box>
            )}

            <Box sx={{ mt: 2.5, p: 1.5, borderRadius: 2.5, background: 'linear-gradient(135deg, #E7EFFF 0%, #E4FAF6 60%, #F3EAFF 100%)', border: '1px solid #D6E4FF' }}>
              <Typography sx={{ fontSize: 11, fontWeight: 800, color: '#10254F', mb: 0.5, textTransform: 'uppercase', letterSpacing: '.04em' }}>Quick sign-in</Typography>
              <Typography sx={{ fontSize: 11.5, color: '#64748B', lineHeight: 1.65 }}>
                Traveler: dipto@example.com / Traveler123<br />
                Admin: admin@flymate.com / Admin123!
              </Typography>
            </Box>
            <Typography sx={{ textAlign: 'center', fontSize: 11, color: '#94A3B8', mt: 2 }}>
              Administrator accounts are managed by FlyMate.
            </Typography>
            </Box>
          </Card>
        </Box>
      </Box>

      <Box sx={{ px: 6, py: 5, bgcolor: 'rgba(255,255,255,0.80)', borderTop: '1px solid #D9E8FA' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 2, flexWrap: 'wrap', mb: 2.5 }}>
          <Box>
            <Chip label="Handpicked deals" size="small" sx={{ bgcolor: '#FFE8CC', color: '#9A3B00', fontWeight: 800, mb: 1 }} />
            <Typography variant="h4" sx={{ fontSize: 27, fontWeight: 900, color: '#10254F' }}>Popular flight deals</Typography>
            <Typography sx={{ fontSize: 13.5, color: '#5B6B82', mt: 0.5 }}>
              Frequently searched routes with their lowest fares — sign in to explore dates and compare.
            </Typography>
          </Box>
          <Button component={RouterLink} to="/policies" variant="outlined">Refund &amp; change policies →</Button>
        </Box>
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 1.8 }}>
          {deals.map((deal, idx) => {
            const accents = ['#2363EA', '#14B7A5', '#F97216', '#8C5BF4', '#0FBA82', '#EF4444'];
            return (
              <Card
                key={`${deal.origin.iataCode}-${deal.destination.iataCode}-${idx}`}
                onClick={() => quickSearchDeal(deal)}
                className="card-hover"
                sx={{ cursor: 'pointer', border: '1px solid #D9E4F5', borderTop: `5px solid ${accents[idx % accents.length]}` }}
              >
                <CardContent sx={{ p: 2.1, '&:last-child': { pb: 2.1 } }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                    <Chip label="Popular route" size="small" sx={{ bgcolor: '#E9F1FF', color: '#0F4C9C', fontSize: 10.5 }} />
                    <Typography sx={{ fontSize: 11.5, color: '#5B6B82' }}>{deal.flightCount} flight(s)</Typography>
                  </Box>
                  <Typography sx={{ fontSize: 18, fontWeight: 900, color: '#10254F' }}>
                    {deal.origin.city} ({deal.origin.iataCode}) → {deal.destination.city} ({deal.destination.iataCode})
                  </Typography>
                  <Typography sx={{ fontSize: 12, color: '#5B6B82', mt: 0.3 }}>
                    {deal.origin.country} → {deal.destination.country} · earliest departure {formatDate(deal.sampleDate)}
                  </Typography>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mt: 1.6 }}>
                    <Box>
                      <Typography sx={{ fontSize: 10.5, fontWeight: 800, color: '#5B6B82', textTransform: 'uppercase' }}>From</Typography>
                      <Typography sx={{ fontSize: 25, fontWeight: 900, color: accents[idx % accents.length] }}>{formatCurrency(deal.lowestFare, deal.currency)}</Typography>
                    </Box>
                    <Button size="small" variant="contained" color="secondary">Search route</Button>
                  </Box>
                </CardContent>
              </Card>
            );
          })}
        </Box>
      </Box>
      {showWelcome && <WelcomePopup onDone={handleWelcomeDone} />}
    </Box>
  );
}