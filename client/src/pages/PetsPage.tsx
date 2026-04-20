import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import type { PaginatedResponse, Pet, PetFiltersMeta, PetStatus, PetType } from '../types';
import { PetCard } from '../components/PetCard';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { cn } from '../lib/utils';

export function PetsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [q, setQ] = useState(() => searchParams.get('q') ?? '');
  const [petType, setPetType] = useState<PetType | ''>(() => (searchParams.get('petType') as PetType | null) ?? '');
  const [breed, setBreed] = useState(() => searchParams.get('breed') ?? '');
  const [stateFilter, setStateFilter] = useState(() => searchParams.get('state') ?? '');
  const [city, setCity] = useState(() => searchParams.get('city') ?? '');
  const [status, setStatus] = useState<PetStatus | ''>(() => (searchParams.get('status') as PetStatus | null) ?? '');
  const initialPage = Number(searchParams.get('page') ?? '1');
  const [page, setPage] = useState(Number.isFinite(initialPage) && initialPage > 0 ? Math.floor(initialPage) : 1);

  const pageSize = 9;

  useEffect(() => {
    setPage(1);
  }, [q, petType, breed, stateFilter, city, status]);

  useEffect(() => {
    const next = new URLSearchParams();
    if (q) next.set('q', q);
    if (petType) next.set('petType', petType);
    if (breed) next.set('breed', breed);
    if (stateFilter) next.set('state', stateFilter);
    if (city) next.set('city', city);
    if (status) next.set('status', status);
    if (page > 1) next.set('page', String(page));

    const nextString = next.toString();
    if (nextString !== searchParams.toString()) {
      setSearchParams(next, { replace: true });
    }
  }, [q, petType, breed, stateFilter, city, status, page, searchParams, setSearchParams]);

  const queryKey = useMemo(
    () => ['pets', { q, petType, breed, state: stateFilter, city, status, page, pageSize }],
    [q, petType, breed, stateFilter, city, status, page, pageSize]
  );

  const filtersQuery = useQuery({
    queryKey: ['pets', 'filters', stateFilter],
    queryFn: async () => {
      const res = await api.get<PetFiltersMeta>('/pets/filters', {
        params: { state: stateFilter || undefined }
      });
      return res.data;
    }
  });

  const filters = filtersQuery.data;

  const petsQuery = useQuery({
    queryKey,
    queryFn: async () => {
      const res = await api.get<Pet[] | PaginatedResponse<Pet>>('/pets', {
        params: {
          q,
          petType: petType || undefined,
          breed,
          state: stateFilter || undefined,
          city: city || undefined,
          status: status || undefined,
          page,
          limit: pageSize
        }
      });

      if (Array.isArray(res.data)) {
        return {
          items: res.data,
          page,
          limit: pageSize,
          total: res.data.length,
          totalPages: 1
        };
      }

      return res.data;
    }
  });

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-white">Browse Pets</h1>
          <p className="mt-1 text-slate-200">Search by pet type, state, city, and more.</p>
        </div>

        <div className="grid w-full gap-2 md:grid-cols-3 xl:grid-cols-6">
          <div>
            <div className="text-xs font-semibold text-slate-300">Search</div>
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name or breed…" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-300">Pet Type</div>
            <select
              className={cn(
                'w-full rounded-lg border border-white/10 bg-slate-950/60 px-3 py-2 text-sm text-white outline-none',
                'focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20'
              )}
              value={petType}
              onChange={(e) => setPetType(e.target.value as PetType | '')}
            >
              <option value="">All Types</option>
              {(filters?.petTypes ?? []).map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-300">State</div>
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
              <option value="">All States</option>
              {(filters?.states ?? []).map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-300">City</div>
            <select
              className={cn(
                'w-full rounded-lg border border-white/10 bg-slate-950/60 px-3 py-2 text-sm text-white outline-none',
                'focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20'
              )}
              value={city}
              onChange={(e) => setCity(e.target.value)}
            >
              <option value="">All Cities</option>
              {(filters?.cities ?? []).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-300">Breed</div>
            <select
              className={cn(
                'w-full rounded-lg border border-white/10 bg-slate-950/60 px-3 py-2 text-sm text-white outline-none',
                'focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20'
              )}
              value={breed}
              onChange={(e) => setBreed(e.target.value)}
            >
              <option value="">All Breeds</option>
              {(filters?.breeds ?? []).map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-300">Status</div>
            <select
              className={cn(
                'w-full rounded-lg border border-white/10 bg-slate-950/60 px-3 py-2 text-sm text-white outline-none',
                'focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20'
              )}
              value={status}
              onChange={(e) => setStatus(e.target.value as PetStatus | '')}
            >
              <option value="">All</option>
              {(filters?.statuses ?? ['Available', 'Pending', 'Adopted', 'UnderTreatment']).map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="mt-8">
        {petsQuery.isLoading ? <div className="text-slate-200">Loading pets…</div> : null}
        {petsQuery.isError ? <div className="text-rose-300">Failed to load pets.</div> : null}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(petsQuery.data?.items ?? []).map((p) => (
            <PetCard key={p._id} pet={p} />
          ))}
        </div>

        {petsQuery.data && petsQuery.data.items.length === 0 ? (
          <div className="mt-8 text-slate-200">No pets found.</div>
        ) : null}

        {petsQuery.data && petsQuery.data.totalPages > 1 ? (
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 p-3">
            <div className="text-sm text-slate-200">
              Page {petsQuery.data.page} of {petsQuery.data.totalPages} · {petsQuery.data.total} results
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={petsQuery.data.page <= 1 || petsQuery.isFetching}
              >
                Previous
              </Button>
              <Button
                variant="secondary"
                onClick={() => setPage((p) => Math.min(petsQuery.data!.totalPages, p + 1))}
                disabled={petsQuery.data.page >= petsQuery.data.totalPages || petsQuery.isFetching}
              >
                Next
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </main>
  );
}
