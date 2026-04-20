import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import type { AdoptionRequest, PaginatedResponse, Pet, PetStatus, PetType } from '../types';
import { Sidebar } from '../components/Sidebar';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeader,
  TableRow
} from '../components/ui/Table';
import { useAuth } from '../state/auth';
import { useToast } from '../state/toast';
import { cn } from '../lib/utils';

type FosterPlacement = {
  _id: string;
  fosterParentName: string;
  fosterParentContact: string;
  startDate: string;
  endDate?: string;
  petId: { _id: string; name: string; status: string } | string;
};

type HealthRecord = { petId: string; vaccinations: string[]; treatments: string[]; lastCheckupDate?: string | null };

type Tab = 'pets' | 'adoptions' | 'kennels' | 'health' | 'fosters';

export function StaffPanel() {
  const { user } = useAuth();
  const { push } = useToast();
  const qc = useQueryClient();
  const [tab, setTab] = useState<Tab>('pets');
  const [openAdd, setOpenAdd] = useState(false);
  const [healthPetId, setHealthPetId] = useState('');

  const petsQuery = useQuery({
    queryKey: ['pets', 'staff'],
    queryFn: async () => (await api.get<Pet[]>('/pets')).data
  });

  const adoptionsQuery = useQuery({
    queryKey: ['adoptions', 'staff'],
    queryFn: async () => {
      const res = await api.get<AdoptionRequest[] | PaginatedResponse<AdoptionRequest>>('/adoptions');
      return Array.isArray(res.data) ? res.data : res.data.items;
    }
  });

  const fosterQuery = useQuery({
    queryKey: ['foster', 'active'],
    queryFn: async () => (await api.get<FosterPlacement[]>('/foster')).data
  });

  const healthQuery = useQuery({
    queryKey: ['health', healthPetId],
    queryFn: async () => (await api.get<HealthRecord>(`/health/${healthPetId}`)).data,
    enabled: !!healthPetId
  });

  const createPetMutation = useMutation({
    mutationFn: async (params: {
      name: string;
      petType: PetType;
      breed: string;
      age: number;
      gender: string;
      state: string;
      city: string;
      status: PetStatus;
      images?: FileList | null;
    }) => {
      const fd = new FormData();
      fd.set('name', params.name);
      fd.set('petType', params.petType);
      fd.set('species', params.petType);
      fd.set('breed', params.breed);
      fd.set('age', String(params.age));
      fd.set('gender', params.gender);
      fd.set('state', params.state);
      fd.set('city', params.city);
      fd.set('status', params.status);
      if (params.images) Array.from(params.images).forEach((f) => fd.append('images', f));
      return (await api.post('/pets', fd, { headers: { 'Content-Type': 'multipart/form-data' } })).data;
    },
    onSuccess: async () => {
      push({ title: 'Pet added' });
      setOpenAdd(false);
      await qc.invalidateQueries({ queryKey: ['pets', 'staff'] });
    }
  });

  const updatePetMutation = useMutation({
    mutationFn: async (params: { id: string; status: PetStatus; shelterId?: string }) => {
      const fd = new FormData();
      fd.set('status', params.status);
      if (params.shelterId !== undefined) fd.set('shelterId', params.shelterId);
      return (await api.put(`/pets/${params.id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })).data;
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['pets', 'staff'] });
    }
  });

  const deletePetMutation = useMutation({
    mutationFn: async (id: string) => (await api.delete(`/pets/${id}`)).data,
    onSuccess: async () => {
      push({ title: 'Pet deleted' });
      await qc.invalidateQueries({ queryKey: ['pets', 'staff'] });
    }
  });

  const reviewMutation = useMutation({
    mutationFn: async (params: { id: string; status: AdoptionRequest['status'] }) =>
      (await api.patch(`/adoptions/${params.id}`, { status: params.status })).data,
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['adoptions', 'staff'] });
      await qc.invalidateQueries({ queryKey: ['pets', 'staff'] });
    }
  });

  const assignKennelMutation = useMutation({
    mutationFn: async (params: { petId: string; shelterId: string }) =>
      (await api.post('/kennels/assign', params)).data,
    onSuccess: async () => {
      push({ title: 'Kennel updated' });
      await qc.invalidateQueries({ queryKey: ['pets', 'staff'] });
    }
  });

  const releaseKennelMutation = useMutation({
    mutationFn: async (petId: string) => {
      const fd = new FormData();
      fd.set('shelterId', '');
      fd.set('status', 'Available');
      return (await api.put(`/pets/${petId}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })).data;
    },
    onSuccess: async () => {
      push({ title: 'Pet released from kennel' });
      await qc.invalidateQueries({ queryKey: ['pets', 'staff'] });
    }
  });

  const updateHealthMutation = useMutation({
    mutationFn: async (params: { petId: string; vaccinations: string[]; treatments: string[] }) => {
      return (
        await api.put(`/health/${params.petId}`, {
          vaccinations: params.vaccinations,
          treatments: params.treatments,
          lastCheckupDate: new Date()
        })
      ).data;
    },
    onSuccess: async () => {
      push({ title: 'Health records saved' });
      await qc.invalidateQueries({ queryKey: ['health', healthPetId] });
    }
  });

  const addFosterMutation = useMutation({
    mutationFn: async (payload: { petId: string; fosterParentName: string; fosterParentContact: string; startDate: string }) => {
      return (
        await api.post('/foster', {
          ...payload,
          startDate: new Date(payload.startDate)
        })
      ).data;
    },
    onSuccess: async () => {
      push({ title: 'Foster placement added' });
      await qc.invalidateQueries({ queryKey: ['foster', 'active'] });
      await qc.invalidateQueries({ queryKey: ['pets', 'staff'] });
    }
  });

  const endFosterMutation = useMutation({
    mutationFn: async (id: string) => (await api.patch(`/foster/${id}/end`, {})).data,
    onSuccess: async () => {
      push({ title: 'Foster placement ended' });
      await qc.invalidateQueries({ queryKey: ['foster', 'active'] });
      await qc.invalidateQueries({ queryKey: ['pets', 'staff'] });
    }
  });

  const pets = petsQuery.data ?? [];
  const pendingAdoptions = useMemo(
    () => (adoptionsQuery.data ?? []).filter((a) => a.status === 'Submitted'),
    [adoptionsQuery.data]
  );

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <div className="flex gap-6">
        <Sidebar role={user!.role} />
        <div className="flex-1">
          <h1 className="text-3xl font-extrabold text-white">Staff Panel</h1>

          <div className="mt-6 flex flex-wrap gap-2">
            {[
              { key: 'pets', label: 'Pet Management' },
              { key: 'adoptions', label: 'Adoption Requests' },
              { key: 'kennels', label: 'Kennel Management' },
              { key: 'health', label: 'Health Records' },
              { key: 'fosters', label: 'Foster Placements' }
            ].map((item) => (
              <Button
                key={item.key}
                variant={tab === item.key ? 'primary' : 'secondary'}
                onClick={() => setTab(item.key as Tab)}
              >
                {item.label}
              </Button>
            ))}
          </div>

          {tab === 'pets' ? (
            <Card className="mt-4 overflow-hidden p-0">
              <div className="flex items-center justify-between border-b border-white/10 p-4">
                <div className="text-sm font-semibold text-white">All Pets</div>
                <Modal
                  title="Add Pet"
                  open={openAdd}
                  onOpenChange={setOpenAdd}
                  trigger={<Button>Add Pet</Button>}
                >
                  <AddPetForm onSubmit={(v) => createPetMutation.mutate(v)} submitting={createPetMutation.isPending} />
                </Modal>
              </div>
              <TableContainer>
                <Table>
                  <TableHeader>
                    <tr>
                      <TableHead>Name</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </tr>
                  </TableHeader>
                  <TableBody>
                    {pets.map((pet) => (
                      <TableRow key={pet._id}>
                        <TableCell className="text-white">{pet.name}</TableCell>
                        <TableCell className="text-slate-200">{pet.petType}</TableCell>
                        <TableCell>
                          <select
                            className="rounded-lg border border-white/10 bg-slate-950/60 px-2 py-1 text-sm text-white"
                            value={pet.status}
                            onChange={(e) =>
                              updatePetMutation.mutate({ id: pet._id, status: e.target.value as PetStatus })
                            }
                          >
                            <option value="Available">Available</option>
                            <option value="Pending">Pending</option>
                            <option value="Adopted">Adopted</option>
                            <option value="UnderTreatment">UnderTreatment</option>
                            <option value="Fostered">Fostered</option>
                          </select>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button variant="secondary" onClick={() => deletePetMutation.mutate(pet._id)}>
                              Delete
                            </Button>
                            <Button
                              variant="secondary"
                              onClick={() => updatePetMutation.mutate({ id: pet._id, status: pet.status })}
                            >
                              Edit
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Card>
          ) : null}

          {tab === 'adoptions' ? (
            <Card className="mt-4 overflow-hidden p-0">
              <div className="border-b border-white/10 p-4 text-sm font-semibold text-white">Pending Applications</div>
              <TableContainer>
                <Table>
                  <TableHeader>
                    <tr>
                      <TableHead>Pet</TableHead>
                      <TableHead>Applicant</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Actions</TableHead>
                    </tr>
                  </TableHeader>
                  <TableBody>
                    {pendingAdoptions.map((a) => (
                      <TableRow key={a._id}>
                        <TableCell className="text-white">{(a.petId as any)?.name ?? String(a.petId)}</TableCell>
                        <TableCell className="text-slate-200">{(a.userId as any)?.name ?? String(a.userId)}</TableCell>
                        <TableCell className="text-slate-200">{new Date(a.requestDate).toLocaleString()}</TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button variant="secondary" onClick={() => reviewMutation.mutate({ id: a._id, status: 'Approved' })}>
                              Approve
                            </Button>
                            <Button variant="secondary" onClick={() => reviewMutation.mutate({ id: a._id, status: 'Rejected' })}>
                              Reject
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Card>
          ) : null}

          {tab === 'kennels' ? (
            <Card className="mt-4 space-y-3">
              <div className="text-sm font-semibold text-white">Assign / Release Kennels</div>
              {pets.map((pet) => (
                <div key={pet._id} className="rounded-xl border border-white/10 bg-white/5 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-sm font-semibold text-white">{pet.name}</div>
                      <div className="text-xs text-slate-300">Shelter ID: {pet.shelterId || 'Not assigned'}</div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="secondary"
                        onClick={() => assignKennelMutation.mutate({ petId: pet._id, shelterId: `KENNEL-${pet._id.slice(-4)}` })}
                      >
                        Assign
                      </Button>
                      <Button variant="secondary" onClick={() => releaseKennelMutation.mutate(pet._id)}>
                        Release
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </Card>
          ) : null}

          {tab === 'health' ? (
            <Card className="mt-4">
              <div className="text-sm font-semibold text-white">Health Records</div>
              <div className="mt-3">
                <select
                  className={cn(
                    'w-full rounded-lg border border-white/10 bg-slate-950/60 px-3 py-2 text-sm text-white',
                    'focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20'
                  )}
                  value={healthPetId}
                  onChange={(e) => setHealthPetId(e.target.value)}
                >
                  <option value="">Select a pet...</option>
                  {pets.map((pet) => (
                    <option key={pet._id} value={pet._id}>
                      {pet.name}
                    </option>
                  ))}
                </select>
              </div>

              {healthPetId ? (
                <div className="mt-3 space-y-3">
                  <div className="text-xs text-slate-400">Current Record</div>
                  <pre className="rounded-xl border border-white/10 bg-slate-950/60 p-3 text-xs text-slate-200">
                    {JSON.stringify(healthQuery.data ?? {}, null, 2)}
                  </pre>
                  <Button
                    onClick={() => {
                      const vaccinations = [...(healthQuery.data?.vaccinations ?? []), 'General checkup updated'];
                      const treatments = [...(healthQuery.data?.treatments ?? []), 'Routine care'];
                      updateHealthMutation.mutate({ petId: healthPetId, vaccinations, treatments });
                    }}
                  >
                    Add Health Update
                  </Button>
                </div>
              ) : null}
            </Card>
          ) : null}

          {tab === 'fosters' ? (
            <Card className="mt-4 space-y-4">
              <div className="text-sm font-semibold text-white">Active Foster Placements</div>
              {(fosterQuery.data ?? []).map((placement) => (
                <div key={placement._id} className="rounded-xl border border-white/10 bg-white/5 p-3">
                  <div className="text-sm text-white">{placement.fosterParentName} · {placement.fosterParentContact}</div>
                  <div className="text-xs text-slate-300">Pet: {(placement.petId as any)?.name ?? String(placement.petId)}</div>
                  <div className="mt-2">
                    <Button variant="secondary" onClick={() => endFosterMutation.mutate(placement._id)}>
                      End Placement
                    </Button>
                  </div>
                </div>
              ))}

              <div className="rounded-xl border border-white/10 bg-slate-950/40 p-4">
                <div className="text-sm font-semibold text-white">Add Foster Placement</div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button
                    onClick={() => {
                      const available = pets.find((p) => p.status === 'Available');
                      if (!available) {
                        push({ title: 'No available pets' });
                        return;
                      }
                      addFosterMutation.mutate({
                        petId: available._id,
                        fosterParentName: 'Sample Foster Parent',
                        fosterParentContact: '+91-9999999999',
                        startDate: new Date().toISOString().slice(0, 10)
                      });
                    }}
                  >
                    Add Placement
                  </Button>
                </div>
              </div>
            </Card>
          ) : null}
        </div>
      </div>
    </main>
  );
}

function AddPetForm({
  onSubmit,
  submitting
}: {
  onSubmit: (v: {
    name: string;
    petType: PetType;
    breed: string;
    age: number;
    gender: string;
    state: string;
    city: string;
    status: PetStatus;
    images?: FileList | null;
  }) => void;
  submitting: boolean;
}) {
  const [name, setName] = useState('');
  const [petType, setPetType] = useState<PetType>('Dog');
  const [breed, setBreed] = useState('');
  const [age, setAge] = useState(1);
  const [gender, setGender] = useState('Male');
  const [state, setState] = useState('Karnataka');
  const [city, setCity] = useState('Bengaluru');
  const [status, setStatus] = useState<PetStatus>('Available');
  const [images, setImages] = useState<FileList | null>(null);

  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({ name, petType, breed, age, gender, state, city, status, images });
      }}
    >
      <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" />
      <select
        className="w-full rounded-lg border border-white/10 bg-slate-950/60 px-3 py-2 text-sm text-white"
        value={petType}
        onChange={(e) => setPetType(e.target.value as PetType)}
      >
        <option value="Dog">Dog</option>
        <option value="Cat">Cat</option>
        <option value="Small Pet">Small Pet</option>
        <option value="Bird">Bird</option>
        <option value="Fish">Fish</option>
        <option value="Reptile">Reptile</option>
        <option value="Other">Other</option>
      </select>
      <Input value={breed} onChange={(e) => setBreed(e.target.value)} placeholder="Breed" />
      <Input type="number" min={0} value={age} onChange={(e) => setAge(Number(e.target.value))} placeholder="Age" />
      <Input value={gender} onChange={(e) => setGender(e.target.value)} placeholder="Gender" />
      <div className="grid grid-cols-2 gap-2">
        <Input value={state} onChange={(e) => setState(e.target.value)} placeholder="State" />
        <Input value={city} onChange={(e) => setCity(e.target.value)} placeholder="City" />
      </div>
      <select
        className="w-full rounded-lg border border-white/10 bg-slate-950/60 px-3 py-2 text-sm text-white"
        value={status}
        onChange={(e) => setStatus(e.target.value as PetStatus)}
      >
        <option value="Available">Available</option>
        <option value="Pending">Pending</option>
        <option value="Adopted">Adopted</option>
        <option value="UnderTreatment">UnderTreatment</option>
        <option value="Fostered">Fostered</option>
      </select>
      <input type="file" multiple accept="image/*" onChange={(e) => setImages(e.target.files)} />
      <Button type="submit" disabled={submitting}>
        {submitting ? 'Saving...' : 'Create Pet'}
      </Button>
    </form>
  );
}
