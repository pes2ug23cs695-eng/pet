import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import type { Pet } from '../types';
import { Sidebar } from '../components/Sidebar';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useAuth } from '../state/auth';
import { useToast } from '../state/toast';
import { cn } from '../lib/utils';

const schema = z.object({
  petId: z.string().min(1, 'Select a pet'),
  proposedDate: z.string().min(1, 'Pick a date/time'),
  notes: z.string().optional()
});

type FormValues = z.infer<typeof schema>;

export function MeetingsPage() {
  const { user } = useAuth();
  const { push } = useToast();
  const qc = useQueryClient();
  const [params] = useSearchParams();

  const petsQuery = useQuery({
    queryKey: ['pets', 'all'],
    queryFn: async () => (await api.get<Pet[]>('/pets')).data
  });

  const meetingsQuery = useQuery({
    queryKey: ['meetings', 'me'],
    queryFn: async () => (await api.get<any[]>('/meetings/me')).data
  });

  const defaultPetId = params.get('petId') || '';

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      petId: defaultPetId,
      proposedDate: '',
      notes: ''
    }
  });

  const mutation = useMutation({
    mutationFn: async (values: FormValues) => {
      const res = await api.post('/meetings', {
        petId: values.petId,
        proposedDate: new Date(values.proposedDate),
        notes: values.notes
      });
      return res.data;
    },
    onSuccess: async () => {
      push({ title: 'Request sent', description: 'Meeting request submitted.' });
      form.reset({ petId: '', proposedDate: '', notes: '' });
      await qc.invalidateQueries({ queryKey: ['meetings', 'me'] });
    },
    onError: (e: any) => {
      push({ title: 'Could not schedule', description: e?.response?.data?.message || 'Try again.' });
    }
  });

  const pets = useMemo(() => petsQuery.data ?? [], [petsQuery.data]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex gap-6">
        <Sidebar role={user!.role} />
        <div className="flex-1">
          <h1 className="text-3xl font-extrabold text-white">Meet & Greet</h1>
          <p className="mt-1 text-slate-200">Schedule visits with pets before adoption.</p>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <Card>
              <div className="text-sm font-semibold text-white">Create Meeting Request</div>

              <form className="mt-4 space-y-4" onSubmit={form.handleSubmit((v) => mutation.mutate(v))}>
                <div>
                  <label className="text-sm text-slate-200">Pet</label>
                  <div className="mt-1">
                    <select
                      className={cn(
                        'w-full rounded-lg border border-white/10 bg-slate-950/60 px-3 py-2 text-sm text-white outline-none',
                        'focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20'
                      )}
                      {...form.register('petId')}
                    >
                      <option value="">Select a pet...</option>
                      {pets.map((p) => (
                        <option key={p._id} value={p._id}>
                          {p.name} ({p.status})
                        </option>
                      ))}
                    </select>
                  </div>
                  {form.formState.errors.petId ? (
                    <div className="mt-1 text-sm text-rose-300">{form.formState.errors.petId.message}</div>
                  ) : null}
                </div>

                <div>
                  <label className="text-sm text-slate-200">Proposed Date</label>
                  <div className="mt-1">
                    <Input type="datetime-local" {...form.register('proposedDate')} />
                  </div>
                  {form.formState.errors.proposedDate ? (
                    <div className="mt-1 text-sm text-rose-300">{form.formState.errors.proposedDate.message}</div>
                  ) : null}
                </div>

                <div>
                  <label className="text-sm text-slate-200">Notes</label>
                  <div className="mt-1">
                    <Input placeholder="Preferred timing or details" {...form.register('notes')} />
                  </div>
                </div>

                <Button type="submit" disabled={mutation.isPending}>
                  {mutation.isPending ? 'Submitting...' : 'Submit Request'}
                </Button>
              </form>
            </Card>

            <Card>
              <div className="text-sm font-semibold text-white">My Meetings</div>
              <div className="mt-3 space-y-2">
                {(meetingsQuery.data ?? []).map((meeting) => (
                  <div key={meeting._id} className="rounded-lg border border-white/10 bg-white/5 p-3">
                    <div className="text-sm text-white">
                      {meeting.petId?.name ?? 'Pet'} · {new Date(meeting.proposedDate).toLocaleString()}
                    </div>
                    <div className="mt-1 text-xs text-slate-400">Status: {meeting.status}</div>
                    {meeting.notes ? <div className="mt-1 text-xs text-slate-300">Notes: {meeting.notes}</div> : null}
                  </div>
                ))}
                {meetingsQuery.isLoading ? <div className="text-slate-200">Loading...</div> : null}
                {meetingsQuery.data && meetingsQuery.data.length === 0 ? (
                  <div className="text-slate-200">No meetings requested yet.</div>
                ) : null}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </main>
  );
}
