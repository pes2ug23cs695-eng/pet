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

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

type FormValues = z.infer<typeof schema>;

export function LoginPage() {
  const nav = useNavigate();
  const { login } = useAuth();
  const { push } = useToast();
  const [serverError, setServerError] = useState<string | null>(null);
  const isPendingApproval = serverError === 'Account pending approval';

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' }
  });

  return (
    <main className="mx-auto max-w-lg px-4 py-10">
      <Card>
        <h2 className="text-xl font-bold text-white">Login</h2>
        <p className="mt-1 text-sm text-slate-300">Use a seeded account or your registered credentials.</p>

        <form
          className="mt-6 space-y-4"
          onSubmit={form.handleSubmit(async (values) => {
            setServerError(null);
            try {
              await login(values.email, values.password);
              push({ title: 'Welcome back!', description: 'Logged in successfully.' });
              nav('/dashboard');
            } catch (e: any) {
              const msg = e?.response?.data?.message || 'Login failed';
              setServerError(msg);
            }
          })}
        >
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
              <Input type="password" placeholder="••••••••" {...form.register('password')} />
            </div>
            {form.formState.errors.password ? (
              <div className="mt-1 text-sm text-rose-300">{form.formState.errors.password.message}</div>
            ) : null}
          </div>

          {serverError ? <div className="text-sm text-rose-300">{serverError}</div> : null}
          {isPendingApproval ? (
            <div className="text-xs text-amber-200">
              Staff, Volunteer, and Vet accounts need admin approval before first login.
            </div>
          ) : null}

          <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? 'Signing in…' : 'Sign in'}
          </Button>

          <div className="text-sm text-slate-300">
            No account?{' '}
            <Link to="/register" className="text-brand-300 hover:underline">
              Register
            </Link>
          </div>
        </form>
      </Card>
    </main>
  );
}
