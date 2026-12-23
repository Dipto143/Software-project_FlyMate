import { useEffect, useMemo, useState } from 'react';
import { Alert, Box, Button, Card, Chip, Typography } from '@mui/material';
import api, { getApiError } from '../api/client.js';
import { formatCurrency } from '../utils/format.js';

function InfoChip({ label, value, icon }) {
  return (
    <Chip
      size="small"
      label={`${icon ? `${icon} ` : ''}${label ? `${label}: ` : ''}${value}`}
      sx={{ bgcolor: 'rgba(255,255,255,0.20)', color: '#FFFFFF', fontWeight: 700, border: '1px solid rgba(255,255,255,0.32)', maxWidth: '100%' }}
    />
  );
}

export default function TravelGuidePanel({
  destination, transit, layover, onAdd, addLabel = 'Add to itinerary', title = 'Stay & Explore',
  collapsible = false, defaultOpen = true, accent = '#2363EA',
}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [open, setOpen] = useState(defaultOpen);
  const [added, setAdded] = useState({});
  const [adding, setAdding] = useState({});
  const [addError, setAddError] = useState('');

  const params = useMemo(() => {
    const p = { destination };
    if (transit) p.transit = transit;
    if (transit && layover) p.layover = layover;
    return p;
  }, [destination, transit, layover]);

  useEffect(() => {
    if (!destination) { setData(null); return undefined; }
    let active = true;
    setLoading(true); setError('');
    api.get('/travel-guide', { params })
      .then(({ data: res }) => { if (active) { setData(res); setAdded({}); setAddError(''); } })
      .catch((err) => { if (active) setError(getApiError(err, 'Could not load stay & explore suggestions')); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [destination, transit, layover, params, reloadKey]);

  const guide = data?.guide;
  const transitGuide = data?.transit;

  const handleAdd = async (item, kind, isTransit = false) => {
    if (!onAdd) return;
    const key = item.id;
    setAdding((a) => ({ ...a, [key]: true })); setAddError('');
    try {
      await onAdd({ ...item, kind, isTransit });
      setAdded((a) => ({ ...a, [key]: true }));
    } catch (err) {
      setAddError(err?.message || 'Could not add to itinerary');
    } finally {
      setAdding((a) => ({ ...a, [key]: false }));
    }
  };

  if (!destination) return null;

  return (
    <Box sx={{ mb: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, flexWrap: 'wrap', mb: 1 }}>
        <Typography sx={{ fontSize: 15, fontWeight: 900, color: '#10254F', display: 'flex', alignItems: 'center', gap: 0.8 }}>
          🧭 {title}{guide ? ` · ${guide.city}` : ''}
        </Typography>
        {collapsible && (
          <Button size="small" variant="outlined" onClick={() => setOpen((o) => !o)} sx={{ minHeight: 28, py: 0.2, fontSize: 11.5 }}>
            {open ? 'Hide suggestions ▲' : 'Show hotels & areas ▼'}
          </Button>
        )}
      </Box>

      {loading && (
        <Card sx={{ p: 2, borderTop: `4px solid ${accent}` }}>
          <Typography sx={{ fontSize: 13, color: '#586B86' }}>Finding stays and interesting areas near {destination}…</Typography>
        </Card>
      )}
      {error && !loading && (
        <Alert severity="error" sx={{ borderRadius: 2.5 }} action={<Button color="inherit" size="small" onClick={() => setReloadKey((k) => k + 1)}>Retry</Button>}>{error}</Alert>
      )}
      {addError && <Alert severity="error" onClose={() => setAddError('')} sx={{ mb: 1.2, borderRadius: 2.5 }}>{addError}</Alert>}

      {open && !loading && !error && guide && (
        <Box>
          {/* Destination header */}
          <Card className="travel-hero-card" sx={{ mb: 1.4, overflow: 'hidden', border: 'none', borderRadius: 3.5, background: 'linear-gradient(115deg, #10254F 0%, #2363EA 48%, #14B7A5 100%)', boxShadow: '0 10px 26px rgba(35,99,234,0.25)' }}>
            <Box sx={{ p: '15px 18px' }}>
              <Typography sx={{ fontSize: 18, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.2 }}>{guide.city} <Box component="span" sx={{ fontSize: 12.5, fontWeight: 700, opacity: 0.85 }}>· {guide.airportCode} · {guide.country}</Box></Typography>
              <Typography sx={{ fontSize: 12.5, color: 'rgba(255,255,255,0.92)', mt: 0.4 }}>{guide.tagline}</Typography>
              <Box sx={{ display: 'flex', gap: 0.8, flexWrap: 'wrap', mt: 1.1 }}>
                <InfoChip icon="📅" label="Best time" value={guide.bestTime} />
                <InfoChip icon="🚕" value={guide.transfer} />
                <InfoChip icon="🍜" label="Try" value={(guide.foods || []).slice(0, 3).join(' · ')} />
              </Box>
            </Box>
          </Card>

          <Typography sx={{ fontSize: 13.5, fontWeight: 900, color: '#10254F', mb: 0.9 }}>🏨 Auto-suggested stays in {guide.city}</Typography>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(225px, 1fr))', gap: 1.2, mb: 1.8 }}>
            {(guide.hotels || []).map((h, idx) => {
              const colors = ['#2363EA', '#14B7A5', '#8C5BF4', '#F97216'];
              const c = colors[idx % colors.length];
              return (
                <Card key={h.id} sx={{ borderTop: `4px solid ${c}`, display: 'flex', flexDirection: 'column' }}>
                  <Box sx={{ p: 1.5, flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 0.8 }}>
                      <Typography sx={{ fontSize: 13.5, fontWeight: 900, color: '#10254F', lineHeight: 1.25 }}>{h.name}</Typography>
                      <Box component="span" sx={{ fontSize: 18 }}>{h.icon}</Box>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 0.6, flexWrap: 'wrap', mt: 0.6 }}>
                      <Chip label={h.tier} size="small" sx={{ height: 20, fontSize: 10, fontWeight: 800, bgcolor: `${c}1A`, color: c }} />
                      <Chip label={`★ ${h.rating}`} size="small" sx={{ height: 20, fontSize: 10, fontWeight: 800, bgcolor: '#FFF3D6', color: '#96620B' }} />
                    </Box>
                    <Typography sx={{ fontSize: 11.5, color: '#586B86', mt: 0.8 }}>📍 {h.area} · {h.distance}</Typography>
                    <Typography sx={{ fontSize: 11.5, color: '#586B86', mt: 0.35, lineHeight: 1.5 }}>{h.perks.join(' · ')}</Typography>
                    <Typography sx={{ fontSize: 11, color: '#6B7C93', mt: 0.35 }}>Best for: {h.bestFor}</Typography>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 'auto', pt: 1.1, gap: 1 }}>
                      <Typography sx={{ fontSize: 15, fontWeight: 900, color: c }}>{formatCurrency(h.nightlyUSD, 'USD')}<Box component="span" sx={{ fontSize: 10.5, fontWeight: 700, color: '#6B7C93' }}> /night</Box></Typography>
                      {onAdd && (
                        <Button size="small" variant={added[h.id] ? 'outlined' : 'contained'} color="secondary" disabled={Boolean(added[h.id]) || Boolean(adding[h.id])} onClick={() => handleAdd(h, 'hotel')} sx={{ minHeight: 28, py: 0.2, px: 1.1, fontSize: 11 }}>
                          {added[h.id] ? 'Added ✓' : adding[h.id] ? 'Adding…' : `+ ${addLabel}`}
                        </Button>
                      )}
                    </Box>
                  </Box>
                </Card>
              );
            })}
          </Box>

          <Typography sx={{ fontSize: 13.5, fontWeight: 900, color: '#10254F', mb: 0.9 }}>🗺️ Interesting areas & things to do in {guide.city}</Typography>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(225px, 1fr))', gap: 1.2 }}>
            {(guide.areas || []).map((a, idx) => {
              const colors = ['#0FBA82', '#F97216', '#8C5BF4', '#2363EA', '#14B7A5'];
              const c = colors[idx % colors.length];
              return (
                <Card key={a.id} sx={{ borderLeft: `4px solid ${c}` }}>
                  <Box sx={{ p: 1.5 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 0.6 }}>
                      <Typography sx={{ fontSize: 13.5, fontWeight: 900, color: '#10254F', lineHeight: 1.25 }}>{a.name}</Typography>
                      <Box component="span" sx={{ fontSize: 18 }}>{a.icon}</Box>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 0.6, flexWrap: 'wrap', mt: 0.6 }}>
                      <Chip label={a.type} size="small" sx={{ height: 20, fontSize: 10, fontWeight: 800, bgcolor: `${c}1A`, color: c }} />
                      <Chip label={`~${a.durationHours}h`} size="small" sx={{ height: 20, fontSize: 10, fontWeight: 800, bgcolor: '#EAF2FF', color: '#2363EA' }} />
                      <Chip label={a.entryUSD ? `~$${a.entryUSD}` : 'Free'} size="small" sx={{ height: 20, fontSize: 10, fontWeight: 800, bgcolor: a.entryUSD ? '#FFF0DC' : '#DCF7EA', color: a.entryUSD ? '#A15C07' : '#0F7A4F' }} />
                    </Box>
                    <Typography sx={{ fontSize: 11.5, color: '#586B86', mt: 0.7 }}>📍 {a.area} · best {a.bestTime.toLowerCase()}</Typography>
                    <Typography sx={{ fontSize: 11.5, color: '#586B86', mt: 0.35, lineHeight: 1.5 }}>{a.why}</Typography>
                    {onAdd && (
                      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
                        <Button size="small" variant={added[a.id] ? 'outlined' : 'contained'} disabled={Boolean(added[a.id]) || Boolean(adding[a.id])} onClick={() => handleAdd(a, 'area')} sx={{ minHeight: 28, py: 0.2, px: 1.1, fontSize: 11 }}>
                          {added[a.id] ? 'Added ✓' : adding[a.id] ? 'Adding…' : `+ ${addLabel}`}
                        </Button>
                      </Box>
                    )}
                  </Box>
                </Card>
              );
            })}
          </Box>

          {/* Transit layover guide */}
          {transitGuide && (
            <Box sx={{ mt: 2, p: 1.6, borderRadius: 3.5, border: '1px solid #FFD9AE', background: 'linear-gradient(135deg, #FFF4E6 0%, #FFFDF9 60%, #EFFBF8 100%)' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, flexWrap: 'wrap', mb: 0.8 }}>
                <Typography sx={{ fontSize: 15, fontWeight: 900, color: '#9A3B00' }}>🛫 Layover stay & explore — {transitGuide.city} ({transitGuide.airportCode})</Typography>
                <Chip label={`Layover ${transitGuide.layoverLabel}`} size="small" sx={{ bgcolor: '#F97216', color: '#fff', fontWeight: 800 }} />
                <Chip label={transitGuide.canLeaveAirport ? 'City visit possible on long layover' : 'Short layover — best to stay near the airport'} size="small" sx={{ bgcolor: '#fff', color: '#9A3B00', fontWeight: 700, border: '1px solid #FFD9AE' }} />
              </Box>
              <Alert severity={transitGuide.canLeaveAirport ? 'info' : 'warning'} sx={{ mb: 1.2, borderRadius: 2.5, py: 0.4 }}>
                {transitGuide.tips.map((t, i) => <Typography key={i} sx={{ fontSize: 12, lineHeight: 1.55 }}>• {t}</Typography>)}
              </Alert>

              <Typography sx={{ fontSize: 13, fontWeight: 900, color: '#10254F', mb: 0.7 }}>🛏️ Hotels & rest options near {transitGuide.airportCode}</Typography>
              <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(225px, 1fr))', gap: 1.1, mb: 1.4 }}>
                {(transitGuide.hotels || []).map((h, idx) => (
                  <Card key={h.id} sx={{ borderTop: `4px solid ${idx === 0 ? '#F97216' : idx === 1 ? '#8C5BF4' : '#2363EA'}` }}>
                    <Box sx={{ p: 1.4 }}>
                      <Typography sx={{ fontSize: 13, fontWeight: 900, color: '#10254F' }}>{h.icon} {h.name}</Typography>
                      <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mt: 0.5 }}>
                        <Chip label={h.tier} size="small" sx={{ height: 20, fontSize: 10, fontWeight: 800, bgcolor: '#E8F1FF', color: '#2363EA' }} />
                        <Chip label={`★ ${h.rating}`} size="small" sx={{ height: 20, fontSize: 10, fontWeight: 800, bgcolor: '#FFF3D6', color: '#96620B' }} />
                      </Box>
                      <Typography sx={{ fontSize: 11.5, color: '#586B86', mt: 0.6 }}>📍 {h.distance}</Typography>
                      <Typography sx={{ fontSize: 11.5, color: '#586B86', mt: 0.3 }}>{h.perks.join(' · ')}</Typography>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 0.9, gap: 0.8 }}>
                        <Typography sx={{ fontSize: 13, fontWeight: 900, color: '#D9650A' }}>
                          Day use from {formatCurrency(h.dayUseUSD, 'USD')}
                          <Box component="span" sx={{ display: 'block', fontSize: 10, color: '#6B7C93', fontWeight: 700 }}>Overnight {formatCurrency(h.nightlyUSD, 'USD')} /night</Box>
                        </Typography>
                        {onAdd && (
                          <Button size="small" variant={added[h.id] ? 'outlined' : 'contained'} color="secondary" disabled={Boolean(added[h.id]) || Boolean(adding[h.id])} onClick={() => handleAdd(h, 'transit-hotel', true)} sx={{ minHeight: 28, py: 0.2, px: 1.0, fontSize: 11 }}>
                            {added[h.id] ? 'Added ✓' : adding[h.id] ? 'Adding…' : '+ Layover stay'}
                          </Button>
                        )}
                      </Box>
                    </Box>
                  </Card>
                ))}
              </Box>

              <Typography sx={{ fontSize: 13, fontWeight: 900, color: '#10254F', mb: 0.7 }}>📸 Near the transit point — {transitGuide.city}</Typography>
              <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(225px, 1fr))', gap: 1.1 }}>
                {(transitGuide.areas || []).map((a) => (
                  <Card key={a.id} sx={{ borderLeft: '4px solid #14B7A5' }}>
                    <Box sx={{ p: 1.4 }}>
                      <Typography sx={{ fontSize: 13, fontWeight: 900, color: '#10254F' }}>{a.icon} {a.name}</Typography>
                      <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mt: 0.5 }}>
                        <Chip label={a.type} size="small" sx={{ height: 20, fontSize: 10, fontWeight: 800, bgcolor: '#E4F9F3', color: '#0F7A60' }} />
                        <Chip label={`~${a.durationHours}h · ${a.entryUSD ? `~$${a.entryUSD}` : 'Free'}`} size="small" sx={{ height: 20, fontSize: 10, fontWeight: 800, bgcolor: '#FFF0DC', color: '#A15C07' }} />
                      </Box>
                      <Typography sx={{ fontSize: 11.5, color: '#586B86', mt: 0.6 }}>📍 {a.area} · {a.why}</Typography>
                      <Typography sx={{ fontSize: 10.8, color: '#A15C07', mt: 0.35, fontWeight: 700 }}>{a.transitNote}</Typography>
                      {onAdd && (
                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 0.8 }}>
                          <Button size="small" variant={added[a.id] ? 'outlined' : 'contained'} disabled={Boolean(added[a.id]) || Boolean(adding[a.id])} onClick={() => handleAdd(a, 'transit-area', true)} sx={{ minHeight: 28, py: 0.2, px: 1.0, fontSize: 11 }}>
                            {added[a.id] ? 'Added ✓' : adding[a.id] ? 'Adding…' : '+ Layover area'}
                          </Button>
                        </Box>
                      )}
                    </Box>
                  </Card>
                ))}
              </Box>
              <Typography sx={{ fontSize: 10.5, color: '#8A6A45', mt: 1.1 }}>{transitGuide.note}</Typography>
            </Box>
          )}

          <Typography sx={{ fontSize: 10.5, color: '#8494AA', mt: 1.1 }}>{guide.note}</Typography>
        </Box>
      )}
    </Box>
  );
}
