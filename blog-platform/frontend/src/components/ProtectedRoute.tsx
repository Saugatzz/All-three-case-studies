import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({
  children,
  requireAdmin = false,
}: {
  children: React.ReactNode;
  requireAdmin?: boolean;
}) {
  const { isLoggedIn, user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <div>Loading...</div>;

  if (!isLoggedIn) return <Navigate to="/login" state={{ from: location }} replace />;

  if (requireAdmin && user?.role.toLowerCase() !== 'admin') return <Navigate to="/" replace />;

  return <>{children}</>;
}