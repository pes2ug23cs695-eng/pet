import { NavLink } from 'react-router-dom';
import { cn } from '../lib/utils';
import type { Role } from '../types';

function itemClass({ isActive }: { isActive: boolean }) {
  return cn(
    'block rounded-xl px-3 py-2 text-sm text-slate-200 hover:bg-white/10',
    isActive && 'bg-white/10 text-white'
  );
}

export function Sidebar({ role }: { role: Role }) {
  const items: Array<{ to: string; label: string; roles?: Role[] }> = [
    { to: '/dashboard', label: 'Overview' },
    { to: '/pets', label: 'Browse Pets' },
    { to: '/notifications', label: 'Notifications' },
    { to: '/my-applications', label: 'My Adoptions', roles: ['adopter'] },
    { to: '/meetings', label: 'Meet & Greet', roles: ['adopter'] },
    { to: '/donations', label: 'Donations', roles: ['adopter'] },
    { to: '/volunteer/dashboard', label: 'Volunteer', roles: ['volunteer'] },
    { to: '/staff/panel', label: 'Staff Panel', roles: ['staff', 'admin'] },
    { to: '/vet/panel', label: 'Vet Panel', roles: ['vet', 'admin'] },
    { to: '/admin/dashboard', label: 'Admin', roles: ['admin'] }
  ];

  return (
    <aside className="hidden w-64 shrink-0 md:block">
      <div className="sticky top-[72px] rounded-2xl border border-white/10 bg-slate-900/40 p-3">
        <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Menu</div>
        <div className="space-y-1">
          {items
            .filter((i) => !i.roles || i.roles.includes(role))
            .map((i) => (
              <NavLink key={i.to} to={i.to} className={itemClass}>
                {i.label}
              </NavLink>
            ))}
        </div>
      </div>
    </aside>
  );
}
