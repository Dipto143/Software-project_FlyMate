import { Outlet, NavLink, useNavigate, useLocation, Link } from 'react-router-dom';
import {
  AppBar, Avatar, Box, Button, Chip, Divider, Drawer, List, ListItemButton,
  ListItemIcon, ListItemText, Toolbar, Typography,
} from '@mui/material';
import { useAuth } from '../contexts/AuthContext.jsx';

const TRAVELER_NAV = [
  { to: '/flights', label: 'Search Flights', icon: '✈️' },
  { to: '/saved', label: 'Saved Flights', icon: '🔖' },
  { to: '/bookings', label: 'My Bookings', icon: '🎫' },
  { to: '/trips', label: 'Trips & Itinerary', icon: '🧳' },
  { to: '/profile', label: 'My Profile', icon: '👤' },
  { to: '/policies', label: 'Help & Policies', icon: '📜' },
];

const ADMIN_NAV = [
  { to: '/admin', label: 'Dashboard', icon: '📊', end: true },
  { to: '/admin/flights', label: 'Manage Flights', icon: '🛫' },
  { to: '/admin/catalogue', label: 'Airlines & Airports', icon: '🏢' },
  { to: '/admin/users', label: 'Users', icon: '👥' },
  { to: '/policies', label: 'Help & Policies', icon: '📜' },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isAdmin = user?.role === 'admin';
  const navItems = isAdmin ? ADMIN_NAV : TRAVELER_NAV;
  const initials = (user?.name || 'FM').split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const isActive = (item) => {
    if (item.end) return location.pathname === item.to;
    if (item.to === '/trips') return location.pathname.startsWith('/trips');
    return location.pathname === item.to || location.pathname.startsWith(`${item.to}/`);
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <AppBar position="sticky" elevation={0} sx={{ bgcolor: 'rgba(255,255,255,0.94)', backdropFilter: 'blur(10px)', borderBottom: '1px solid #D9E6F7', boxShadow: '0 4px 18px rgba(46,105,180,0.06)', color: 'text.primary' }}>
        <Toolbar sx={{ minHeight: 64, px: 3, gap: 2 }}>
          <Link to={isAdmin ? '/admin' : '/flights'} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <Typography component="span" className="brand-gradient" sx={{ fontSize: 25, fontWeight: 900, letterSpacing: '-0.4px' }}>
              FlyMate
            </Typography>
          </Link>
          <Box sx={{ flexGrow: 1 }} />
          <Chip label="Demo data" size="small" sx={{ bgcolor: '#E6F0FF', color: '#1F4E9C' }} />
          <Chip label={isAdmin ? 'Administrator' : 'Traveler'} size="small" sx={{ bgcolor: isAdmin ? '#E6F9FF' : '#DCF7EA', color: isAdmin ? '#0E7490' : '#0F7A4F' }} />
          <Avatar sx={{ width: 34, height: 34, fontSize: 12, fontWeight: 800, background: 'linear-gradient(135deg, #287DFA, #00A8E8)' }}>
            {initials}
          </Avatar>
          <Button size="small" variant="outlined" onClick={handleLogout} sx={{ borderColor: '#C7D5EA', color: '#475569' }}>
            Logout
          </Button>
        </Toolbar>
      </AppBar>

      <Box sx={{ display: 'flex', flex: 1, minHeight: 'calc(100vh - 64px)' }}>
        <Drawer
          variant="permanent"
          sx={{
            width: 220,
            flexShrink: 0,
            '& .MuiDrawer-paper': {
              width: 220, boxSizing: 'border-box', position: 'sticky', top: 64, height: 'calc(100vh - 64px)',
              borderRight: '1px solid #D9E6F7', background: 'linear-gradient(180deg, #FFFFFF 0%, #F7FAFF 100%)', px: 1.5, py: 2,
            },
          }}
        >
          <Typography sx={{ fontSize: 10.5, fontWeight: 800, letterSpacing: '.08em', color: '#94A3B8', px: 1.5, mb: 1 }}>
            {isAdmin ? 'ADMINISTRATION' : 'TRAVELER'}
          </Typography>
          <List disablePadding>
            {navItems.map((item) => (
              <ListItemButton
                key={item.to}
                component={NavLink}
                to={item.to}
                className={isActive(item) ? 'side-active' : ''}
                sx={{ borderRadius: 2.5, mb: 0.5, py: 1.1, color: '#334155' }}
              >
                <ListItemIcon sx={{ minWidth: 34, fontSize: 17, color: '#64748B' }}>{item.icon}</ListItemIcon>
                <ListItemText primary={item.label} primaryTypographyProps={{ fontSize: 13.5, fontWeight: isActive(item) ? 700 : 500 }} />
              </ListItemButton>
            ))}
          </List>
          <Box sx={{ flexGrow: 1 }} />
          <Divider sx={{ my: 2 }} />
          <Box sx={{ px: 1.5, pb: 1 }}>
            <Typography sx={{ fontSize: 11, color: '#94A3B8', lineHeight: 1.5 }}>
              T-15 Flight & Travel Planning Assistant · Group 17
            </Typography>
          </Box>
        </Drawer>

        <Box component="main" sx={{ flex: 1, p: 3, minWidth: 0 }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
