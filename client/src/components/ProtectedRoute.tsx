import { Navigate, useNavigate } from 'react-router-dom';
import { Button } from './ui/Button';
import { useAuth } from '../state/auth';
import type { Role } from '../types';

export function ProtectedRoute({
  children,
  allowedRoles
}: {
  children: React.ReactNode;
  allowedRoles?: Role[];
}) {
  const { user, loading } = useAuth();
  const nav = useNavigate();
  const token = localStorage.getItem('accessToken');

  if (loading) {
    return <div className="mx-auto max-w-6xl px-4 py-10 text-slate-200">Loading...</div>;
  }

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <main className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="text-3xl font-extrabold text-white">Access Denied</h1>
        <p className="mt-3 text-slate-300">You do not have permission to access this page.</p>
        <div className="mt-6">
          <Button variant="secondary" onClick={() => nav(-1)}>
            Go Back
          </Button>
        </div>
      </main>
    );
  }

  return <>{children}</>;
}
