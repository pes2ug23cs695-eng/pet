import { useMemo } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import type { Pet } from '../types';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { useAuth } from '../state/auth';
import { useToast } from '../state/toast';

const apiBase = ((import.meta as any).env?.VITE_API_URL || 'http://localhost:5003').replace(/\/$/, '');

const fallbackImageByType: Record<Pet['petType'], string> = {
  Dog: 'https://placedog.net/1200/800?id=31',
  Cat: 'https://cdn2.thecatapi.com/images/9j5.jpg',
  'Small Pet': 'https://loremflickr.com/1200/800/rabbit?lock=31',
  Bird: 'https://loremflickr.com/1200/800/parrot?lock=32',
  Fish: 'https://loremflickr.com/1200/800/fish?lock=33',
  Reptile: 'https://loremflickr.com/1200/800/lizard?lock=34',
  Other: 'https://loremflickr.com/1200/800/pet?lock=35'
};

function resolvePetImage(image: string | undefined, petType: Pet['petType']) {
  if (image && /^https?:\/\//i.test(image)) return image;
  if (image) return `${apiBase}${image}`;
  return fallbackImageByType[petType] ?? fallbackImageByType.Other;
}

export function PetDetailsPage() {
  const { id } = useParams();
  const nav = useNavigate();
  const qc = useQueryClient();
  const { user } = useAuth();
  const { push } = useToast();

  const petQuery = useQuery({
    queryKey: ['pet', id],
    queryFn: async () => {
      const res = await api.get<Pet>(`/pets/${id}`);
      return res.data;
    },
    enabled: !!id
  });

  const submitMutation = useMutation({
    mutationFn: async (petId: string) => {
      const res = await api.post('/adoptions', { petId });
      return res.data;
    },
    onSuccess: async () => {
      push({ title: 'Submitted!', description: 'Your adoption request was submitted.' });
      await qc.invalidateQueries({ queryKey: ['pets'] });
      nav('/adoptions');
    },
    onError: (e: any) => {
      push({ title: 'Could not submit', description: e?.response?.data?.message || 'Try again.' });
    }
  });

  const imgUrls = useMemo(() => {
    const p = petQuery.data;
    if (!p) return [];
    if (!p.images?.length) return [resolvePetImage(undefined, p.petType)];
    return p.images.map((x) => resolvePetImage(x, p.petType));
  }, [petQuery.data]);

  if (petQuery.isLoading) {
    return <main className="mx-auto max-w-4xl px-4 py-10 text-slate-200">Loading…</main>;
  }

  if (petQuery.isError || !petQuery.data) {
    return <main className="mx-auto max-w-4xl px-4 py-10 text-rose-300">Pet not found.</main>;
  }

  const pet = petQuery.data;

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold text-white">{pet.name}</h1>
          <div className="mt-1 text-slate-200">{pet.petType} · {pet.breed} · {pet.age} yrs · {pet.gender}</div>
          <div className="mt-1 text-sm text-slate-300">
            Location: {pet.city}, {pet.state}
          </div>
        </div>
        <Badge>{pet.status}</Badge>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <Card className="p-0 overflow-hidden">
          <div className="aspect-[4/3] bg-gradient-to-br from-brand-700/30 via-slate-900 to-tealish-500/20">
            <img src={imgUrls[0]} alt={pet.name} className="h-full w-full object-cover" />
          </div>
          {imgUrls.length > 1 ? (
            <div className="grid grid-cols-4 gap-2 p-3">
              {imgUrls.slice(1, 5).map((src) => (
                <img key={src} src={src} className="aspect-square w-full rounded-lg object-cover" />
              ))}
            </div>
          ) : null}
        </Card>

        <Card>
          <div className="text-sm font-semibold text-white">About</div>
          <div className="mt-2 text-sm text-slate-200">
            {pet.comment || 'This lovable pet is waiting for a forever home. Apply for adoption or schedule a meet-and-greet.'}
          </div>
          <div className="mt-4 grid gap-2 text-sm text-slate-200">
            <div>
              <span className="font-semibold text-white">Lifespan:</span> {pet.lifespan || 'N/A'}
            </div>
            <div>
              <span className="font-semibold text-white">Color:</span> {pet.color || 'N/A'}
            </div>
          </div>
          {pet.traits?.length ? (
            <div className="mt-4 flex flex-wrap gap-2">
              {pet.traits.map((trait) => (
                <span key={trait} className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-xs text-slate-100">
                  {trait}
                </span>
              ))}
            </div>
          ) : null}

          <div className="mt-6 flex flex-wrap gap-3">
            {user?.role === 'adopter' ? (
              <Button
                disabled={pet.status !== 'Available' || submitMutation.isPending}
                onClick={() => submitMutation.mutate(pet._id)}
              >
                {submitMutation.isPending ? 'Submitting…' : 'Apply for Adoption'}
              </Button>
            ) : (
              <Link to="/login">
                <Button>Login to Apply</Button>
              </Link>
            )}

            {user?.role === 'adopter' ? (
              <Link to={`/meetings?petId=${pet._id}`}>
                <Button variant="secondary">Schedule Meet & Greet</Button>
              </Link>
            ) : null}

            <Link to="/pets">
              <Button variant="ghost">Back to list</Button>
            </Link>
          </div>

          {pet.status !== 'Available' ? (
            <div className="mt-4 text-sm text-amber-200">Currently not available for new adoption requests.</div>
          ) : null}
        </Card>
      </div>
    </main>
  );
}
