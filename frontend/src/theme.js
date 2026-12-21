import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#2E75B6', dark: '#1F3864', light: '#5B96D6' },
    secondary: { main: '#7C5CDB', light: '#9B7FE8' },
    success: { main: '#10B981', dark: '#0F7A4F' },
    warning: { main: '#F59E0B' },
    error: { main: '#E5484D' },
    background: { default: '#F4F7FE', paper: '#FFFFFF' },
    text: { primary: '#1F2937', secondary: '#64748B' },
  },
  shape: { borderRadius: 14 },
  typography: {
    fontFamily: "Inter, 'Segoe UI', Helvetica, Arial, sans-serif",
    h4: { fontWeight: 800, color: '#1F3864' },
    h5: { fontWeight: 800, color: '#1F3864' },
    h6: { fontWeight: 800, color: '#1F3864' },
    button: { textTransform: 'none', fontWeight: 700 },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 10, paddingLeft: 16, paddingRight: 16, minHeight: 38 },
        containedPrimary: {
          background: 'linear-gradient(135deg, #1F3864 0%, #2E75B6 55%, #5B6FD8 100%)',
          boxShadow: '0 6px 16px rgba(46, 117, 182, 0.24)',
          '&:hover': { filter: 'brightness(1.05)', boxShadow: '0 8px 20px rgba(46, 117, 182, 0.3)' },
        },
        outlinedPrimary: { borderColor: '#8FB4E3', color: '#1F3864', background: '#fff' },
      },
    },
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
    MuiCard: {
      styleOverrides: {
        root: { borderRadius: 16, border: '1px solid #D6E0EE', boxShadow: '0 6px 18px rgba(31,56,100,0.05)' },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: { background: 'linear-gradient(180deg, #EEF4FF, #E6EEFB)', color: '#1F3864', fontWeight: 800, fontSize: 11.5, textTransform: 'uppercase', letterSpacing: '.04em', borderBottom: '1px solid #C7D7EE', whiteSpace: 'nowrap' },
        body: { fontSize: 13.5, borderBottom: '1px solid #EDF1F7' },
      },
    },
    MuiChip: { styleOverrides: { root: { fontWeight: 700, borderRadius: 999 } } },
    MuiTextField: { defaultProps: { size: 'small' } },
    MuiOutlinedInput: { styleOverrides: { root: { borderRadius: 10, background: '#fff' } } },
    MuiDialog: { styleOverrides: { paper: { borderRadius: 18, padding: 6 } } },
  },
});
