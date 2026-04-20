import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import type { Pet } from '../types';
import { Sidebar } from '../components/Sidebar';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useAuth } from '../state/auth';
import { useToast } from '../state/toast';

type HealthRecord = {
  petId: string;
  vaccinations: string[];
  treatments: string[];
  lastCheckupDate?: string | null;
};

export function VetPanel() {
  const { user } = useAuth();
  const { push } = useToast();
  const qc = useQueryClient();

  const petsQuery = useQuery({
    queryKey: ['pets', 'vet-panel'],
    queryFn: async () => (await api.get<Pet[]>('/pets')).data
  });

  const eligiblePets = useMemo(
    () => (petsQuery.data ?? []).filter((p) => p.status === 'UnderTreatment' || p.status === 'Available'),
    [petsQuery.data]
  );

  const [petId, setPetId] = useState('');
  const [vaccinationName, setVaccinationName] = useState('');
  const [vaccinationDate, setVaccinationDate] = useState('');
  const [nextDueDate, setNextDueDate] = useState('');

  const [treatmentName, setTreatmentName] = useState('');
  const [medication, setMedication] = useState('');
  const [treatmentStartDate, setTreatmentStartDate] = useState('');
  const [treatmentEndDate, setTreatmentEndDate] = useState('');
  const [treatmentNotes, setTreatmentNotes] = useState('');

  const healthQuery = useQuery({
    queryKey: ['health', petId],
    queryFn: async () => (await api.get<HealthRecord>(`/health/${petId}`)).data,
    enabled: !!petId
  });

  const saveMutation = useMutation({
    mutationFn: async (payload: { vaccinations: string[]; treatments: string[] }) => {
      const res = await api.put(`/health/${petId}`, {
        vaccinations: payload.vaccinations,
        treatments: payload.treatments,
        lastCheckupDate: new Date()
      });
      return res.data;
    },
    onSuccess: async () => {
      push({ title: 'Health record saved' });
      await qc.invalidateQueries({ queryKey: ['health', petId] });
    }
  });

  const addVaccination = () => {
    if (!petId || !vaccinationName.trim() || !vaccinationDate) return;
    const entry = `${vaccinationName.trim()} | Date: ${vaccinationDate} | Next Due: ${nextDueDate || 'N/A'}`;
    const nextVaccinations = [...(healthQuery.data?.vaccinations ?? []), entry];
    saveMutation.mutate({ vaccinations: nextVaccinations, treatments: healthQuery.data?.treatments ?? [] });
    setVaccinationName('');
    setVaccinationDate('');
    setNextDueDate('');
  };

  const addTreatment = () => {
    if (!petId || !treatmentName.trim() || !medication.trim() || !treatmentStartDate) return;
    const entry = `${treatmentName.trim()} | Medication: ${medication.trim()} | ${treatmentStartDate} to ${
      treatmentEndDate || 'Ongoing'
    } | Notes: ${treatmentNotes || 'N/A'}`;
    const nextTreatments = [...(healthQuery.data?.treatments ?? []), entry];
    saveMutation.mutate({ vaccinations: healthQuery.data?.vaccinations ?? [], treatments: nextTreatments });
    setTreatmentName('');
    setMedication('');
    setTreatmentStartDate('');
    setTreatmentEndDate('');
    setTreatmentNotes('');
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex gap-6">
        <Sidebar role={user!.role} />
        <div className="flex-1">
          <h1 className="text-3xl font-extrabold text-white">Vet Panel</h1>
          <p className="mt-1 text-slate-200">Manage vaccinations and treatment records for pets under care.</p>

          <Card className="mt-6">
            <label className="text-sm text-slate-200">Select Pet</label>
            <select
              className="mt-2 w-full rounded-lg border border-white/10 bg-slate-950/60 px-3 py-2 text-sm text-white"
              value={petId}
              onChange={(e) => setPetId(e.target.value)}
            >
              <option value="">Choose a pet...</option>
              {eligiblePets.map((pet) => (
                <option key={pet._id} value={pet._id}>
                  {pet.name} ({pet.status})
                </option>
              ))}
            </select>

            {petId ? (
              <div className="mt-4 rounded-xl border border-white/10 bg-slate-950/60 p-3 text-xs text-slate-200">
                {healthQuery.isLoading ? 'Loading health records...' : JSON.stringify(healthQuery.data, null, 2)}
              </div>
            ) : null}
          </Card>

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <Card>
              <div className="text-sm font-semibold text-white">Add Vaccination</div>
              <div className="mt-3 space-y-3">
                <Input placeholder="Vaccine name" value={vaccinationName} onChange={(e) => setVaccinationName(e.target.value)} />
                <div className="grid grid-cols-2 gap-2">
                  <Input type="date" value={vaccinationDate} onChange={(e) => setVaccinationDate(e.target.value)} />
                  <Input type="date" value={nextDueDate} onChange={(e) => setNextDueDate(e.target.value)} />
                </div>
                <Button onClick={addVaccination} disabled={!petId || saveMutation.isPending}>
                  Add Vaccination
                </Button>
              </div>
            </Card>

            <Card>
              <div className="text-sm font-semibold text-white">Add Treatment</div>
              <div className="mt-3 space-y-3">
                <Input placeholder="Treatment name" value={treatmentName} onChange={(e) => setTreatmentName(e.target.value)} />
                <Input placeholder="Medication" value={medication} onChange={(e) => setMedication(e.target.value)} />
                <div className="grid grid-cols-2 gap-2">
                  <Input type="date" value={treatmentStartDate} onChange={(e) => setTreatmentStartDate(e.target.value)} />
                  <Input type="date" value={treatmentEndDate} onChange={(e) => setTreatmentEndDate(e.target.value)} />
                </div>
                <Input
                  placeholder="Notes"
                  value={treatmentNotes}
                  onChange={(e) => setTreatmentNotes(e.target.value)}
                />
                <Button onClick={addTreatment} disabled={!petId || saveMutation.isPending}>
                  Add Treatment
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </main>
  );
}
