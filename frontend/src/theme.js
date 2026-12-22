import { createTheme } from '@mui/material/styles';

// Colourful multi-accent palette matching the Software Project Training requirement deck:
// bright blue #2363EA, teal #14B7A5, green #0FBA82, purple #8C5BF4, orange #F97216.
export function createAppTheme(mode = 'light') {
  const dark = mode === 'dark';
  return createTheme({
    palette: {
      mode: dark ? 'dark' : 'light',
      primary: { main: dark ? '#4D9BFF' : '#2363EA', dark: dark ? '#8CC4FF' : '#10254F', light: dark ? '#8CC4FF' : '#6FA1F5', contrastText: '#FFFFFF' },
      secondary: { main: '#F97216', light: '#FFB066', dark: '#E8590C', contrastText: '#FFFFFF' },
      success: { main: '#0FBA82', dark: '#0A8F66' },
      warning: { main: '#F59E0B' },
      error: { main: '#EF4444' },
      info: { main: '#14B7A5' },
      background: dark ? { default: '#0A1427', paper: '#13223F' } : { default: '#F3F7FF', paper: '#FFFFFF' },
      text: dark ? { primary: '#E8F1FF', secondary: '#A8BDDF' } : { primary: '#10254F', secondary: '#586B86' },
    },
    shape: { borderRadius: 14 },
    typography: {
      fontFamily: "Inter, 'Segoe UI', Helvetica, Arial, sans-serif",
      h4: { fontWeight: 800, color: dark ? '#F0F6FF' : '#10254F' },
      h5: { fontWeight: 800, color: dark ? '#F0F6FF' : '#10254F' },
      h6: { fontWeight: 800, color: dark ? '#F0F6FF' : '#10254F' },
      button: { textTransform: 'none', fontWeight: 700 },
    },
    components: {
      MuiButton: {
        styleOverrides: {
          root: { borderRadius: 10, paddingLeft: 16, paddingRight: 16, minHeight: 38 },
          containedPrimary: {
            background: 'linear-gradient(135deg, #10254F 0%, #2363EA 55%, #3A82F4 100%)',
            boxShadow: '0 6px 16px rgba(35, 99, 234, 0.30)',
            '&:hover': { filter: 'brightness(1.06)', boxShadow: '0 8px 22px rgba(35, 99, 234, 0.36)' },
            '&.Mui-disabled': { background: dark ? '#243553' : '#CBD7EA', color: dark ? '#7D93B5' : '#7F91AE', boxShadow: 'none', filter: 'none' },
          },
          containedSecondary: {
            background: 'linear-gradient(135deg, #E8590C 0%, #F97216 55%, #FF9A3D 100%)',
            color: '#FFFFFF',
            boxShadow: '0 6px 16px rgba(249, 114, 22, 0.30)',
            '&:hover': { filter: 'brightness(1.05)', boxShadow: '0 8px 20px rgba(249, 114, 22, 0.36)' },
            '&.Mui-disabled': { background: dark ? '#243553' : '#E3D5C6', color: dark ? '#7D93B5' : '#94836F', boxShadow: 'none', filter: 'none' },
          },
          outlinedPrimary: { borderColor: dark ? '#4A6FA8' : '#9BBCFF', color: dark ? '#9FC7FF' : '#10254F', background: dark ? 'transparent' : '#fff' },
        },
      },
      MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
      MuiCard: {
        styleOverrides: {
          root: { borderRadius: 16, border: `1px solid ${dark ? '#2A4168' : '#D9E4F5'}`, boxShadow: dark ? '0 8px 24px rgba(0,0,0,0.35)' : '0 6px 18px rgba(16, 37, 79, 0.06)', backgroundImage: 'none' },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          head: { background: dark ? 'linear-gradient(90deg, #162B52 0%, #113A44 100%)' : 'linear-gradient(90deg, #E9F1FF 0%, #E7F8FF 55%, #E2F8F5 100%)', color: dark ? '#9FD9FF' : '#10254F', fontWeight: 800, fontSize: 11.5, textTransform: 'uppercase', letterSpacing: '.04em', borderBottom: `1px solid ${dark ? '#2A456F' : '#C9DDF8'}`, whiteSpace: 'nowrap' },
          body: { fontSize: 13.5, borderBottom: `1px solid ${dark ? '#1E3253' : '#EBF2FB'}`, color: dark ? '#DCE8FF' : '#1F2937' },
        },
      },
      MuiChip: { styleOverrides: { root: { fontWeight: 700, borderRadius: 999 } } },
      MuiTextField: { defaultProps: { size: 'small' } },
      MuiOutlinedInput: { styleOverrides: { root: { borderRadius: 10, background: dark ? '#0F1B33' : '#fff' } } },
      MuiDialog: { styleOverrides: { paper: { borderRadius: 18, padding: 6, backgroundImage: 'none' } } },
      MuiMenu: { styleOverrides: { paper: { backgroundImage: 'none' } } },
    },
  });
}

export const theme = createAppTheme('light');
export const darkTheme = createAppTheme('dark');
