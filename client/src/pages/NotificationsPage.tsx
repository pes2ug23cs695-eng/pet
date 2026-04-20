import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import type { Notification } from '../types';
import { Sidebar } from '../components/Sidebar';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { useAuth } from '../state/auth';

export function NotificationsPage() {
  const { user } = useAuth();
  const qc = useQueryClient();

  const notificationsQuery = useQuery({
    queryKey: ['notifications', 'me'],
    queryFn: async () => (await api.get<Notification[]>('/notifications/me')).data,
    refetchInterval: 30000
  });

  const markReadMutation = useMutation({
    mutationFn: async (id: string) => (await api.patch(`/notifications/${id}`, { read: true })).data,
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['notifications', 'me'] });
    }
  });

  const markAllMutation = useMutation({
    mutationFn: async () => (await api.patch('/notifications/mark-all-read')).data,
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['notifications', 'me'] });
    }
  });

  const unread = (notificationsQuery.data ?? []).filter((n) => !n.read).length;

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex gap-6">
        <Sidebar role={user!.role} />
        <div className="flex-1">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-extrabold text-white">Notifications</h1>
              <p className="mt-1 text-slate-200">Updates from adoption, meetings, shifts, and donations.</p>
            </div>
            <div className="flex items-center gap-2">
              <Badge>{unread} unread</Badge>
              <Button variant="secondary" onClick={() => markAllMutation.mutate()} disabled={markAllMutation.isPending}>
                Mark all as read
              </Button>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            {(notificationsQuery.data ?? []).map((n) => (
              <Card
                key={n._id}
                className={n.read ? 'border-l-4 border-l-transparent opacity-70' : 'border-l-4 border-l-indigo-500'}
              >
                <button
                  className="w-full text-left"
                  onClick={() => {
                    if (!n.read) markReadMutation.mutate(n._id);
                  }}
                >
                  <div className="text-sm text-white">{n.message}</div>
                  <div className="mt-1 text-xs text-slate-400">{new Date(n.createdAt).toLocaleString()}</div>
                </button>
              </Card>
            ))}

            {notificationsQuery.isLoading ? <div className="text-slate-200">Loading notifications...</div> : null}
            {notificationsQuery.data && notificationsQuery.data.length === 0 ? (
              <div className="text-slate-200">No notifications yet.</div>
            ) : null}
          </div>
        </div>
      </div>
    </main>
  );
}
