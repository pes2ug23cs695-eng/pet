import { Link } from 'react-router-dom';
import type { Pet } from '../types';
import { Card } from './ui/Card';
import { Badge } from './ui/Badge';

const apiBase = ((import.meta as any).env?.VITE_API_URL || 'http://localhost:5003').replace(/\/$/, '');

const fallbackImageByType: Record<Pet['petType'], string> = {
  Dog: 'https://placedog.net/1200/800?id=21',
  Cat: 'https://cdn2.thecatapi.com/images/MTY3ODIyMQ.jpg',
  'Small Pet': 'https://loremflickr.com/1200/800/rabbit?lock=21',
  Bird: 'https://loremflickr.com/1200/800/parrot?lock=22',
  Fish: 'https://loremflickr.com/1200/800/fish?lock=23',
  Reptile: 'https://loremflickr.com/1200/800/lizard?lock=24',
  Other: 'https://loremflickr.com/1200/800/pet?lock=25'
};

function resolvePetImage(image: string | undefined, petType: Pet['petType']) {
  if (image && /^https?:\/\//i.test(image)) return image;
  if (image) return `${apiBase}${image}`;
  return fallbackImageByType[petType] ?? fallbackImageByType.Other;
}

function statusColor(status: Pet['status']) {
  if (status === 'Available') return 'border-teal-500/30 bg-teal-500/10 text-teal-200';
  if (status === 'Pending') return 'border-amber-500/30 bg-amber-500/10 text-amber-200';
  if (status === 'Adopted') return 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200';
  return 'border-fuchsia-500/30 bg-fuchsia-500/10 text-fuchsia-200';
}

export function PetCard({ pet }: { pet: Pet }) {
  const img = resolvePetImage(pet.images?.[0], pet.petType);

  return (
    <Link to={`/pets/${pet._id}`} className="block">
      <Card className="group h-full overflow-hidden p-0">
        <div className="aspect-[4/3] w-full bg-gradient-to-br from-brand-700/30 via-slate-900 to-tealish-500/20">
          <img src={img} alt={pet.name} className="h-full w-full object-cover opacity-90" />
        </div>
        <div className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-lg font-semibold text-white group-hover:underline">{pet.name}</div>
              <div className="text-sm text-slate-300">{pet.petType} · {pet.breed} · {pet.age} yrs · {pet.gender}</div>
              {(pet.lifespan || pet.color) && (
                <div className="mt-1 text-xs text-slate-300">
                  {pet.lifespan ? `Lifespan: ${pet.lifespan}` : 'Lifespan: N/A'}
                  {pet.color ? ` · Color: ${pet.color}` : ''}
                </div>
              )}
              {pet.traits?.length ? (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {pet.traits.slice(0, 3).map((trait) => (
                    <span key={trait} className="rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-[11px] text-slate-200">
                      {trait}
                    </span>
                  ))}
                </div>
              ) : null}
              <div className="mt-1 text-xs text-slate-400">
                {pet.city}, {pet.state}
              </div>
            </div>
            <Badge className={statusColor(pet.status)}>{pet.status}</Badge>
          </div>
        </div>
      </Card>
    </Link>
  );
}
