import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

function FullScreenSpinner() {
  return (
    <div className="min-h-screen bg-surface flex items-center justify-center px-6">
      <div className="flex items-center gap-3 text-on-surface-variant font-mono text-label-md uppercase tracking-widest">
        <span className="w-2.5 h-2.5 rounded-full bg-primary animate-pulse" />
        <span>Verifying Session...</span>
      </div>
    </div>
  );
}

export function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) return <FullScreenSpinner />;
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }
  return children;
}

export function AdminRoute({ children }) {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) return <FullScreenSpinner />;
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }
  if (!isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}

export function GuestRoute({ children }) {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) return <FullScreenSpinner />;
  if (isAuthenticated) {
    if (isAdmin) {
      return <Navigate to="/admin" replace />;
    }
    const from = location.state?.from;
    const safeReturnTo =
      typeof from === 'string' &&
      from.startsWith('/') &&
      from !== '/login' &&
      from !== '/register'
        ? from
        : '/dashboard';
    const nextState = location.state?.planId
      ? { selectedPlanId: location.state.planId }
      : undefined;
    return <Navigate to={safeReturnTo} state={nextState} replace />;
  }
  return children;
}
