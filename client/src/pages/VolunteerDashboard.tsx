import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { Sidebar } from '../components/Sidebar';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useAuth } from '../state/auth';
import { useToast } from '../state/toast';

type Shift = {
  _id: string;
  date: string;
  shift?: 'Morning' | 'Afternoon' | 'Evening';
  taskDescription?: string;
  tasks: string[];
  hours: number;
};

const schema = z.object({
  date: z.string().min(1, 'Date is required'),
  shift: z.enum(['Morning', 'Afternoon', 'Evening']),
  taskDescription: z.string().min(1, 'Task description is required')
});

type FormValues = z.infer<typeof schema>;

export function VolunteerDashboard() {
  const { user } = useAuth();
  const { push } = useToast();
  const qc = useQueryClient();

  const shiftsQuery = useQuery({
    queryKey: ['volunteer', 'shifts'],
    queryFn: async () => (await api.get<Shift[]>('/volunteer/shifts')).data
  });

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      date: '',
      shift: 'Morning',
      taskDescription: 'Feeding and kennel cleaning'
    }
  });

  const addShiftMutation = useMutation({
    mutationFn: async (values: FormValues) => {
      const res = await api.post('/volunteer/shifts/select', {
        date: new Date(values.date),
        shift: values.shift,
        taskDescription: values.taskDescription,
        tasks: [values.taskDescription]
      });
      return res.data;
    },
    onSuccess: async () => {
      push({ title: 'Shift registered' });
      form.reset({ date: '', shift: 'Morning', taskDescription: 'Feeding and kennel cleaning' });
      await qc.invalidateQueries({ queryKey: ['volunteer', 'shifts'] });
    }
  });

  const logHoursMutation = useMutation({
    mutationFn: async (params: { shiftId: string; hours: number }) => {
      const res = await api.post('/volunteer/log-hours', params);
      return res.data;
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['volunteer', 'shifts'] });
    }
  });

  const totalHours = useMemo(
    () => (shiftsQuery.data ?? []).reduce((acc, shift) => acc + (shift.hours || 0), 0),
    [shiftsQuery.data]
  );

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex gap-6">
        <Sidebar role={user!.role} />
        <div className="flex-1">
          <h1 className="text-3xl font-extrabold text-white">Volunteer Dashboard</h1>
          <p className="mt-1 text-slate-200">Manage upcoming shifts and log your contribution hours.</p>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <Card>
              <div className="text-sm font-semibold text-white">Register New Shift</div>
              <form className="mt-4 space-y-3" onSubmit={form.handleSubmit((v) => addShiftMutation.mutate(v))}>
                <div>
                  <label className="text-sm text-slate-200">Date</label>
                  <div className="mt-1">
                    <Input type="date" {...form.register('date')} />
                  </div>
                  {form.formState.errors.date ? (
                    <div className="mt-1 text-sm text-rose-300">{form.formState.errors.date.message}</div>
                  ) : null}
                </div>
                <div>
                  <label className="text-sm text-slate-200">Shift</label>
                  <select
                    className="mt-1 w-full rounded-lg border border-white/10 bg-slate-950/60 px-3 py-2 text-sm text-white"
                    {...form.register('shift')}
                  >
                    <option value="Morning">Morning</option>
                    <option value="Afternoon">Afternoon</option>
                    <option value="Evening">Evening</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm text-slate-200">Task Description</label>
                  <div className="mt-1">
                    <Input {...form.register('taskDescription')} />
                  </div>
                  {form.formState.errors.taskDescription ? (
                    <div className="mt-1 text-sm text-rose-300">{form.formState.errors.taskDescription.message}</div>
                  ) : null}
                </div>
                <Button type="submit" disabled={addShiftMutation.isPending}>
                  {addShiftMutation.isPending ? 'Saving...' : 'Register Shift'}
                </Button>
              </form>
            </Card>

            <Card>
              <div className="text-sm font-semibold text-white">Total Logged Hours</div>
              <div className="mt-2 text-4xl font-extrabold text-white">{totalHours}</div>
              <div className="mt-1 text-sm text-slate-300">Keep up the great work helping shelter pets.</div>
            </Card>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {(shiftsQuery.data ?? []).map((shift) => (
              <Card key={shift._id} className="border border-white/10 bg-slate-950/40">
                <div className="text-xs uppercase tracking-wider text-slate-400">{new Date(shift.date).toDateString()}</div>
                <div className="mt-1 text-lg font-semibold text-white">{shift.shift ?? 'Shift'}</div>
                <div className="mt-2 text-sm text-slate-200">{shift.taskDescription || shift.tasks.join(', ') || 'General help'}</div>

                <div className="mt-4 flex items-center gap-2">
                  <Input
                    type="number"
                    min={0}
                    max={24}
                    defaultValue={shift.hours}
                    className="w-24"
                    onBlur={(e) => {
                      const hours = Number(e.target.value);
                      if (!Number.isFinite(hours)) return;
                      logHoursMutation.mutate({ shiftId: shift._id, hours });
                    }}
                  />
                  <span className="text-sm text-slate-300">hours</span>
                </div>
              </Card>
            ))}
          </div>

          {shiftsQuery.isLoading ? <div className="mt-4 text-slate-200">Loading shifts...</div> : null}
          {shiftsQuery.data && shiftsQuery.data.length === 0 ? (
            <div className="mt-4 text-slate-200">No shifts yet. Register your first shift above.</div>
          ) : null}
        </div>
      </div>
    </main>
  );
}
