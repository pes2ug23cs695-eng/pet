import { Card } from './ui/Card';

export function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <Card>
      <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</div>
      <div className="mt-2 text-2xl font-bold text-white">{value}</div>
    </Card>
  );
}
