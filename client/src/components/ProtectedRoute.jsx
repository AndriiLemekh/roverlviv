import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '../hooks/useAuth.js';
import ErrorMessage from './ErrorMessage.jsx';
import Spinner from './Spinner.jsx';

// Wraps routes for signed-in users. With `role`, also checks the role of the user.
// It only hides pages: the data itself is protected by the server.
export default function ProtectedRoute({ role }) {
  const { user, profile, profileError, isLoading } = useAuth();
  const { pathname, search } = useLocation();

  if (isLoading) return <Spinner />;
  if (!user) return <Navigate to="/login" replace state={{ from: pathname + search }} />;

  if (role && profile?.role !== role) {
    return <ErrorMessage error={profileError ?? { code: 'FORBIDDEN' }} />;
  }

  return <Outlet />;
}
