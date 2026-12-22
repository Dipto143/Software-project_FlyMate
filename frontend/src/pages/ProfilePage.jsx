import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Avatar, Box, Button, Card, Chip, MenuItem, TextField, Typography } from '@mui/material';
import api, { getApiError } from '../api/client.js';
import { useAuth } from '../contexts/AuthContext.jsx';
import { PageHeader, LoadingBox } from '../components/UI.jsx';
import { formatDate } from '../utils/format.js';
import { fileToSquareDataUrl, getAvatar, saveAvatar } from '../utils/avatar.js';

const LANGUAGES = [
  { value: 'en', label: 'English', native: 'English' },
  { value: 'bn', label: 'Bangla', native: 'বাংলা' },
  { value: 'hi', label: 'Hindi', native: 'हिन्दी' },
  { value: 'zh', label: 'Chinese', native: '中文' },
  { value: 'ja', label: 'Japanese', native: '日本語' },
  { value: 'ar', label: 'Arabic', native: 'العربية' },
];

const COUNTRIES = [
  { value: 'BD', label: 'Bangladesh', flag: '🇧🇩', dial: '+880' },
  { value: 'CN', label: 'China', flag: '🇨🇳', dial: '+86' },
  { value: 'IN', label: 'India', flag: '🇮🇳', dial: '+91' },
  { value: 'US', label: 'United States', flag: '🇺🇸', dial: '+1' },
  { value: 'GB', label: 'United Kingdom', flag: '🇬🇧', dial: '+44' },
  { value: 'SG', label: 'Singapore', flag: '🇸🇬', dial: '+65' },
  { value: 'AE', label: 'United Arab Emirates', flag: '🇦🇪', dial: '+971' },
  { value: 'MY', label: 'Malaysia', flag: '🇲🇾', dial: '+60' },
  { value: 'TH', label: 'Thailand', flag: '🇹🇭', dial: '+66' },
  { value: 'JP', label: 'Japan', flag: '🇯🇵', dial: '+81' },
];

const CURRENCIES = [
  { value: 'USD', label: 'US Dollar', symbol: '$' },
  { value: 'BDT', label: 'Bangladeshi Taka', symbol: '৳' },
  { value: 'CNY', label: 'Chinese Yuan', symbol: '¥' },
  { value: 'INR', label: 'Indian Rupee', symbol: '₹' },
  { value: 'EUR', label: 'Euro', symbol: '€' },
  { value: 'GBP', label: 'British Pound', symbol: '£' },
  { value: 'SGD', label: 'Singapore Dollar', symbol: 'S$' },
  { value: 'AED', label: 'UAE Dirham', symbol: 'د.إ' },
  { value: 'MYR', label: 'Malaysian Ringgit', symbol: 'RM' },
  { value: 'THB', label: 'Thai Baht', symbol: '฿' },
  { value: 'JPY', label: 'Japanese Yen', symbol: '¥' },
];

const DEFAULT_SETTINGS = { language: 'en', country: 'BD', currency: 'USD' };
const SETTINGS_KEY = (userId) => `flymate_settings_${userId || 'guest'}`;

function loadSettings(userId) {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY(userId));
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      language: LANGUAGES.some((l) => l.value === parsed.language) ? parsed.language : DEFAULT_SETTINGS.language,
      country: COUNTRIES.some((c) => c.value === parsed.country) ? parsed.country : DEFAULT_SETTINGS.country,
      currency: CURRENCIES.some((c) => c.value === parsed.currency) ? parsed.currency : DEFAULT_SETTINGS.currency,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

const settingRowSx = {
  display: 'flex', alignItems: 'center', gap: 1.6, flexWrap: 'wrap',
  p: '13px 16px', borderRadius: 3,
  background: 'linear-gradient(135deg, #F5F9FF 0%, #FFFFFF 55%, #F3FCFA 100%)',
  border: '1px solid #D9E4F5',
};

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [profile, setProfile] = useState(user);
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '' });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [settings, setSettings] = useState(() => loadSettings(user?.id));
  const [savedSettings, setSavedSettings] = useState(() => loadSettings(user?.id));
  const [settingsMsg, setSettingsMsg] = useState('');
  const [settingsErr, setSettingsErr] = useState('');
  const [avatar, setAvatar] = useState(() => getAvatar(user?.id));
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [avatarMsg, setAvatarMsg] = useState('');
  const [avatarErr, setAvatarErr] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get('/profile');
        setProfile(data.user);
        setForm({ name: data.user.name, email: data.user.email });
        const stored = loadSettings(data.user.id);
        setSettings(stored);
        setSavedSettings(stored);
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

  const settingsDirty = useMemo(
    () => settings.language !== savedSettings.language || settings.country !== savedSettings.country || settings.currency !== savedSettings.currency,
    [settings, savedSettings]
  );

  const saveSettings = () => {
    setSettingsErr('');
    try {
      localStorage.setItem(SETTINGS_KEY(profile?.id), JSON.stringify(settings));
      setSavedSettings(settings);
      setSettingsMsg('Settings saved. Your language, country/region and currency preferences are stored for this account on this device.');
    } catch {
      setSettingsErr('Could not save settings in this browser (local storage unavailable).');
    }
  };

  const resetSettings = () => {
    setSettings(DEFAULT_SETTINGS);
    setSettingsErr('');
    setSettingsMsg('Settings reset to defaults — click “Save settings” to keep them.');
  };

  const handlePhotoPick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setAvatarMsg(''); setAvatarErr('');
    if (!/^image\/(png|jpeg|jpg|webp|gif)$/i.test(file.type)) {
      setAvatarErr('Please choose an image file (JPG, PNG, WebP or GIF).');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setAvatarErr('Photo is too large. Maximum size is 3 MB.');
      return;
    }
    setAvatarBusy(true);
    try {
      const dataUrl = await fileToSquareDataUrl(file, 256);
      saveAvatar(profile?.id || user?.id, dataUrl);
      setAvatar(dataUrl);
      setAvatarMsg('Profile photo updated. It is stored for this account on this device.');
    } catch (err) {
      setAvatarErr(err?.message || 'Could not process the selected photo.');
    } finally {
      setAvatarBusy(false);
    }
  };

  const removePhoto = () => {
    setAvatarMsg(''); setAvatarErr('');
    try {
      saveAvatar(profile?.id || user?.id, '');
      setAvatar('');
      setAvatarMsg('Profile photo removed — showing your initials again.');
    } catch (err) {
      setAvatarErr(err?.message || 'Could not remove the photo.');
    }
  };

  if (loading) return <LoadingBox label="Loading profile…" />;
  const initials = (profile?.name || 'FM').split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();
  const selectedCountry = COUNTRIES.find((c) => c.value === savedSettings.country);
  const selectedCurrency = CURRENCIES.find((c) => c.value === savedSettings.currency);
  const selectedLanguage = LANGUAGES.find((l) => l.value === savedSettings.language);

  return (
    <Box>
      <PageHeader title="My profile" subtitle="View and update your personal account information, settings and preferences" />
      {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 3 }}>{error}</Alert>}
      {message && <Alert severity="success" onClose={() => setMessage('')} sx={{ mb: 2, borderRadius: 3 }}>{message}</Alert>}

      <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(250px, 285px) minmax(0, 1fr)', gap: 2, alignItems: 'start' }}>
        <Card sx={{ textAlign: 'center', pt: 3.5, pb: 2.5, px: 2.5 }}>
          {/* Profile photo upload */}
          <Box sx={{ position: 'relative', width: 88, mx: 'auto', mb: 1.5 }}>
            <Box
              onClick={() => !avatarBusy && fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              aria-label="Change profile photo"
              title="Click to upload a profile photo"
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!avatarBusy) fileInputRef.current?.click(); } }}
              sx={{ width: 88, height: 88, borderRadius: '50%', cursor: avatarBusy ? 'wait' : 'pointer', display: 'inline-flex', p: '3px', background: 'linear-gradient(135deg, #2363EA, #14B7A5, #8C5BF4)', boxShadow: '0 8px 22px rgba(35,99,234,0.30)', transition: 'transform .15s ease', '&:hover': { transform: 'scale(1.03)' } }}
            >
              <Avatar
                src={avatar || undefined}
                imgProps={{ alt: avatar ? `${profile?.name || 'User'} profile photo` : undefined }}
                sx={{ width: 82, height: 82, fontSize: 27, fontWeight: 800, bgcolor: '#FFFFFF', color: '#2363EA', border: '2px solid #FFFFFF', '& img': { objectFit: 'cover' } }}
              >
                {initials}
              </Avatar>
            </Box>
            <Box
              onClick={() => !avatarBusy && fileInputRef.current?.click()}
              sx={{ position: 'absolute', right: -2, bottom: 0, width: 30, height: 30, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, cursor: 'pointer', background: 'linear-gradient(135deg, #F97216, #E8590C)', color: '#FFFFFF', border: '2px solid #FFFFFF', boxShadow: '0 4px 10px rgba(249,114,22,0.40)' }}
              title="Upload photo"
            >
              📷
            </Box>
            <input ref={fileInputRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden onChange={handlePhotoPick} aria-label="Upload profile photo" />
          </Box>

          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.8, flexWrap: 'wrap', mb: 1.4 }}>
            <Button size="small" variant="contained" disabled={avatarBusy} onClick={() => fileInputRef.current?.click()} sx={{ minHeight: 30, py: 0.4, px: 1.6, fontSize: 11.5, borderRadius: 2.5 }}>
              {avatarBusy ? 'Processing…' : avatar ? 'Change photo' : 'Upload photo'}
            </Button>
            {avatar && (
              <Button size="small" variant="outlined" color="error" disabled={avatarBusy} onClick={removePhoto} sx={{ minHeight: 30, py: 0.4, px: 1.4, fontSize: 11.5, borderRadius: 2.5 }}>
                Remove
              </Button>
            )}
          </Box>
          <Typography sx={{ fontSize: 10.5, color: '#8A9BB2', mb: 1.4 }}>JPG, PNG, WebP or GIF · up to 3 MB</Typography>
          {avatarErr && <Alert severity="error" onClose={() => setAvatarErr('')} sx={{ mb: 1.4, textAlign: 'left', borderRadius: 2.5, fontSize: 12 }}>{avatarErr}</Alert>}
          {avatarMsg && <Alert severity="success" onClose={() => setAvatarMsg('')} sx={{ mb: 1.4, textAlign: 'left', borderRadius: 2.5, fontSize: 12 }}>{avatarMsg}</Alert>}

          <Typography sx={{ fontSize: 18, fontWeight: 800, color: '#10254F' }}>{profile?.name}</Typography>
          <Typography sx={{ fontSize: 12.5, color: '#64748B', mt: 0.4, mb: 1.5 }}>{profile?.email}</Typography>
          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1 }}>
            <Chip label={profile?.role === 'admin' ? 'Administrator' : 'Traveler'} size="small" sx={{ bgcolor: '#E6F0FF', color: '#1F4E9C' }} />
            <Chip label={`Status: ${profile?.status === 'active' ? 'Active' : 'Blocked'}`} size="small" sx={{ bgcolor: profile?.status === 'active' ? '#DCF7EA' : '#FEE2E2', color: profile?.status === 'active' ? '#0F7A4F' : '#991B1B' }} />
          </Box>
          <Box sx={{ borderTop: '1px solid #E6EEF9', mt: 2.2, pt: 1.8, textAlign: 'left' }}>
            <Typography sx={{ fontSize: 12, color: '#64748B', mb: 0.6 }}>Account ID · #{profile?.id}</Typography>
            <Typography sx={{ fontSize: 12, color: '#64748B', mb: 0.6 }}>Member since · {formatDate(profile?.createdAt)}</Typography>
            <Typography sx={{ fontSize: 12, color: '#64748B' }}>Saved preference · {selectedCountry?.flag} {selectedCountry?.label} · {selectedLanguage?.native} · {selectedCurrency?.value} ({selectedCurrency?.symbol})</Typography>
          </Box>
        </Card>

        <Card sx={{ p: 2.8 }}>
          <Typography sx={{ fontSize: 15, fontWeight: 800, color: '#10254F' }}>Profile information</Typography>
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

        {/* Settings section: Language · Country or Region · Currency */}
        <Card sx={{ gridColumn: '1 / -1', p: 2.8, borderTop: '5px solid #14B7A5' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2, mb: 0.4 }}>
            <Box sx={{ width: 32, height: 32, borderRadius: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 17, background: 'linear-gradient(135deg, #DCE9FF, #D8F7F1)' }}>⚙️</Box>
            <Typography sx={{ fontSize: 17, fontWeight: 900, color: '#10254F' }}>Settings</Typography>
          </Box>
          <Typography sx={{ fontSize: 12, color: '#64748B', mb: 2 }}>
            Choose your preferred language, country or region and display currency. Preferences are saved per account for this device.
          </Typography>

          {settingsErr && <Alert severity="error" sx={{ mb: 1.8, borderRadius: 2.5 }}>{settingsErr}</Alert>}
          {settingsMsg && <Alert severity="success" onClose={() => setSettingsMsg('')} sx={{ mb: 1.8, borderRadius: 2.5 }}>{settingsMsg}</Alert>}

          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 3.2 }}>
            <Box className="setting-row" sx={settingRowSx}>
              <Box sx={{ width: 38, height: 38, borderRadius: 2.5, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 19, bgcolor: '#DCE9FF', flexShrink: 0 }}>🌐</Box>
              <Box sx={{ flex: '1 1 130px', minWidth: 0 }}>
                <Typography sx={{ fontSize: 14.5, fontWeight: 800, color: '#10254F' }}>Language</Typography>
                <Typography sx={{ fontSize: 11.5, color: '#64748B' }}>Interface language preference</Typography>
              </Box>
              <TextField
                select
                label="Language"
                value={settings.language}
                onChange={(e) => { setSettings({ ...settings, language: e.target.value }); setSettingsMsg(''); }}
                sx={{ flex: '1 1 170px', minWidth: 150 }}
                inputProps={{ 'aria-label': 'Language' }}
              >
                {LANGUAGES.map((l) => (
                  <MenuItem key={l.value} value={l.value}>{l.native}{l.native !== l.label ? ` · ${l.label}` : ''}</MenuItem>
                ))}
              </TextField>
            </Box>

            <Box className="setting-row" sx={settingRowSx}>
              <Box sx={{ width: 38, height: 38, borderRadius: 2.5, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 19, bgcolor: '#D8F7F1', flexShrink: 0 }}>📍</Box>
              <Box sx={{ flex: '1 1 130px', minWidth: 0 }}>
                <Typography sx={{ fontSize: 14.5, fontWeight: 800, color: '#10254F' }}>Country or Region</Typography>
                <Typography sx={{ fontSize: 11.5, color: '#64748B' }}>Used for regional preferences</Typography>
              </Box>
              <TextField
                select
                label="Country or Region"
                value={settings.country}
                onChange={(e) => { setSettings({ ...settings, country: e.target.value }); setSettingsMsg(''); }}
                sx={{ flex: '1 1 190px', minWidth: 170 }}
                inputProps={{ 'aria-label': 'Country or Region' }}
              >
                {COUNTRIES.map((c) => (
                  <MenuItem key={c.value} value={c.value}>{c.flag} {c.label} ({c.dial})</MenuItem>
                ))}
              </TextField>
            </Box>

            <Box className="setting-row" sx={settingRowSx}>
              <Box sx={{ width: 38, height: 38, borderRadius: 2.5, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 19, bgcolor: '#EFE6FF', flexShrink: 0 }}>💱</Box>
              <Box sx={{ flex: '1 1 130px', minWidth: 0 }}>
                <Typography sx={{ fontSize: 14.5, fontWeight: 800, color: '#10254F' }}>Currency</Typography>
                <Typography sx={{ fontSize: 11.5, color: '#64748B' }}>Preferred display currency</Typography>
              </Box>
              <TextField
                select
                label="Currency"
                value={settings.currency}
                onChange={(e) => { setSettings({ ...settings, currency: e.target.value }); setSettingsMsg(''); }}
                sx={{ flex: '1 1 190px', minWidth: 170 }}
                inputProps={{ 'aria-label': 'Currency' }}
              >
                {CURRENCIES.map((c) => (
                  <MenuItem key={c.value} value={c.value}>{c.value} ({c.symbol}) · {c.label}</MenuItem>
                ))}
              </TextField>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', gap: 1.2, mt: 2.2, flexWrap: 'wrap', alignItems: 'center' }}>
            <Button variant="contained" onClick={saveSettings} disabled={!settingsDirty}>Save settings</Button>
            <Button variant="outlined" onClick={resetSettings} disabled={busy}>Reset to defaults</Button>
            {settingsDirty && <Chip label="Unsaved changes" size="small" sx={{ bgcolor: '#FFF0DC', color: '#A15C07', fontWeight: 800 }} />}
          </Box>
          <Typography sx={{ fontSize: 11, color: '#94A3B8', mt: 1.8 }}>
            Note: demo flight fares keep their original sample currency ({selectedCurrency?.value}); interface language switching is stored as a preference only.
          </Typography>
        </Card>
      </Box>
    </Box>
  );
}
