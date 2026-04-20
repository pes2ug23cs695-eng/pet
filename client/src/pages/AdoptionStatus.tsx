import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import type { AdoptionRequest, PaginatedResponse, Pet } from '../types';
import { Sidebar } from '../components/Sidebar';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { useAuth } from '../state/auth';

function getPetName(pet: AdoptionRequest['petId']) {
  if (typeof pet === 'string') return pet;
  return (pet as Pet).name;
}

function statusClass(status: AdoptionRequest['status']) {
  if (status === 'Submitted') return 'bg-orange-500/20 text-orange-200 border-orange-500/30';
  if (status === 'Approved') return 'bg-emerald-500/20 text-emerald-200 border-emerald-500/30';
  if (status === 'Rejected') return 'bg-rose-500/20 text-rose-200 border-rose-500/30';
  return 'bg-blue-500/20 text-blue-200 border-blue-500/30';
}

export function AdoptionStatus() {
  const { user } = useAuth();

  const adoptionsQuery = useQuery({
    queryKey: ['my-adoptions'],
    queryFn: async () => {
      const res = await api.get<AdoptionRequest[] | PaginatedResponse<AdoptionRequest>>('/adoptions/me');
      return Array.isArray(res.data) ? res.data : res.data.items;
    }
  });

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex gap-6">
        <Sidebar role={user!.role} />
        <div className="flex-1">
          <h1 className="text-3xl font-extrabold text-white">My Applications</h1>
          <p className="mt-1 text-slate-200">Track the status of your adoption requests.</p>

          <Card className="mt-6 overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-white/5 text-xs uppercase tracking-wider text-slate-300">
                  <tr>
                    <th className="px-4 py-3">Pet Name</th>
                    <th className="px-4 py-3">Date Submitted</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {(adoptionsQuery.data ?? []).map((a) => (
                    <tr key={a._id} className="border-t border-white/10">
                      <td className="px-4 py-3 text-white">{getPetName(a.petId)}</td>
                      <td className="px-4 py-3 text-slate-200">{new Date(a.requestDate).toLocaleString()}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex rounded-full border px-2 py-1 text-xs font-semibold ${statusClass(a.status)}`}>
                          {a.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-2">
                          <Link to="/pets">
                            <Button variant="secondary">Browse Pets</Button>
                          </Link>
                          <Link to="/notifications">
                            <Button variant="ghost">View Alerts</Button>
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {adoptionsQuery.isLoading ? <div className="p-4 text-slate-200">Loading applications...</div> : null}
            {adoptionsQuery.data && adoptionsQuery.data.length === 0 ? (
              <div className="p-4 text-slate-200">No adoption applications yet.</div>
            ) : null}
          </Card>
        </div>
      </div>
    </main>
  );
}
