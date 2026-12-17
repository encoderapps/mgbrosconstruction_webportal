import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectUser } from '@/store/slices/authSlice';
import useCompliance from '@/hooks/useCompliance';
import { Spinner } from '@/components/ui';

/** Only logged-in users. */
export function RequireAuth() {
  const user = useSelector(selectUser);
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}

/** Only guests (logged-in users are sent to the dashboard). */
export function GuestOnly() {
  const user = useSelector(selectUser);
  return user ? <Navigate to="/dashboard" replace /> : <Outlet />;
}

/** Blocks sections while compliance documents are expired or missing. */
export function RequireUnlocked() {
  const { locked, checking } = useCompliance();
  if (checking) return <div className="flex justify-center py-24"><Spinner size={36} /></div>;
  return locked ? <Navigate to="/documents" replace /> : <Outlet />;
}
