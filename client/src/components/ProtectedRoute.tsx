import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { usePermissions } from '../hooks/usePermissions';
import { UserRole } from '../types';

interface Props {
  children: React.ReactNode;
  minRole?: UserRole;
}

export default function ProtectedRoute({ children, minRole }: Props) {
  const user = useAuthStore((s) => s.user);
  const { can } = usePermissions();

  if (!user) return <Navigate to="/login" replace />;
  if (minRole && !can(minRole)) return <Navigate to="/dashboards" replace />;

  return <>{children}</>;
}
