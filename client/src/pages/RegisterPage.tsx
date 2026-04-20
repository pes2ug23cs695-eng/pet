import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { useAuth } from '../state/auth';
import { useToast } from '../state/toast';
import { cn } from '../lib/utils';

const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Valid email required'),
  password: z.string().min(8, 'Minimum 8 characters'),
  role: z.enum(['adopter', 'volunteer', 'staff', 'vet']).default('adopter')
});

type FormValues = z.input<typeof schema>;

export function RegisterPage() {
  const nav = useNavigate();
  const { register: registerUser } = useAuth();
  const { push } = useToast();
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '', password: '', role: 'adopter' }
  });

  return (
    <main className="mx-auto max-w-lg px-4 py-10">
      <Card>
        <h2 className="text-xl font-bold text-white">Create account</h2>
        <p className="mt-1 text-sm text-slate-300">Staff / Volunteer / Vet accounts require admin approval.</p>

        <form
          className="mt-6 space-y-4"
          onSubmit={form.handleSubmit(async (values) => {
            setServerError(null);
            try {
              const res = await registerUser(values);
              if (res.pendingApproval) {
                push({ title: 'Registered!', description: 'Your account is pending admin approval.' });
                nav('/login');
                return;
              }
              push({ title: 'Welcome!', description: 'Account created successfully.' });
              nav('/dashboard');
            } catch (e: any) {
              const msg = e?.response?.data?.message || 'Registration failed';
              setServerError(msg);
            }
          })}
        >
          <div>
            <label className="text-sm text-slate-200">Name</label>
            <div className="mt-1">
              <Input placeholder="Your name" {...form.register('name')} />
            </div>
            {form.formState.errors.name ? (
              <div className="mt-1 text-sm text-rose-300">{form.formState.errors.name.message}</div>
            ) : null}
          </div>

          <div>
            <label className="text-sm text-slate-200">Email</label>
            <div className="mt-1">
              <Input type="email" placeholder="you@example.com" {...form.register('email')} />
            </div>
            {form.formState.errors.email ? (
              <div className="mt-1 text-sm text-rose-300">{form.formState.errors.email.message}</div>
            ) : null}
          </div>

          <div>
            <label className="text-sm text-slate-200">Password</label>
            <div className="mt-1">
              <Input type="password" placeholder="Minimum 8 characters" {...form.register('password')} />
            </div>
            {form.formState.errors.password ? (
              <div className="mt-1 text-sm text-rose-300">{form.formState.errors.password.message}</div>
            ) : null}
          </div>

          <div>
            <label className="text-sm text-slate-200">Role</label>
            <div className="mt-1">
              <select
                className={cn(
                  'w-full rounded-lg border border-white/10 bg-slate-950/60 px-3 py-2 text-sm text-white outline-none',
                  'focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20'
                )}
                {...form.register('role')}
              >
                <option value="adopter">Adopter</option>
                <option value="volunteer">Volunteer</option>
                <option value="staff">Shelter Staff</option>
                <option value="vet">Veterinarian</option>
              </select>
            </div>
          </div>

          {serverError ? <div className="text-sm text-rose-300">{serverError}</div> : null}

          <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? 'Creating…' : 'Create account'}
          </Button>

          <div className="text-sm text-slate-300">
            Already have an account?{' '}
            <Link to="/login" className="text-brand-300 hover:underline">
              Login
            </Link>
          </div>
        </form>
      </Card>
    </main>
  );
}
