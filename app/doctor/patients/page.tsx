'use client';
import { useEffect, useState, useCallback } from 'react';
import { fetchPatients, fetchEncounters } from '@/lib/api';
import { Patient, Encounter } from '@/types/fhir';
import { Search } from 'lucide-react';
import Link from 'next/link';

function getPatientName(p: Patient) {
  return p.name?.[0] ? `${p.name[0].given.join(' ')} ${p.name[0].family}` : 'Unknown';
}

export default function DoctorPatientsPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [encounters, setEncounters] = useState<Encounter[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    Promise.all([fetchPatients(), fetchEncounters()])
      .then(([p, e]) => { setPatients(p); setEncounters(e); })
      .finally(() => setLoading(false));
  }, []);

  const filtered = patients.filter(p => getPatientName(p).toLowerCase().includes(search.toLowerCase()));
  const getEncounter = (id: string) => encounters.find(e => e.subject?.reference === `Patient/${id}`);

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Patient List</h1>
        <p className="text-muted-foreground mt-1">View all registered patients and their current status.</p>
      </div>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search patients…"
          className="w-full pl-9 pr-4 py-2.5 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
      </div>
      <div className="bg-card border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="border-b bg-muted/40">
            <tr>
              {['MRN', 'Name', 'DOB', 'Gender', 'Blood Group', 'Encounter Status', 'Action'].map(h => (
                <th key={h} className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y">
            {loading ? Array.from({length:4}).map((_,i) => (
              <tr key={i}><td colSpan={7} className="px-6 py-4"><div className="h-5 bg-muted rounded animate-pulse" /></td></tr>
            )) : filtered.map(p => {
              const enc = getEncounter(p.id);
              return (
                <tr key={p.id} className="hover:bg-muted/20 transition-colors">
                  <td className="px-6 py-4 font-mono text-xs">{p.identifier?.[0]?.value || '—'}</td>
                  <td className="px-6 py-4 font-medium">{getPatientName(p)}</td>
                  <td className="px-6 py-4 text-muted-foreground">{p.birthDate}</td>
                  <td className="px-6 py-4 capitalize text-muted-foreground">{p.gender}</td>
                  <td className="px-6 py-4 text-muted-foreground">{p.bloodGroup || '—'}</td>
                  <td className="px-6 py-4">
                    {enc ? (
                      <span className={`px-2 py-0.5 rounded-full text-xs border capitalize ${
                        enc.status==='in-progress' ? 'border-blue-200 bg-blue-50 text-blue-700' :
                        enc.status==='finished' ? 'border-emerald-200 bg-emerald-50 text-emerald-700' :
                        'border-border bg-muted text-muted-foreground'}`}>{enc.status}</span>
                    ) : <span className="text-xs text-muted-foreground">No encounter</span>}
                  </td>
                  <td className="px-6 py-4 flex items-center gap-2">
                    <Link href={`/doctor/ehr?patient=${p.id}`}
                      className="text-xs px-3 py-1.5 rounded-md border hover:bg-muted transition-colors">View EHR</Link>
                    <Link href={`/doctor/prescriptions?patient=${p.id}`}
                      className="text-xs px-3 py-1.5 rounded-md border hover:bg-muted transition-colors">Prescribe</Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
