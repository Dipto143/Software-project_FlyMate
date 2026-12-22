import { Outlet, NavLink, useNavigate, useLocation, Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import {
  AppBar, Avatar, Box, Button, Chip, Divider, Drawer, List, ListItemButton,
  ListItemIcon, ListItemText, Toolbar, Typography,
} from '@mui/material';
import { useAuth } from '../contexts/AuthContext.jsx';
import ThemeModeSwitch from './ThemeModeSwitch.jsx';
import { AVATAR_EVENT, getAvatar } from '../utils/avatar.js';

const TRAVELER_NAV = [
  { to: '/home', label: 'Home', icon: '🏠', end: true },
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
  const [avatar, setAvatar] = useState(() => getAvatar(user?.id));

  useEffect(() => {
    const refresh = () => setAvatar(getAvatar(user?.id));
    refresh();
    window.addEventListener(AVATAR_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(AVATAR_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, [user?.id]);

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
      <AppBar position="sticky" elevation={0} sx={{ background: 'linear-gradient(90deg, #10254F 0%, #2363EA 38%, #14B7A5 72%, #8C5BF4 100%)', color: '#fff', boxShadow: '0 8px 24px rgba(35,99,234,0.28)' }}>
        <Toolbar sx={{ minHeight: 64, px: 3, gap: 2 }}>
          <Link to={isAdmin ? '/admin' : '/home'} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Box sx={{ width: 34, height: 34, borderRadius: 2.5, background: 'linear-gradient(135deg, #F97216, #FFD166)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, boxShadow: '0 4px 10px rgba(0,0,0,0.2)' }}>✈️</Box>
            <Typography component="span" sx={{ fontSize: 25, fontWeight: 900, letterSpacing: '-0.4px', color: '#FFFFFF' }}>
              FlyMate
            </Typography>
          </Link>
          <Box sx={{ flexGrow: 1 }} />
          <ThemeModeSwitch />
          <Chip label="Demo data" size="small" sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.35)', fontWeight: 700 }} />
          <Chip label={isAdmin ? 'Administrator' : 'Traveler'} size="small" sx={{ bgcolor: isAdmin ? 'rgba(140,91,244,0.42)' : 'rgba(249,114,22,0.38)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.4)', fontWeight: 700 }} />
          <Avatar src={avatar || undefined} imgProps={{ alt: user?.name || 'Profile photo' }} sx={{ width: 34, height: 34, fontSize: 12, fontWeight: 800, background: 'linear-gradient(135deg, #F97216, #8C5BF4)', border: '2px solid rgba(255,255,255,0.75)', '& img': { objectFit: 'cover' } }}>
            {initials}
          </Avatar>
          <Button size="small" variant="outlined" color="inherit" onClick={handleLogout} sx={{ borderColor: 'rgba(255,255,255,0.78)', color: '#FFFFFF', background: 'rgba(255,255,255,0.12)', '&:hover': { borderColor: '#FFFFFF', bgcolor: 'rgba(255,255,255,0.24)' } }}>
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
              borderRight: 'none', background: 'linear-gradient(180deg, #10254F 0%, #173A8A 48%, #2350B8 78%, #1B8A8A 100%)', color: '#FFFFFF', px: 1.5, py: 2,
              boxShadow: '4px 0 20px rgba(16,37,79,0.18)',
            },
          }}
        >
          <Typography sx={{ fontSize: 10.5, fontWeight: 800, letterSpacing: '.1em', color: 'rgba(255,255,255,0.65)', px: 1.6, mb: 1.2 }}>
            {isAdmin ? 'ADMINISTRATION' : 'TRAVELER'}
          </Typography>
          <List disablePadding>
            {navItems.map((item) => (
              <ListItemButton
                key={item.to}
                component={NavLink}
                to={item.to}
                className={isActive(item) ? 'side-active' : ''}
                sx={{ borderRadius: 2.5, mb: 0.6, py: 1.15, color: 'rgba(255,255,255,0.9)', '&:hover': { bgcolor: 'rgba(255,255,255,0.12)' } }}
              >
                <ListItemIcon sx={{ minWidth: 34, fontSize: 18, color: '#7DE8DF' }}>{item.icon}</ListItemIcon>
                <ListItemText primary={item.label} primaryTypographyProps={{ fontSize: 13.5, fontWeight: isActive(item) ? 800 : 500, color: isActive(item) ? '#10254F' : 'rgba(255,255,255,0.92)' }} />
              </ListItemButton>
            ))}
          </List>
          <Box sx={{ flexGrow: 1 }} />
          <Divider sx={{ my: 2, borderColor: 'rgba(255,255,255,0.18)' }} />
          <Box sx={{ px: 1.6, pb: 1 }}>
            <Typography sx={{ fontSize: 11, color: 'rgba(255,255,255,0.65)', lineHeight: 1.5 }}>
              T-15 Flight & Travel Planning Assistant · Group 17
            </Typography>
          </Box>
        </Drawer>

        <Box component="main" className="app-main" sx={{ flex: 1, p: 3, minWidth: 0 }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
