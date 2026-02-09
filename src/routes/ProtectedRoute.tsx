import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/useAuth';

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { session, loading: authLoading } = useAuth();

  if (authLoading) return <div>Carregando...</div>;

  if (!session) return <Navigate to="/login" replace />;

  return <>{children}</>;
}
