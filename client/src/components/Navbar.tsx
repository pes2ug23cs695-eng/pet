import { useMemo, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Bell as BellIcon, PawPrint, LogOut, Moon, Sun } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../state/auth';
import { api } from '../lib/api';
import type { Notification } from '../types';
import { Button } from './ui/Button';
import { cn } from '../lib/utils';
import { useTheme } from '../state/theme';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn('rounded-lg px-3 py-2 text-sm text-slate-200 hover:bg-white/10', isActive && 'bg-white/10 text-white');

function timeAgo(date: string) {
  const diffMs = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [openBell, setOpenBell] = useState(false);

  const unreadQuery = useQuery({
    queryKey: ['notifications', 'unread', 'navbar'],
    queryFn: async () => (await api.get<Notification[]>('/notifications/me', { params: { unreadOnly: true } })).data,
    enabled: !!user,
    refetchInterval: 15000
  });

  const unread = unreadQuery.data ?? [];
  const preview = useMemo(() => unread.slice(0, 5), [unread]);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/60 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2 text-white">
          <span className="rounded-lg bg-gradient-to-r from-brand-600 to-tealish-500 p-2">
            <PawPrint className="h-5 w-5" />
          </span>
          <span className="font-semibold">PetPal</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          <NavLink to="/pets" className={navLinkClass}>
            Pets
          </NavLink>
          {user ? (
            <>
              <NavLink to="/dashboard" className={navLinkClass}>
                Dashboard
              </NavLink>
            </>
          ) : null}
        </nav>

        <div className="flex items-center gap-2">
          <Button variant="ghost" onClick={toggleTheme} aria-label="Toggle theme">
            {theme === 'dark' ? <Sun className="mr-2 h-4 w-4" /> : <Moon className="mr-2 h-4 w-4" />}
            {theme === 'dark' ? 'Light' : 'Dark'}
          </Button>

          {user ? (
            <div className="relative">
              <Button variant="secondary" onClick={() => setOpenBell((v) => !v)}>
                <BellIcon className="h-4 w-4" />
                {unread.length > 0 ? (
                  <span className="ml-2 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-rose-600 px-1 text-xs text-white">
                    {unread.length}
                  </span>
                ) : null}
              </Button>

              {openBell ? (
                <div className="absolute right-0 top-12 z-50 w-80 rounded-xl border border-white/10 bg-slate-950 p-3 shadow-2xl">
                  <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Unread Notifications</div>
                  <div className="space-y-2">
                    {preview.map((n) => (
                      <div key={n._id} className="rounded-lg border border-white/10 bg-white/5 p-2">
                        <div className="text-sm text-white">{n.message}</div>
                        <div className="mt-1 text-xs text-slate-400">{timeAgo(n.createdAt)}</div>
                      </div>
                    ))}
                    {preview.length === 0 ? <div className="text-sm text-slate-300">No unread notifications.</div> : null}
                  </div>
                  <div className="mt-3 border-t border-white/10 pt-2 text-right">
                    <Link to="/notifications" className="text-sm text-brand-300 hover:underline" onClick={() => setOpenBell(false)}>
                      View all
                    </Link>
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}

          {user ? (
            <>
              <span className="hidden text-sm text-slate-200 md:inline">
                {user.name} · {user.role}
              </span>
              <Button variant="secondary" onClick={logout}>
                <LogOut className="mr-2 h-4 w-4" /> Logout
              </Button>
            </>
          ) : (
            <>
              <Link to="/login">
                <Button variant="secondary">Login</Button>
              </Link>
              <Link to="/register">
                <Button>Register</Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
