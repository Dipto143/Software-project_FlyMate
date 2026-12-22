import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Alert, Box, Button, Card, CardContent, Chip, LinearProgress, MenuItem, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, TextField, Typography,
} from '@mui/material';
import api, { getApiError } from '../api/client.js';
import { PageHeader, LoadingBox, ConfirmDialog } from '../components/UI.jsx';
import { CATEGORY_COLORS, EXPENSE_CATEGORIES, formatCurrency, formatDate } from '../utils/format.js';

const EMPTY = { category: 'Food', description: '', amount: '', expenseDate: '' };

export default function ExpensesPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [trip, setTrip] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = async () => {
    try {
      const [tripRes, expRes] = await Promise.all([api.get(`/trips/${id}`), api.get(`/trips/${id}/expenses`)]);
      setTrip(tripRes.data.trip);
      setExpenses(expRes.data.data);
      setForm((f) => ({ ...f, expenseDate: f.expenseDate || tripRes.data.trip.startDate }));
    } catch (err) {
      setError(getApiError(err, 'Could not load trip expenses'));
    } finally { setLoading(false); }
  };

  useEffect(() => { setLoading(true); load(); }, [id]);

  const startEdit = (exp) => {
    setEditingId(exp.id);
    setForm({ category: exp.category, description: exp.description, amount: String(exp.amount), expenseDate: exp.expenseDate });
    setError(''); setMessage('');
  };
  const cancelEdit = () => {
    setEditingId(null);
    setForm({ category: 'Food', description: '', amount: '', expenseDate: trip?.startDate || '' });
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError(''); setMessage('');
    try {
      const payload = { ...form, amount: Number(form.amount) };
      if (editingId) await api.put(`/expenses/${editingId}`, payload);
      else await api.post(`/trips/${id}/expenses`, payload);
      setMessage(editingId ? 'Expense updated.' : 'Expense saved.');
      cancelEdit();
      await load();
    } catch (err) {
      setError(getApiError(err, 'Could not save expense'));
    } finally { setBusy(false); }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true); setError(''); setMessage('');
    try {
      await api.delete(`/expenses/${deleteTarget.id}`);
      setDeleteTarget(null);
      setMessage('Expense deleted.');
      await load();
    } catch (err) {
      setError(getApiError(err, 'Could not delete expense'));
      setDeleteTarget(null);
    } finally { setBusy(false); }
  };

  if (loading) return <LoadingBox label="Loading expenses…" />;
  if (!trip) return (
    <Box>
      <PageHeader title="Expenses & budget" />
      <Alert severity="error">{error || 'Trip not found'}</Alert>
      <Button sx={{ mt: 2 }} variant="outlined" onClick={() => navigate('/trips')}>← Back to trips</Button>
    </Box>
  );

  const budget = trip.budgetSummary || { plannedBudget: trip.plannedBudget, totalExpenses: trip.totalExpenses, remaining: trip.remaining, currency: trip.currency };
  const pct = budget.plannedBudget > 0 ? Math.min(100, Math.round((budget.totalExpenses / budget.plannedBudget) * 100)) : 0;

  return (
    <Box>
      <PageHeader
        title="Expenses & budget"
        subtitle={`${trip.title} · ${formatDate(trip.startDate)} → ${formatDate(trip.endDate)} · Currency: ${trip.currency} (inherited from trip)`}
        action={<Button variant="outlined" onClick={() => navigate('/trips')}>← Back to trip</Button>}
      />
      {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 3 }}>{error}</Alert>}
      {message && <Alert severity="success" onClose={() => setMessage('')} sx={{ mb: 2, borderRadius: 3 }}>{message}</Alert>}

      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1.5, mb: 2.2 }}>
        <Card sx={{ border: 'none', borderTop: '6px solid #2363EA', background: 'linear-gradient(135deg, #DCE9FF, #F7FAFF)' }}>
          <CardContent sx={{ p: 1.8, '&:last-child': { pb: 1.8 } }}>
            <Typography sx={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '.05em', color: '#64748B' }}>Planned budget</Typography>
            <Typography sx={{ fontSize: 24, fontWeight: 800, color: '#2363EA' }}>{formatCurrency(budget.plannedBudget, budget.currency)}</Typography>
          </CardContent>
        </Card>
        <Card sx={{ border: 'none', borderTop: '4px solid #F59E0B', background: 'linear-gradient(180deg, #FFF9EE, #fff)' }}>
          <CardContent sx={{ p: 1.8, '&:last-child': { pb: 1.8 } }}>
            <Typography sx={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '.05em', color: '#64748B' }}>Total planned expenditure</Typography>
            <Typography sx={{ fontSize: 24, fontWeight: 800, color: '#D9650A' }}>{formatCurrency(budget.totalExpenses, budget.currency)}</Typography>
          </CardContent>
        </Card>
        <Card sx={{ border: 'none', borderTop: '4px solid #10B981', background: 'linear-gradient(180deg, #F0FCF5, #fff)' }}>
          <CardContent sx={{ p: 1.8, '&:last-child': { pb: 1.8 } }}>
            <Typography sx={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '.05em', color: '#64748B' }}>Remaining amount</Typography>
            <Typography sx={{ fontSize: 24, fontWeight: 800, color: '#0A8F66' }}>{formatCurrency(budget.remaining, budget.currency)}</Typography>
            <LinearProgress variant="determinate" value={pct} sx={{ mt: 1, height: 8, borderRadius: 99, bgcolor: '#E6EEF9', '& .MuiLinearProgress-bar': { background: 'linear-gradient(90deg, #10B981, #2363EA)', borderRadius: 99 } }} />
            <Typography sx={{ fontSize: 11.5, color: '#64748B', mt: 0.6 }}>{pct}% of budget used</Typography>
          </CardContent>
        </Card>
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(250px, 285px) minmax(0, 1fr)', gap: 2, alignItems: 'start' }}>
        <Card sx={{ p: 2 }}>
          <Box component="form" onSubmit={submit}>
            <Typography sx={{ fontSize: 15, fontWeight: 800, color: '#10254F' }}>{editingId ? 'Edit expense' : 'Add expense'}</Typography>
            <Typography sx={{ fontSize: 12, color: '#64748B', mt: 0.4, mb: 1.4 }}>Expense date must be inside the trip date range.</Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.4 }}>
              <TextField select label="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {EXPENSE_CATEGORIES.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
              </TextField>
              <TextField label="Description" required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              <TextField label={`Amount (${trip.currency})`} type="number" inputProps={{ min: 0, step: '0.01' }} required value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
              <TextField label="Expense date" type="date" InputLabelProps={{ shrink: true }} required value={form.expenseDate} onChange={(e) => setForm({ ...form, expenseDate: e.target.value })} helperText={`${trip.startDate} to ${trip.endDate}`} />
              <Button type="submit" variant="contained" disabled={busy} fullWidth>{busy ? 'Saving…' : editingId ? 'Update expense' : 'Save expense'}</Button>
              {editingId && <Button variant="text" onClick={cancelEdit} disabled={busy}>Cancel edit</Button>}
            </Box>
            <Typography sx={{ fontSize: 11.5, color: '#64748B', mt: 1.4 }}>
              Negative amounts and dates outside the trip range are rejected.
            </Typography>
          </Box>
        </Card>

        <Card sx={{ overflow: 'hidden' }}>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Date</TableCell>
                  <TableCell>Category</TableCell>
                  <TableCell>Description</TableCell>
                  <TableCell align="right">Amount</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {expenses.length === 0 ? (
                  <TableRow><TableCell colSpan={5} sx={{ textAlign: 'center', py: 5, color: '#64748B' }}>No expenses recorded yet. Add one using the form on the left.</TableCell></TableRow>
                ) : expenses.map((exp) => {
                  const cat = CATEGORY_COLORS[exp.category] || CATEGORY_COLORS.Other;
                  return (
                    <TableRow key={exp.id} hover>
                      <TableCell>{formatDate(exp.expenseDate)}</TableCell>
                      <TableCell><Chip label={exp.category} size="small" sx={{ bgcolor: cat.bg, color: cat.color, fontSize: 11 }} /></TableCell>
                      <TableCell>{exp.description}</TableCell>
                      <TableCell align="right"><b>{formatCurrency(exp.amount, trip.currency)}</b></TableCell>
                      <TableCell align="right">
                        <Button size="small" variant="text" onClick={() => startEdit(exp)}>Edit</Button>
                        <Button size="small" variant="text" color="error" onClick={() => setDeleteTarget(exp)}>Delete</Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
                <TableRow sx={{ bgcolor: '#F8FAFC' }}>
                  <TableCell colSpan={3}><b>Total expenses</b></TableCell>
                  <TableCell align="right"><b>{formatCurrency(budget.totalExpenses, trip.currency)}</b></TableCell>
                  <TableCell />
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      </Box>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete expense?"
        content={deleteTarget ? `Delete "${deleteTarget.description}" (${formatCurrency(deleteTarget.amount, trip.currency)})? The trip budget will be recalculated.` : ''}
        confirmLabel="Delete expense"
        loading={busy}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </Box>
  );
}
