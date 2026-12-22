import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Button, Card, Chip, Typography } from '@mui/material';
import api from '../api/client.js';
import { useAuth } from '../contexts/AuthContext.jsx';
import { formatCurrency, formatDate } from '../utils/format.js';

const FEATURES = [
  { icon: '✈️', title: 'Search Flights', text: 'Search demo flights by route & date, compare fares and book.', to: '/flights', color: '#2363EA', tint: '#DCE9FF' },
  { icon: '🔖', title: 'Saved Flights', text: 'Keep your favourite flight options together for later.', to: '/saved', color: '#14B7A5', tint: '#D5F7F2' },
  { icon: '🎫', title: 'My Bookings', text: 'View demo bookings, mock payments, refunds and flight changes.', to: '/bookings', color: '#8C5BF4', tint: '#EADFFF' },
  { icon: '🧳', title: 'Trips & Itinerary', text: 'Plan trips day-by-day with activities and budget tracking.', to: '/trips', color: '#F97216', tint: '#FFE6D0' },
  { icon: '💸', title: 'Expenses & Budget', text: 'Record trip expenses and see your remaining budget automatically.', to: '/trips', color: '#0FBA82', tint: '#D5F8EA' },
  { icon: '📜', title: 'Help & Policies', text: 'Read refund, flight-change, baggage, payment and privacy policies.', to: '/policies', color: '#EF4444', tint: '#FFDCDC' },
];

export default function TravelerHomePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [deals, setDeals] = useState([]);

  useEffect(() => {
    let active = true;
    api.get('/flights/deals').then(({ data }) => { if (active) setDeals(data.data || []); }).catch(() => {});
    return () => { active = false; };
  }, []);

  const searchDeal = (deal) => {
    sessionStorage.setItem('flymate_quick_search', JSON.stringify({
      origin: deal.origin.iataCode, destination: deal.destination.iataCode, date: deal.sampleDate,
    }));
    navigate('/flights');
  };

  return (
    <Box>
      {/* Traveler homepage hero */}
      <Card className="travel-hero-card" sx={{ mb: 2.4, position: 'relative', overflow: 'hidden', border: 'none', borderRadius: 4, background: 'linear-gradient(115deg, #10254F 0%, #2363EA 46%, #14B7A5 78%, #8C5BF4 100%)', boxShadow: '0 16px 36px rgba(35,99,234,0.28)' }}>
        <Box sx={{ position: 'absolute', right: -40, top: -70, width: 230, height: 230, borderRadius: '50%', background: 'rgba(255,255,255,0.10)' }} />
        <Box sx={{ position: 'absolute', left: '42%', bottom: -90, width: 200, height: 200, borderRadius: '50%', background: 'rgba(255,255,255,0.08)' }} />
        <Box sx={{ position: 'relative', display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 2, p: '20px 26px' }}>
          <Box sx={{ flex: '1 1 360px', minWidth: 0 }}>
            <Chip label="FLYMATE · YOUR TRAVEL ASSISTANT" size="small" sx={{ bgcolor: 'rgba(255,255,255,0.20)', color: '#FFFFFF', fontWeight: 800, border: '1px solid rgba(255,255,255,0.35)', letterSpacing: '.05em' }} />
            <Typography component="h2" sx={{ fontSize: 31, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.12, mt: 1.1, letterSpacing: '-0.3px' }}>
              Book Your <Box component="span" sx={{ color: '#FFE3C2' }}>Travel Assistant</Box>
            </Typography>
            <Typography sx={{ fontSize: 13.2, color: 'rgba(255,255,255,0.92)', mt: 0.9, lineHeight: 1.6, maxWidth: 545 }}>
              Welcome back, <b>{user?.name || 'Traveler'}</b>! Search demo flights, compare fares side by side, save favourites and plan your whole journey — all in one colourful travel workspace.
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 1.8 }}>
              <Button size="small" variant="contained" color="secondary" onClick={() => navigate('/flights')}>Search Flights</Button>
              <Button size="small" variant="outlined" onClick={() => navigate('/bookings')} sx={{ borderColor: 'rgba(255,255,255,0.72)', color: '#FFFFFF', background: 'rgba(255,255,255,0.12)', '&:hover': { borderColor: '#FFFFFF', background: 'rgba(255,255,255,0.22)' } }}>My Bookings</Button>
              <Button size="small" variant="text" onClick={() => navigate('/trips')} sx={{ color: '#FFE3C2', fontWeight: 800 }}>Trips &amp; Itinerary →</Button>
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

      {/* Quick feature cards */}
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 1.6, mb: 2.4 }}>
        {FEATURES.map((f) => (
          <Card
            key={f.title}
            onClick={() => navigate(f.to)}
            className="card-hover"
            sx={{ cursor: 'pointer', border: '1px solid #D9E4F5', borderTop: `5px solid ${f.color}`, background: `linear-gradient(135deg, ${f.tint} 0%, #FFFFFF 78%)`, boxShadow: '0 8px 20px rgba(16,37,79,0.08)' }}
          >
            <Box sx={{ p: 1.9 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                <Box sx={{ width: 42, height: 42, borderRadius: 2.5, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 21, bgcolor: '#FFFFFF', boxShadow: `0 4px 10px ${f.color}33`, border: `1px solid ${f.color}33` }}>{f.icon}</Box>
                <Typography sx={{ fontSize: 12, fontWeight: 900, color: f.color }}>Open →</Typography>
              </Box>
              <Typography sx={{ fontSize: 15, fontWeight: 900, color: '#10254F' }}>{f.title}</Typography>
              <Typography sx={{ fontSize: 12, color: '#586B86', mt: 0.4, lineHeight: 1.5 }}>{f.text}</Typography>
            </Box>
          </Card>
        ))}
      </Box>

      {/* Popular deals */}
      {deals.length > 0 && (
        <Box sx={{ mb: 1 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1, mb: 1.4 }}>
            <Box>
              <Typography sx={{ fontSize: 18, fontWeight: 900, color: '#10254F' }}>🔥 Popular flight deals</Typography>
              <Typography sx={{ fontSize: 12, color: '#586B86' }}>Handpicked demo routes with their lowest sample fares</Typography>
            </Box>
            <Button size="small" variant="outlined" onClick={() => navigate('/flights')}>View all flights →</Button>
          </Box>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 1.5 }}>
            {deals.slice(0, 3).map((deal, idx) => {
              const accents = ['#2363EA', '#14B7A5', '#F97216'];
              const color = accents[idx % accents.length];
              return (
                <Card key={`${deal.origin.iataCode}-${deal.destination.iataCode}-${idx}`} onClick={() => searchDeal(deal)} className="card-hover" sx={{ cursor: 'pointer', borderTop: `5px solid ${color}`, background: 'linear-gradient(135deg,#FFFFFF 0%,#F4F8FF 100%)' }}>
                  <Box sx={{ p: 1.8 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.6 }}>
                      <Chip label="Demo deal" size="small" sx={{ bgcolor: '#E7EFFF', color: '#2363EA', fontWeight: 800, fontSize: 10.5 }} />
                      <Typography sx={{ fontSize: 11, color: '#586B86' }}>{deal.flightCount} flight(s)</Typography>
                    </Box>
                    <Typography sx={{ fontSize: 16, fontWeight: 900, color: '#10254F' }}>
                      {deal.origin.city} ({deal.origin.iataCode}) → {deal.destination.city} ({deal.destination.iataCode})
                    </Typography>
                    <Typography sx={{ fontSize: 11.5, color: '#586B86', mt: 0.3 }}>Earliest demo date {formatDate(deal.sampleDate)}</Typography>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mt: 1.2 }}>
                      <Box>
                        <Typography sx={{ fontSize: 10.5, fontWeight: 800, color: '#586B86', textTransform: 'uppercase' }}>From</Typography>
                        <Typography sx={{ fontSize: 22, fontWeight: 900, color }}>{formatCurrency(deal.lowestFare, deal.currency)}</Typography>
                      </Box>
                      <Button size="small" variant="contained" color="secondary">Search route</Button>
                    </Box>
                  </Box>
                </Card>
              );
            })}
          </Box>
        </Box>
      )}

      <Typography sx={{ fontSize: 11.5, color: '#6B7C93', mt: 1.6 }}>
        All flights, fares, deals, bookings and payments shown here are demonstration data — not live availability or real charges.
      </Typography>
    </Box>
  );
}
