import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { LoadingBox } from './UI.jsx';

export default function ProtectedRoute({ adminOnly = false }) {
  const { token, user, initializing } = useAuth();
  if (initializing) return <LoadingBox label="Checking your session…" />;
  if (!token) return <Navigate to="/login" replace />;
  if (adminOnly && user?.role !== 'admin') return <Navigate to="/flights" replace />;
  return <Outlet />;
}
