import {
  Alert, Box, Button, Card, CardContent, CircularProgress, Dialog, DialogActions,
  DialogContent, DialogTitle, Typography,
} from '@mui/material';

export function PageHeader({ title, subtitle, action }) {
  return (
    <Box className="page-header" sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, mb: 2.5, p: '13px 18px', borderRadius: 3.5, background: 'linear-gradient(90deg, #DCE8FF 0%, #D8F7F1 52%, #ECDFFF 100%)', border: '1px solid #CFE0FA', boxShadow: '0 6px 18px rgba(35,99,234,0.10)' }}>
      <Box sx={{ display: 'flex', alignItems: 'stretch', gap: 1.5, minWidth: 0 }}>
        <Box sx={{ width: 6, borderRadius: 99, flexShrink: 0, background: 'linear-gradient(180deg, #2363EA 0%, #14B7A5 52%, #8C5BF4 100%)', boxShadow: '0 3px 10px rgba(35,99,234,0.25)' }} />
        <Box>
          <Typography variant="h4" sx={{ fontSize: 25, fontWeight: 800, color: '#10254F', lineHeight: 1.2 }}>{title}</Typography>
          {subtitle && <Typography sx={{ fontSize: 13, color: '#586B86', mt: 0.5 }}>{subtitle}</Typography>}
        </Box>
      </Box>
      {action && <Box sx={{ flexShrink: 0 }}>{action}</Box>}
    </Box>
  );
}

export function StatCard({ label, value, sub, color = '#2363EA', bg = '#F5FAFF', icon }) {
  return (
    <Card sx={{ border: 'none', borderTop: `6px solid ${color}`, background: `linear-gradient(135deg, ${bg} 0%, #FFFFFF 88%)`, height: '100%', boxShadow: '0 10px 24px rgba(16,37,79,0.09)' }}>
      <CardContent sx={{ p: 2.2, '&:last-child': { pb: 2.2 } }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography sx={{ fontSize: 11, fontWeight: 800, letterSpacing: '.06em', textTransform: 'uppercase', color: '#64748B' }}>{label}</Typography>
          {icon && <Box sx={{ fontSize: 20, opacity: 0.9 }}>{icon}</Box>}
        </Box>
        <Typography className="stat-number" sx={{ fontSize: 28, fontWeight: 800, color, mt: 0.5, lineHeight: 1.15, '--stat-color': color }}>{value}</Typography>
        {sub && <Typography sx={{ fontSize: 12, color: '#64748B', mt: 0.5 }}>{sub}</Typography>}
      </CardContent>
    </Card>
  );
}

export function LoadingBox({ label = 'Loading…' }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', py: 8, gap: 1.5 }}>
      <CircularProgress size={34} thickness={4.5} />
      <Typography sx={{ fontSize: 13, color: '#64748B' }}>{label}</Typography>
    </Box>
  );
}

export function ErrorAlert({ message, onRetry }) {
  if (!message) return null;
  return (
    <Alert severity="error" sx={{ mb: 2, borderRadius: 3 }} action={onRetry ? <Button color="inherit" size="small" onClick={onRetry}>Retry</Button> : undefined}>
      {message}
    </Alert>
  );
}

export function EmptyState({ title, subtitle, action }) {
  return (
    <Box sx={{ textAlign: 'center', py: 7, px: 2 }}>
      <Typography sx={{ fontSize: 38, mb: 1 }}>🧭</Typography>
      <Typography sx={{ fontSize: 16, fontWeight: 800, color: '#10254F' }}>{title}</Typography>
      {subtitle && <Typography sx={{ fontSize: 13, color: '#64748B', mt: 0.5, mb: 2 }}>{subtitle}</Typography>}
      {action}
    </Box>
  );
}

export function ConfirmDialog({ open, title, content, onConfirm, onCancel, confirmLabel = 'Delete', loading = false, color = 'error' }) {
  return (
    <Dialog open={open} onClose={loading ? undefined : onCancel} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ fontWeight: 800, color: '#10254F' }}>{title}</DialogTitle>
      <DialogContent>
        <Typography sx={{ fontSize: 13.5, color: '#475569' }}>{content}</Typography>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onCancel} color="inherit" disabled={loading}>Cancel</Button>
        <Button onClick={onConfirm} color={color} variant="contained" disabled={loading}>{loading ? 'Working…' : confirmLabel}</Button>
      </DialogActions>
    </Dialog>
  );
}

export function Notice({ children, severity = 'info', sx }) {
  return (
    <Alert severity={severity} sx={{ borderRadius: 3, mb: 2, ...sx }}>{children}</Alert>
  );
}
