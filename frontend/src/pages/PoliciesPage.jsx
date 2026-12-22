import { useEffect, useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  Alert, Box, Button, Card, CardContent, Chip, List, ListItemButton, ListItemText,
  Typography,
} from '@mui/material';
import api, { getApiError } from '../api/client.js';
import { LoadingBox } from '../components/UI.jsx';
import ThemeModeSwitch from '../components/ThemeModeSwitch.jsx';

const POLICY_STYLE = {
  'refund-policy': { icon: '💸', bg: '#E7EFFF', color: '#2363EA' },
  'flight-change-policy': { icon: '🔄', bg: '#E4F8F4', color: '#0F9E95' },
  'baggage-policy': { icon: '🧳', bg: '#F0E9FF', color: '#8C5BF4' },
  'booking-payment-policy': { icon: '💳', bg: '#FFF0E2', color: '#F97216' },
  'privacy-security-policy': { icon: '🔒', bg: '#E5F8EE', color: '#0FBA82' },
};
const styleFor = (slug) => POLICY_STYLE[slug] || { icon: '📄', bg: '#E7EFFF', color: '#2363EA' };

function PolicyBody({ content }) {
  return content.split('\n').map((line, idx) => {
    const text = line.trim();
    if (!text) return <Box key={idx} sx={{ height: 8 }} />;
    if (text.startsWith('•')) {
      return (
        <Box key={idx} sx={{ display: 'flex', gap: 1, mb: 1 }}>
          <Box sx={{ color: '#2363EA', fontWeight: 900, lineHeight: 1.65 }}>•</Box>
          <Typography sx={{ fontSize: 13.5, color: '#34455E', lineHeight: 1.65 }}>{text.replace(/^•\s*/, '')}</Typography>
        </Box>
      );
    }
    return <Typography key={idx} sx={{ fontSize: 13.5, color: '#34455E', lineHeight: 1.7, mb: 1 }}>{text}</Typography>;
  });
}

export default function PoliciesPage() {
  const navigate = useNavigate();
  const [policies, setPolicies] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true); setError('');
    try {
      const { data } = await api.get('/policies');
      setPolicies(data.data);
      setSelected((prev) => prev || data.data.find((p) => p.slug === 'refund-policy') || data.data[0] || null);
    } catch (err) {
      setError(getApiError(err, 'Could not load policies'));
    } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ height: 64, bgcolor: 'rgba(255,255,255,0.94)', borderBottom: '1px solid #D9E4F5', display: 'flex', alignItems: 'center', px: 4, gap: 2, boxShadow: '0 4px 18px rgba(40,125,250,0.08)' }}>
        <Typography component={RouterLink} to="/" className="brand-gradient" sx={{ fontSize: 26, fontWeight: 900 }}>FlyMate</Typography>
        <Chip label="Help & Policies" size="small" sx={{ bgcolor: '#E8F1FF', color: '#0F4C9C', fontWeight: 700 }} />
        <Box sx={{ flexGrow: 1 }} />
        <ThemeModeSwitch />
        <Button variant="outlined" size="small" onClick={() => navigate(-1)}>← Back</Button>
        <Button component={RouterLink} to="/" variant="contained" size="small">Home / Login</Button>
      </Box>

      <Box className="hero-bg" sx={{ px: 6, py: 4, borderBottom: '1px solid #D9E8FA' }}>
        <Chip label="Policy Center · Demo" size="small" sx={{ bgcolor: '#FFE8CC', color: '#9A3B00', mb: 1.3, fontWeight: 800 }} />
        <Typography variant="h3" sx={{ fontSize: 32, fontWeight: 900, color: '#10254F', lineHeight: 1.15 }}>Policies, refunds & flight changes</Typography>
        <Typography sx={{ fontSize: 14.5, color: '#4B607C', mt: 1, maxWidth: 760, lineHeight: 1.6 }}>
          Everything you need to know about demo refunds, changing a booked flight, baggage, mock payments and privacy — inspired by a modern travel booking experience.
        </Typography>
      </Box>

      <Box sx={{ flex: 1, px: 6, py: 3.5 }}>
        <Alert severity="warning" sx={{ mb: 2.5, borderRadius: 3 }}>
          <b>Demonstration policies:</b> FlyMate uses demo flight, booking and payment data. No real money is charged, refunded or transferred, and no airline ticket is issued.
        </Alert>
        {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 3 }} action={<Button color="inherit" size="small" onClick={load}>Retry</Button>}>{error}</Alert>}

        {loading ? <LoadingBox label="Loading policy center…" /> : (
          <Box sx={{ display: 'grid', gridTemplateColumns: '300px minmax(0, 1fr)', gap: 2.2, alignItems: 'start' }}>
            <Card sx={{ overflow: 'hidden' }}>
              <Box sx={{ p: 2, pb: 1, borderBottom: '1px solid #E6EEF9' }}>
                <Typography sx={{ fontSize: 12, fontWeight: 800, color: '#5B6B82', textTransform: 'uppercase', letterSpacing: '.05em' }}>Policy documents</Typography>
              </Box>
              <List disablePadding sx={{ p: 1 }}>
                {policies.map((p) => {
                  const active = selected?.slug === p.slug;
                  return (
                    <ListItemButton
                      key={p.slug}
                      selected={active}
                      onClick={() => { setSelected(p); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                      sx={{
                        borderRadius: 2.5, mb: 0.6, py: 1.2,
                        ...(active ? { background: 'linear-gradient(90deg,#E7EFFF,#E8F8FF)', boxShadow: 'inset 4px 0 0 #2363EA' } : {}),
                      }}
                    >
                      <Box sx={{ width: 36, height: 36, borderRadius: 2.5, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, mr: 1.4, flexShrink: 0, bgcolor: styleFor(p.slug).bg, color: styleFor(p.slug).color }}>{styleFor(p.slug).icon}</Box>
                      <ListItemText
                        primary={p.title}
                        secondary={p.summary}
                        primaryTypographyProps={{ fontSize: 13.5, fontWeight: active ? 800 : 600, color: active ? '#10254F' : '#34455E' }}
                        secondaryTypographyProps={{ fontSize: 11.5, color: '#6B7C93', sx: { display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' } }}
                      />
                    </ListItemButton>
                  );
                })}
              </List>
            </Card>

            {selected && (
              <Card sx={{ borderTop: `6px solid ${styleFor(selected.slug).color}` }}>
                <CardContent sx={{ p: 3.2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 2, flexWrap: 'wrap' }}>
                    <Box>
                      <Chip label={`Policy · ${selected.slug}`} size="small" sx={{ bgcolor: '#E8F1FF', color: '#0F4C9C', mb: 1 }} />
                      <Typography sx={{ fontSize: 24, fontWeight: 900, color: '#10254F' }}>{selected.title}</Typography>
                      <Typography sx={{ fontSize: 13.5, color: '#5B6B82', mt: 0.6 }}>{selected.summary}</Typography>
                    </Box>
                    <Box sx={{ width: 64, height: 64, borderRadius: 3.5, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 34, bgcolor: styleFor(selected.slug).bg, color: styleFor(selected.slug).color }}>{styleFor(selected.slug).icon}</Box>
                  </Box>
                  <Box sx={{ height: 1, bgcolor: '#E6EEF9', my: 2.2 }} />
                  <PolicyBody content={selected.content} />
                  {selected.slug === 'refund-policy' && (
                    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 1.2, mt: 2.2 }}>
                      {[['Economy', '30% fee'], ['Premium Economy', '20% fee'], ['Business', '10% fee'], ['First', '0% fee']].map(([cabin, fee]) => (
                        <Box key={cabin} sx={{ p: 1.4, borderRadius: 2.5, bgcolor: '#F2F7FF', border: '1px solid #D6E4FF' }}>
                          <Typography sx={{ fontSize: 11, fontWeight: 800, color: '#5B6B82', textTransform: 'uppercase' }}>{cabin}</Typography>
                          <Typography sx={{ fontSize: 14, fontWeight: 800, color: '#2363EA' }}>{fee}</Typography>
                        </Box>
                      ))}
                    </Box>
                  )}
                  {selected.slug === 'flight-change-policy' && (
                    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 1.2, mt: 2.2 }}>
                      {[['Economy', '$50'], ['Premium Economy', '$35'], ['Business', '$20'], ['First', '$0']].map(([cabin, fee]) => (
                        <Box key={cabin} sx={{ p: 1.4, borderRadius: 2.5, bgcolor: '#FFF7EE', border: '1px solid #FFE1BF' }}>
                          <Typography sx={{ fontSize: 11, fontWeight: 800, color: '#7A4B12', textTransform: 'uppercase' }}>{cabin}</Typography>
                          <Typography sx={{ fontSize: 14, fontWeight: 800, color: '#E8590C' }}>Change fee {fee}</Typography>
                        </Box>
                      ))}
                    </Box>
                  )}
                  <Typography sx={{ fontSize: 11, color: '#8494AA', mt: 2.5 }}>
                    Last updated {selected.updatedAt ? new Date(selected.updatedAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '—'} · Demo policy content
                  </Typography>
                </CardContent>
              </Card>
            )}
          </Box>
        )}
      </Box>
    </Box>
  );
}
