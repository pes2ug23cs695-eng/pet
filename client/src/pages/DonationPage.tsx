import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { api } from '../lib/api';
import { Sidebar } from '../components/Sidebar';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useAuth } from '../state/auth';
import { useToast } from '../state/toast';

const schema = z.object({
  donorName: z.string().min(1, 'Donor name is required'),
  amount: z.coerce.number().positive('Amount must be greater than 0'),
  paymentMethod: z.enum(['upi', 'card', 'netbanking'], { message: 'Please select a payment method' })
});

type FormValues = z.input<typeof schema>;
type SubmitValues = z.output<typeof schema>;

type DonationResponse = {
  donation: {
    _id: string;
    amount: number;
    paymentMethod?: 'upi' | 'card' | 'netbanking';
    transactionId?: string;
  };
  payment: {
    success: boolean;
    transactionId: string;
    message: string;
  };
};

export function DonationPage() {
  const { user } = useAuth();
  const { push } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      donorName: user?.name ?? '',
      amount: 500,
      paymentMethod: 'upi'
    }
  });

  const mutation = useMutation({
    mutationFn: async (values: SubmitValues) => {
      const res = await api.post<DonationResponse>('/donations', values);
      return res.data;
    },
    onSuccess: (data) => {
      push({ title: 'Donation Successful', description: data.payment.message });
    },
    onError: (e: any) => {
      push({ title: 'Donation failed', description: e?.response?.data?.message || 'Please try again.' });
    }
  });

  const receiptNumber = useMemo(() => {
    const tx = mutation.data?.payment.transactionId;
    return tx ? `RCT-${tx}` : '';
  }, [mutation.data]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex gap-6">
        <Sidebar role={user!.role} />
        <div className="flex-1">
          <h1 className="text-3xl font-extrabold text-white">Donation</h1>
          <p className="mt-1 text-slate-200">Support shelter operations through secure mock payment.</p>

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <Card>
              <div className="text-sm font-semibold text-white">Donation Details</div>
              <form className="mt-4 space-y-4" onSubmit={form.handleSubmit((v) => mutation.mutate(schema.parse(v)))}>
                <div>
                  <label className="text-sm text-slate-200">Donor Name</label>
                  <div className="mt-1">
                    <Input {...form.register('donorName')} />
                  </div>
                  {form.formState.errors.donorName ? (
                    <div className="mt-1 text-sm text-rose-300">{form.formState.errors.donorName.message}</div>
                  ) : null}
                </div>

                <div>
                  <label className="text-sm text-slate-200">Amount (INR)</label>
                  <div className="mt-1">
                    <Input type="number" min={1} step={1} {...form.register('amount')} />
                  </div>
                  {form.formState.errors.amount ? (
                    <div className="mt-1 text-sm text-rose-300">{form.formState.errors.amount.message}</div>
                  ) : null}
                </div>

                <div>
                  <label className="text-sm text-slate-200">Payment Method</label>
                  <div className="mt-2 space-y-2">
                    <label className="flex items-center gap-2 text-sm text-slate-200">
                      <input type="radio" value="upi" {...form.register('paymentMethod')} /> UPI
                    </label>
                    <label className="flex items-center gap-2 text-sm text-slate-200">
                      <input type="radio" value="card" {...form.register('paymentMethod')} /> Card
                    </label>
                    <label className="flex items-center gap-2 text-sm text-slate-200">
                      <input type="radio" value="netbanking" {...form.register('paymentMethod')} /> Net Banking
                    </label>
                  </div>
                  {form.formState.errors.paymentMethod ? (
                    <div className="mt-1 text-sm text-rose-300">{form.formState.errors.paymentMethod.message}</div>
                  ) : null}
                </div>

                <Button type="submit" disabled={mutation.isPending}>
                  {mutation.isPending ? 'Processing payment...' : 'Donate Now'}
                </Button>
              </form>
            </Card>

            <Card>
              <div className="text-sm font-semibold text-white">Payment Status</div>
              {!mutation.data ? (
                <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-4 text-sm text-slate-300">
                  Complete the form to generate your donation receipt.
                </div>
              ) : (
                <div className="mt-4 animate-pulse rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-5">
                  <div className="text-lg font-semibold text-emerald-200">Payment Successful</div>
                  <div className="mt-2 text-sm text-slate-100">{mutation.data.payment.message}</div>
                  <div className="mt-4 grid gap-2 text-sm text-slate-200">
                    <div>Transaction ID: {mutation.data.payment.transactionId}</div>
                    <div>Receipt Number: {receiptNumber}</div>
                    <div>Amount: INR {mutation.data.donation.amount}</div>
                  </div>
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>
    </main>
  );
}
