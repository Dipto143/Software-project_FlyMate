import { createTheme } from '@mui/material/styles';

// Colourful multi-accent palette matching the Software Project Training requirement deck:
// bright blue #2363EA, teal #14B7A5, green #0FBA82, purple #8C5BF4, orange #F97216.
export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#2363EA', dark: '#10254F', light: '#6FA1F5' },
    secondary: { main: '#F97216', light: '#FFB066', dark: '#E8590C', contrastText: '#FFFFFF' },
    success: { main: '#0FBA82', dark: '#0A8F66' },
    warning: { main: '#F59E0B' },
    error: { main: '#EF4444' },
    info: { main: '#14B7A5' },
    background: { default: '#F3F7FF', paper: '#FFFFFF' },
    text: { primary: '#10254F', secondary: '#586B86' },
  },
  shape: { borderRadius: 14 },
  typography: {
    fontFamily: "Inter, 'Segoe UI', Helvetica, Arial, sans-serif",
    h4: { fontWeight: 800, color: '#10254F' },
    h5: { fontWeight: 800, color: '#10254F' },
    h6: { fontWeight: 800, color: '#10254F' },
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
        },
        containedSecondary: {
          background: 'linear-gradient(135deg, #E8590C 0%, #F97216 55%, #FF9A3D 100%)',
          color: '#FFFFFF',
          boxShadow: '0 6px 16px rgba(249, 114, 22, 0.30)',
          '&:hover': { filter: 'brightness(1.05)', boxShadow: '0 8px 20px rgba(249, 114, 22, 0.36)' },
        },
        outlinedPrimary: { borderColor: '#9BBCFF', color: '#10254F', background: '#fff' },
      },
    },
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
    MuiCard: {
      styleOverrides: {
        root: { borderRadius: 16, border: '1px solid #D9E4F5', boxShadow: '0 6px 18px rgba(16, 37, 79, 0.06)' },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: { background: 'linear-gradient(90deg, #E9F1FF 0%, #E7F8FF 55%, #E2F8F5 100%)', color: '#10254F', fontWeight: 800, fontSize: 11.5, textTransform: 'uppercase', letterSpacing: '.04em', borderBottom: '1px solid #C9DDF8', whiteSpace: 'nowrap' },
        body: { fontSize: 13.5, borderBottom: '1px solid #EBF2FB' },
      },
    },
    MuiChip: { styleOverrides: { root: { fontWeight: 700, borderRadius: 999 } } },
    MuiTextField: { defaultProps: { size: 'small' } },
    MuiOutlinedInput: { styleOverrides: { root: { borderRadius: 10, background: '#fff' } } },
    MuiDialog: { styleOverrides: { paper: { borderRadius: 18, padding: 6 } } },
  },
});
