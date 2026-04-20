import { useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { api } from '../lib/api';
import type { AdminDashboardPayload, AdoptionRequest } from '../types';
import { Sidebar } from '../components/Sidebar';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeader,
  TableRow
} from '../components/ui/Table';
import { useAuth } from '../state/auth';
import { useToast } from '../state/toast';

function labelMonth(month: number) {
  return String(month).padStart(2, '0');
}

export function AdminDashboard() {
  const { user } = useAuth();
  const { push } = useToast();
  const qc = useQueryClient();

  const dashboardQuery = useQuery({
    queryKey: ['admin', 'dashboard', 'facade'],
    queryFn: async () => (await api.get<AdminDashboardPayload>('/admin/dashboard')).data
  });

  const reviewMutation = useMutation({
    mutationFn: async (params: { id: string; status: AdoptionRequest['status'] }) => {
      const res = await api.patch(`/adoptions/${params.id}`, { status: params.status });
      return res.data;
    },
    onSuccess: async () => {
      push({ title: 'Application reviewed' });
      await qc.invalidateQueries({ queryKey: ['admin', 'dashboard', 'facade'] });
    },
    onError: (e: any) => {
      push({ title: 'Action failed', description: e?.response?.data?.message || 'Try again.' });
    }
  });

  const stats = dashboardQuery.data?.stats;
  const adoptionTrend = useMemo(
    () => (dashboardQuery.data?.adoptionTrend ?? []).map((x) => ({ month: labelMonth(x._id), count: x.count })),
    [dashboardQuery.data?.adoptionTrend]
  );
  const donationTrend = useMemo(
    () => (dashboardQuery.data?.donationTrend ?? []).map((x) => ({ month: labelMonth(x._id), total: x.total })),
    [dashboardQuery.data?.donationTrend]
  );

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <div className="flex gap-6">
        <Sidebar role={user!.role} />
        <div className="flex-1">
          <h1 className="text-3xl font-extrabold text-white">Admin Dashboard</h1>
          <p className="mt-1 text-slate-200">System metrics and pending decisions powered by Dashboard Facade.</p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="bg-gradient-to-br from-indigo-500/20 to-indigo-900/20">
              <div className="text-xs uppercase tracking-wider text-indigo-200">Total Pets</div>
              <div className="mt-2 text-3xl font-bold text-white">{stats?.totalPets ?? 0}</div>
            </Card>
            <Card className="bg-gradient-to-br from-teal-500/20 to-teal-900/20">
              <div className="text-xs uppercase tracking-wider text-teal-200">Available</div>
              <div className="mt-2 text-3xl font-bold text-white">{stats?.availablePets ?? 0}</div>
            </Card>
            <Card className="bg-gradient-to-br from-emerald-500/20 to-emerald-900/20">
              <div className="text-xs uppercase tracking-wider text-emerald-200">Adopted</div>
              <div className="mt-2 text-3xl font-bold text-white">{stats?.adoptedPets ?? 0}</div>
            </Card>
            <Card className="bg-gradient-to-br from-orange-500/20 to-orange-900/20">
              <div className="text-xs uppercase tracking-wider text-orange-200">Pending Applications</div>
              <div className="mt-2 text-3xl font-bold text-white">{stats?.pendingAdoptions ?? 0}</div>
            </Card>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <Card className="bg-gradient-to-br from-fuchsia-500/20 to-fuchsia-900/20">
              <div className="text-xs uppercase tracking-wider text-fuchsia-200">Total Users</div>
              <div className="mt-2 text-3xl font-bold text-white">{stats?.totalUsers ?? 0}</div>
            </Card>
            <Card className="bg-gradient-to-br from-sky-500/20 to-sky-900/20">
              <div className="text-xs uppercase tracking-wider text-sky-200">Total Donations (INR)</div>
              <div className="mt-2 text-3xl font-bold text-white">{stats?.totalDonationAmount ?? 0}</div>
            </Card>
            <Card className="bg-gradient-to-br from-amber-500/20 to-amber-900/20">
              <div className="text-xs uppercase tracking-wider text-amber-200">Active Volunteer Shifts</div>
              <div className="mt-2 text-3xl font-bold text-white">{stats?.activeShifts ?? 0}</div>
            </Card>
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <Card>
              <div className="text-sm font-semibold text-white">Adoption Trend</div>
              <div className="mt-4 h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={adoptionTrend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="month" stroke="#cbd5e1" />
                    <YAxis stroke="#cbd5e1" />
                    <Tooltip />
                    <Bar dataKey="count" fill="#6366f1" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card>
              <div className="text-sm font-semibold text-white">Donation Trend</div>
              <div className="mt-4 h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={donationTrend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="month" stroke="#cbd5e1" />
                    <YAxis stroke="#cbd5e1" />
                    <Tooltip />
                    <Line type="monotone" dataKey="total" stroke="#14b8a6" strokeWidth={3} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>

          <Card className="mt-6 overflow-hidden p-0">
            <div className="border-b border-white/10 p-4">
              <div className="text-sm font-semibold text-white">Recent Pending Adoptions</div>
            </div>
            <TableContainer>
              <Table>
                <TableHeader>
                  <tr>
                    <TableHead>Pet</TableHead>
                    <TableHead>Applicant</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </tr>
                </TableHeader>
                <TableBody>
                  {(dashboardQuery.data?.recentPendingAdoptions ?? []).map((row) => (
                    <TableRow key={row._id}>
                      <TableCell className="text-white">{(row.petId as any)?.name ?? String(row.petId)}</TableCell>
                      <TableCell className="text-slate-200">{(row.userId as any)?.name ?? String(row.userId)}</TableCell>
                      <TableCell className="text-slate-200">{new Date(row.requestDate).toLocaleString()}</TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-2">
                          <Button
                            variant="secondary"
                            onClick={() => reviewMutation.mutate({ id: row._id, status: 'Approved' })}
                          >
                            Approve
                          </Button>
                          <Button
                            variant="secondary"
                            onClick={() => reviewMutation.mutate({ id: row._id, status: 'Rejected' })}
                          >
                            Reject
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            {dashboardQuery.isLoading ? <div className="p-4 text-slate-200">Loading dashboard...</div> : null}
          </Card>
        </div>
      </div>
    </main>
  );
}
