import { Box, Button } from '@mui/material';
import { useThemeMode } from '../contexts/ThemeModeContext.jsx';

const btnBase = {
  minWidth: 0, minHeight: 26, height: 26, px: 1.15, py: 0, borderRadius: 99,
  fontSize: 11.5, fontWeight: 800, lineHeight: 1.1, textTransform: 'none', whiteSpace: 'nowrap',
  display: 'inline-flex', alignItems: 'center', gap: 0.5,
  transition: 'all .18s ease',
};

export default function ThemeModeSwitch() {
  const { mode, setMode } = useThemeMode();
  const dark = mode === 'dark';

  const activeSx = dark
    ? { background: '#FFFFFF !important', color: '#10254F !important', boxShadow: '0 2px 8px rgba(0,0,0,0.28)' }
    : { background: 'linear-gradient(135deg,#2363EA,#14B7A5) !important', color: '#FFFFFF !important', boxShadow: '0 3px 8px rgba(35,99,234,0.35)' };
  const idleSx = dark
    ? { background: 'transparent !important', color: '#FFFFFF !important' }
    : { background: 'transparent !important', color: '#10254F !important' };

  return (
    <Box
      role="group"
      aria-label="Appearance settings"
      title="Settings · Appearance: White mode or Dark mode"
      sx={{
        display: 'inline-flex', alignItems: 'center', gap: 0.35, p: 0.4, borderRadius: 99, flexShrink: 0,
        background: dark ? 'rgba(255,255,255,0.16)' : 'linear-gradient(90deg,#DCE9FF 0%,#D8F7F1 55%,#EFE6FF 100%)',
        border: dark ? '1px solid rgba(255,255,255,0.38)' : '1px solid #C9DDF8',
      }}
    >
      <Button
        size="small"
        onClick={() => setMode('light')}
        aria-pressed={!dark}
        aria-label="White mode"
        sx={{ ...btnBase, ...(!dark ? activeSx : idleSx), '&:hover': { background: !dark ? activeSx.background : 'rgba(255,255,255,0.16) !important' } }}
      >
        ☀️ White
      </Button>
      <Button
        size="small"
        onClick={() => setMode('dark')}
        aria-pressed={dark}
        aria-label="Dark mode"
        sx={{ ...btnBase, ...(dark ? activeSx : idleSx), '&:hover': { background: dark ? activeSx.background : 'rgba(16,37,79,0.10) !important' } }}
      >
        🌙 Dark
      </Button>
    </Box>
  );
}
