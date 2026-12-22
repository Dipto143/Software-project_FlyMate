import { useEffect, useState } from 'react';
import {
  Alert, Box, Button, Card, Chip, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography,
} from '@mui/material';
import api, { getApiError } from '../api/client.js';
import { useAuth } from '../contexts/AuthContext.jsx';
import { PageHeader, LoadingBox, EmptyState, ConfirmDialog } from '../components/UI.jsx';
import { formatDate } from '../utils/format.js';

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [target, setTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = async (page = 1, searchValue = appliedSearch) => {
    setLoading(true); setError('');
    try {
      const params = { page, limit: 10 };
      if (searchValue) params.search = searchValue;
      const { data } = await api.get('/admin/users', { params });
      setUsers(data.data);
      setPagination(data.pagination);
    } catch (err) {
      setError(getApiError(err, 'Could not load users'));
    } finally { setLoading(false); }
  };
  useEffect(() => { load(1, ''); }, []);

  const submitSearch = (e) => {
    e.preventDefault();
    setAppliedSearch(search);
    load(1, search);
  };

  const confirmStatus = async () => {
    if (!target) return;
    setBusy(true); setError(''); setMessage('');
    try {
      const nextStatus = target.status === 'active' ? 'blocked' : 'active';
      await api.patch(`/admin/users/${target.id}/status`, { status: nextStatus });
      setMessage(`${target.name} is now ${nextStatus}.`);
      setTarget(null);
      await load(pagination.page, appliedSearch);
    } catch (err) {
      setError(getApiError(err, 'Could not update user status'));
      setTarget(null);
    } finally { setBusy(false); }
  };

  return (
    <Box>
      <PageHeader title="Users" subtitle="View Traveller and Administrator accounts · block or unblock access" />
      {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 3 }}>{error}</Alert>}
      {message && <Alert severity="success" onClose={() => setMessage('')} sx={{ mb: 2, borderRadius: 3 }}>{message}</Alert>}

      <Card sx={{ p: 1.5, mb: 1.5 }}>
        <Box component="form" onSubmit={submitSearch} sx={{ display: 'flex', gap: 1.2, alignItems: 'center' }}>
          <TextField placeholder="Search by name or email…" value={search} onChange={(e) => setSearch(e.target.value)} sx={{ flex: 1 }} />
          <Button type="submit" variant="contained">Search</Button>
          <Button variant="outlined" onClick={() => { setSearch(''); setAppliedSearch(''); load(1, ''); }}>Reset</Button>
        </Box>
      </Card>

      <Card sx={{ overflow: 'hidden' }}>
        {loading ? <LoadingBox label="Loading users…" /> : users.length === 0 ? (
          <EmptyState title="No users found" subtitle="Try a different search term." />
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>ID</TableCell>
                  <TableCell>Name</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Role</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Created</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {users.map((u) => (
                  <TableRow key={u.id} hover>
                    <TableCell>#{u.id}</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>{u.name}{u.id === currentUser?.id ? ' (you)' : ''}</TableCell>
                    <TableCell>{u.email}</TableCell>
                    <TableCell>
                      <Chip label={u.role === 'admin' ? 'Administrator' : 'Traveler'} size="small" sx={{ bgcolor: u.role === 'admin' ? '#E7F8FF' : '#E6F0FF', color: u.role === 'admin' ? '#0E7F8C' : '#1F4E9C', fontSize: 11 }} />
                    </TableCell>
                    <TableCell>
                      <Chip label={u.status} size="small" sx={{ bgcolor: u.status === 'active' ? '#DCF7EA' : '#FEE2E2', color: u.status === 'active' ? '#0F7A4F' : '#991B1B', fontSize: 11 }} />
                    </TableCell>
                    <TableCell sx={{ fontSize: 12, color: '#64748B' }}>{formatDate(u.createdAt)}</TableCell>
                    <TableCell align="right">
                      <Button
                        size="small"
                        variant="outlined"
                        color={u.status === 'active' ? 'error' : 'success'}
                        disabled={u.id === currentUser?.id}
                        onClick={() => setTarget(u)}
                      >
                        {u.status === 'active' ? 'Block' : 'Unblock'}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Card>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 1.5 }}>
        <Typography sx={{ fontSize: 12.5, color: '#64748B' }}>{pagination.total} user(s) · page {pagination.page} of {Math.max(pagination.totalPages, 1)}</Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button size="small" variant="outlined" disabled={pagination.page <= 1} onClick={() => load(pagination.page - 1, appliedSearch)}>Previous</Button>
          <Button size="small" variant="outlined" disabled={pagination.page >= pagination.totalPages} onClick={() => load(pagination.page + 1, appliedSearch)}>Next</Button>
        </Box>
      </Box>

      <ConfirmDialog
        open={Boolean(target)}
        title={target?.status === 'active' ? 'Block this account?' : 'Unblock this account?'}
        content={target ? `${target.name} (${target.email}) will ${target.status === 'active' ? 'no longer be able to log in or use protected APIs' : 'regain access to FlyMate'}.` : ''}
        confirmLabel={target?.status === 'active' ? 'Block account' : 'Unblock account'}
        loading={busy}
        color={target?.status === 'active' ? 'error' : 'success'}
        onConfirm={confirmStatus}
        onCancel={() => setTarget(null)}
      />
    </Box>
  );
}
