import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import { Sidebar } from '../components/Sidebar';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { useAuth } from '../state/auth';
import type { Notification } from '../types';

export function DashboardPage() {
  const { user } = useAuth();

  const notifQuery = useQuery({
    queryKey: ['notifications', 'me'],
    queryFn: async () => {
      const res = await api.get<Notification[]>('/notifications/me');
      return res.data;
    }
  });

  const quickLinks: Array<{ to: string; label: string; roles?: any[] }> = [
    { to: '/pets', label: 'Browse Pets' },
    { to: '/my-applications', label: 'My Adoptions', roles: ['adopter'] },
    { to: '/meetings', label: 'Meet & Greet', roles: ['adopter'] },
    { to: '/donations', label: 'Donate', roles: ['adopter'] },
    { to: '/volunteer/dashboard', label: 'Volunteer Dashboard', roles: ['volunteer'] },
    { to: '/staff/panel', label: 'Staff Panel', roles: ['staff', 'admin'] },
    { to: '/vet/panel', label: 'Vet Panel', roles: ['vet', 'admin'] },
    { to: '/admin/dashboard', label: 'Admin Dashboard', roles: ['admin'] },
    { to: '/notifications', label: 'Notifications' }
  ];

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex gap-6">
        <Sidebar role={user!.role} />

        <div className="flex-1">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-extrabold text-white">Dashboard</h1>
              <div className="mt-1 text-slate-200">
                Signed in as <span className="font-semibold text-white">{user!.name}</span> · <Badge>{user!.role}</Badge>
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <Card>
              <div className="text-sm font-semibold text-white">Quick actions</div>
              <div className="mt-3 flex flex-wrap gap-2">
                {quickLinks
                  .filter((l) => !l.roles || l.roles.includes(user!.role))
                  .map((l) => (
                    <Link key={l.to} to={l.to}>
                      <Button variant="secondary">{l.label}</Button>
                    </Link>
                  ))}
              </div>
            </Card>

            <Card>
              <div className="text-sm font-semibold text-white">Recent notifications</div>
              <div className="mt-3 space-y-2">
                {(notifQuery.data ?? []).slice(0, 4).map((n) => (
                  <div key={n._id} className="rounded-lg border border-white/10 bg-white/5 p-3">
                    <div className="text-sm text-white">{n.message}</div>
                    <div className="mt-1 text-xs text-slate-400">{new Date(n.createdAt).toLocaleString()}</div>
                  </div>
                ))}
                {notifQuery.data && notifQuery.data.length === 0 ? (
                  <div className="text-sm text-slate-300">No notifications yet.</div>
                ) : null}
              </div>
            </Card>
          </div>

          <div className="mt-6">
            <Card>
              <div className="text-sm font-semibold text-white">Role tips</div>
              <div className="mt-2 text-sm text-slate-200">
                {user!.role === 'adopter' ? 'Apply for adoption, schedule meet-and-greets, and donate to support shelters.' : null}
                {user!.role === 'staff' ? 'Review adoption requests and manage pet listings.' : null}
                {user!.role === 'volunteer' ? 'Select shifts and log your hours.' : null}
                {user!.role === 'vet' ? 'Update treatments and vaccinations in health records.' : null}
                {user!.role === 'admin' ? 'Approve staff/volunteers/vets and review analytics.' : null}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </main>
  );
}
