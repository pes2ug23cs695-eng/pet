import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { cn } from '../lib/utils';
import type { PetFiltersMeta, PetType } from '../types';

export function LandingPage() {
  const nav = useNavigate();
  const [petType, setPetType] = useState<PetType | ''>('');
  const [stateFilter, setStateFilter] = useState('');
  const [city, setCity] = useState('');

  const filtersQuery = useQuery({
    queryKey: ['pets', 'filters', stateFilter],
    queryFn: async () => {
      const res = await api.get<PetFiltersMeta>('/pets/filters', {
        params: { state: stateFilter || undefined }
      });
      return res.data;
    }
  });

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="grid gap-8 md:grid-cols-2 md:items-center">
        <div>
          <div className="inline-flex rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-200">
            Pet Adoption & Shelter Management
          </div>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-white md:text-5xl">
            Find your new best friend — and keep shelters running smoothly.
          </h1>
          <p className="mt-4 text-lg text-slate-200">
            Browse pets, submit adoption requests, schedule meet-and-greets, donate, volunteer, and manage health records —
            all with role-based dashboards.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/pets">
              <Button>Browse Pets</Button>
            </Link>
            <Link to="/register">
              <Button variant="secondary">Create Account</Button>
            </Link>
          </div>

          <Card className="mt-6">
            <div className="text-sm font-semibold text-white">Find by Type and Location</div>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              <select
                className={cn(
                  'w-full rounded-lg border border-white/10 bg-slate-950/60 px-3 py-2 text-sm text-white outline-none',
                  'focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20'
                )}
                value={petType}
                onChange={(e) => setPetType(e.target.value as PetType | '')}
              >
                <option value="">Pet Type</option>
                {(filtersQuery.data?.petTypes ?? []).map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>

              <select
                className={cn(
                  'w-full rounded-lg border border-white/10 bg-slate-950/60 px-3 py-2 text-sm text-white outline-none',
                  'focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20'
                )}
                value={stateFilter}
                onChange={(e) => {
                  setStateFilter(e.target.value);
                  setCity('');
                }}
              >
                <option value="">State</option>
                {(filtersQuery.data?.states ?? []).map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>

              <select
                className={cn(
                  'w-full rounded-lg border border-white/10 bg-slate-950/60 px-3 py-2 text-sm text-white outline-none',
                  'focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20'
                )}
                value={city}
                onChange={(e) => setCity(e.target.value)}
              >
                <option value="">City</option>
                {(filtersQuery.data?.cities ?? []).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-3">
              <Button
                variant="secondary"
                onClick={() => {
                  const params = new URLSearchParams();
                  if (petType) params.set('petType', petType);
                  if (stateFilter) params.set('state', stateFilter);
                  if (city) params.set('city', city);
                  const query = params.toString();
                  nav(query ? `/pets?${query}` : '/pets');
                }}
              >
                Search Pets
              </Button>
            </div>
          </Card>

          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            <Card>
              <div className="text-sm font-semibold text-white">Colorful UI</div>
              <div className="mt-1 text-sm text-slate-300">Indigo / purple / teal theme with responsive cards.</div>
            </Card>
            <Card>
              <div className="text-sm font-semibold text-white">Role dashboards</div>
              <div className="mt-1 text-sm text-slate-300">Adopter, Staff, Volunteer, Admin, Vet.</div>
            </Card>
            <Card>
              <div className="text-sm font-semibold text-white">Mock payments</div>
              <div className="mt-1 text-sm text-slate-300">Safe demo checkout with in-app notifications.</div>
            </Card>
          </div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-brand-700/30 via-slate-900 to-tealish-500/20 p-6 shadow-xl">
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { title: 'Adopt', desc: 'Apply and track your request status.' },
              { title: 'Staff', desc: 'Manage pets, adoptions, kennels, and fosters.' },
              { title: 'Volunteer', desc: 'Select shifts, tasks, and log hours.' },
              { title: 'Vet', desc: 'Update treatments and vaccinations.' }
            ].map((x) => (
              <Card key={x.title} className="bg-slate-950/40">
                <div className="text-base font-semibold text-white">{x.title}</div>
                <div className="mt-1 text-sm text-slate-300">{x.desc}</div>
              </Card>
            ))}
          </div>
          <div className="mt-6 text-sm text-slate-300">
            Seed data includes sample accounts for every role.
          </div>
        </div>
      </div>
    </main>
  );
}
