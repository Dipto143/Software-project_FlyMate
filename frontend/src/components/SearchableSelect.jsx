import { useMemo, useRef, useState } from 'react';
import {
  Box, ClickAwayListener, InputAdornment, List, ListItemButton, ListItemText, Paper,
  Popper, TextField, Typography,
} from '@mui/material';

export default function AirportAutocomplete({ label, airports = [], value, onChange, required = false }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const anchorRef = useRef(null);
  const selected = airports.find((a) => a.iataCode === value) || null;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return airports;
    const qTokens = q.split(/\s+/);
    return airports.filter((a) => {
      const words = `${a.city} ${a.iataCode} ${a.name || ''} ${a.country || ''}`.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
      return qTokens.every((qt) => words.some((w) => w.startsWith(qt)));
    });
  }, [airports, query]);

  const openMenu = () => {
    setQuery('');
    setOpen(true);
  };
  const closeMenu = () => {
    setOpen(false);
    setQuery('');
  };
  const selectAirport = (airport) => {
    onChange(airport.iataCode);
    closeMenu();
  };

  return (
    <>
      <Box
        ref={anchorRef}
        onClick={openMenu}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openMenu(); } }}
        sx={{ cursor: 'pointer', minWidth: 0 }}
      >
        <TextField
          label={label}
          value={selected ? `${selected.city} (${selected.iataCode})` : ''}
          placeholder="Select airport"
          required={required}
          fullWidth
          InputLabelProps={{ shrink: true }}
          InputProps={{
            readOnly: true,
            endAdornment: <InputAdornment position="end">▾</InputAdornment>,
          }}
          sx={{ pointerEvents: 'none', '& .MuiOutlinedInput-root': { background: '#fff' } }}
        />
      </Box>

      <Popper
        open={open}
        anchorEl={anchorRef.current}
        placement="bottom-start"
        style={{ zIndex: 1400 }}
        modifiers={[{ name: 'offset', options: { offset: [0, 5] } }]}
      >
        <ClickAwayListener onClickAway={closeMenu}>
          <Paper
            elevation={10}
            sx={{
              width: Math.max(anchorRef.current?.clientWidth || 280, 290), maxWidth: '92vw', p: 1.2,
              border: '1px solid #CFE0FA', borderRadius: 2.5, boxShadow: '0 14px 34px rgba(16,37,79,0.22)',
            }}
          >
            <TextField
              autoFocus
              fullWidth
              size="small"
              placeholder="Search city, airport or IATA code…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              InputProps={{
                startAdornment: <InputAdornment position="start">🔍</InputAdornment>,
                endAdornment: query ? (
                  <InputAdornment position="end">
                    <Box
                      component="span"
                      onClick={() => setQuery('')}
                      sx={{ cursor: 'pointer', color: '#586B86', fontWeight: 800, px: 0.5 }}
                      title="Clear search"
                    >
                      ✕
                    </Box>
                  </InputAdornment>
                ) : null,
              }}
            />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', px: 0.8, pt: 0.9, pb: 0.4 }}>
              <Typography sx={{ fontSize: 11, fontWeight: 800, color: '#586B86' }}>
                {query ? `${filtered.length} matching airport(s)` : `${filtered.length} airports`}
              </Typography>
              <Typography sx={{ fontSize: 10.5, color: '#8A9AB0' }}>Type above to filter</Typography>
            </Box>
            <List dense sx={{ maxHeight: 290, overflowY: 'auto', p: 0 }} role="listbox" aria-label={`${label} options`}>
              {filtered.length === 0 ? (
                <Box sx={{ py: 2.5, textAlign: 'center', color: '#586B86', fontSize: 13 }}>
                  No matching airport found. Try city, country or IATA code.
                </Box>
              ) : filtered.map((a) => (
                <ListItemButton
                  key={a.id}
                  selected={a.iataCode === value}
                  onClick={() => selectAirport(a)}
                  sx={{ borderRadius: 2, py: 0.7, mb: 0.2 }}
                >
                  <ListItemText
                    primary={`${a.city} (${a.iataCode})`}
                    secondary={`${a.name}${a.country ? ` · ${a.country}` : ''}`}
                    primaryTypographyProps={{ fontSize: 13.5, fontWeight: 800, color: '#10254F' }}
                    secondaryTypographyProps={{ fontSize: 11, color: '#586B86' }}
                  />
                </ListItemButton>
              ))}
            </List>
          </Paper>
        </ClickAwayListener>
      </Popper>
    </>
  );
}
