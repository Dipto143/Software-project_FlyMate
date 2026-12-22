import { createTheme } from '@mui/material/styles';

// Modern travel-booking inspired palette: deep navy, bright travel blue, cyan, warm orange CTA.
export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#287DFA', dark: '#0F294D', light: '#6BB0FF' },
    secondary: { main: '#FF7A00', light: '#FFB340', dark: '#D9480F', contrastText: '#FFFFFF' },
    success: { main: '#00A870', dark: '#0F7A4F' },
    warning: { main: '#FF8A00' },
    error: { main: '#E5484D' },
    info: { main: '#00A8E8' },
    background: { default: '#F4F8FF', paper: '#FFFFFF' },
    text: { primary: '#0F294D', secondary: '#5B6B82' },
  },
  shape: { borderRadius: 14 },
  typography: {
    fontFamily: "Inter, 'Segoe UI', Helvetica, Arial, sans-serif",
    h4: { fontWeight: 800, color: '#0F294D' },
    h5: { fontWeight: 800, color: '#0F294D' },
    h6: { fontWeight: 800, color: '#0F294D' },
    button: { textTransform: 'none', fontWeight: 700 },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 10, paddingLeft: 16, paddingRight: 16, minHeight: 38 },
        containedPrimary: {
          background: 'linear-gradient(135deg, #0F294D 0%, #287DFA 55%, #00A8E8 100%)',
          boxShadow: '0 6px 16px rgba(40, 125, 250, 0.28)',
          '&:hover': { filter: 'brightness(1.06)', boxShadow: '0 8px 22px rgba(40, 125, 250, 0.34)' },
        },
        containedSecondary: {
          background: 'linear-gradient(135deg, #D9480F 0%, #FF8A1F 100%)',
          color: '#FFFFFF',
          boxShadow: '0 6px 16px rgba(255, 122, 0, 0.28)',
          '&:hover': { filter: 'brightness(1.05)', boxShadow: '0 8px 20px rgba(255, 122, 0, 0.34)' },
        },
        outlinedPrimary: { borderColor: '#9BC9FF', color: '#0F294D', background: '#fff' },
      },
    },
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
    MuiCard: {
      styleOverrides: {
        root: { borderRadius: 16, border: '1px solid #DCE7F7', boxShadow: '0 6px 18px rgba(15, 41, 77, 0.06)' },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: { background: 'linear-gradient(180deg, #EAF4FF, #DFF1FF)', color: '#0F294D', fontWeight: 800, fontSize: 11.5, textTransform: 'uppercase', letterSpacing: '.04em', borderBottom: '1px solid #C6DFF7', whiteSpace: 'nowrap' },
        body: { fontSize: 13.5, borderBottom: '1px solid #EBF2FB' },
      },
    },
    MuiChip: { styleOverrides: { root: { fontWeight: 700, borderRadius: 999 } } },
    MuiTextField: { defaultProps: { size: 'small' } },
    MuiOutlinedInput: { styleOverrides: { root: { borderRadius: 10, background: '#fff' } } },
    MuiDialog: { styleOverrides: { paper: { borderRadius: 18, padding: 6 } } },
  },
});
