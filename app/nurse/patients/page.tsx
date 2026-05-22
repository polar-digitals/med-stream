'use client';
import { useEffect, useState, useCallback } from 'react';
import { fetchPatients, fetchEncounters, createNurseAssessment } from '@/lib/api';
import { Patient, Encounter } from '@/types/fhir';
import { useAuth } from '@/lib/auth-context';
import { Plus, X, Search } from 'lucide-react';

function getPatientName(p: Patient) {
  return p.name?.[0] ? `${p.name[0].given.join(' ')} ${p.name[0].family}` : 'Unknown';
}

export default function NursePatientsPage() {
  const { user } = useAuth();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [encounters, setEncounters] = useState<Encounter[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [assessingPatient, setAssessingPatient] = useState<Patient | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [vitals, setVitals] = useState({ bp: '', pulse: '', temp: '', spo2: '', weight: '', height: '' });
  const [note, setNote] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([fetchPatients(), fetchEncounters()])
      .then(([p, e]) => { setPatients(p); setEncounters(e); })
      .finally(() => setLoading(false));
  }, []);
  useEffect(() => { load(); }, [load]);

  const filtered = patients.filter(p => getPatientName(p).toLowerCase().includes(search.toLowerCase()));

  const getEncounter = (patientId: string) =>
    encounters.find(e => e.subject?.reference === `Patient/${patientId}` && e.status !== 'finished');

  const handleSubmitAssessment = async () => {
    if (!assessingPatient) return;
    const enc = getEncounter(assessingPatient.id);
    setSubmitting(true);
    try {
      await createNurseAssessment({
        id: '', status: 'completed', approved: false,
        subject: { reference: `Patient/${assessingPatient.id}`, display: getPatientName(assessingPatient) },
        encounter: enc ? { reference: `Encounter/${enc.id}` } : undefined,
        assessor: { reference: `Practitioner/${user?.id}`, display: user?.full_name || '' },
        date: new Date().toISOString(),
        finding: vitals,
        note: note ? [{ text: note }] : [],
      });
      setAssessingPatient(null);
      setVitals({ bp:'', pulse:'', temp:'', spo2:'', weight:'', height:'' });
      setNote('');
    } finally { setSubmitting(false); }
  };

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Patient List</h1>
        <p className="text-muted-foreground mt-1">Record vitals and submit assessments for doctor review.</p>
      </div>

      {assessingPatient && (
        <div className="bg-card border rounded-xl p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold">Record Vitals — {getPatientName(assessingPatient)}</h2>
            <button onClick={() => setAssessingPatient(null)}><X className="h-4 w-4 text-muted-foreground" /></button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-4">
            {[
              { key: 'bp', label: 'Blood Pressure', placeholder: 'e.g. 120/80' },
              { key: 'pulse', label: 'Pulse', placeholder: 'e.g. 72 bpm' },
              { key: 'temp', label: 'Temperature', placeholder: 'e.g. 36.8°C' },
              { key: 'spo2', label: 'SpO₂', placeholder: 'e.g. 98%' },
              { key: 'weight', label: 'Weight', placeholder: 'e.g. 70 kg' },
              { key: 'height', label: 'Height', placeholder: 'e.g. 170 cm' },
            ].map(f => (
              <div key={f.key}>
                <label className="block text-xs font-medium mb-1.5 text-muted-foreground uppercase tracking-wide">{f.label}</label>
                <input placeholder={f.placeholder} value={(vitals as any)[f.key]}
                  onChange={e => setVitals(v => ({...v, [f.key]: e.target.value}))}
                  className="w-full px-3 py-2.5 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
            ))}
          </div>
          <div className="mb-4">
            <label className="block text-xs font-medium mb-1.5 text-muted-foreground uppercase tracking-wide">Clinical Notes</label>
            <textarea value={note} onChange={e => setNote(e.target.value)} rows={2} placeholder="Observations…"
              className="w-full px-3 py-2.5 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none" />
          </div>
          <div className="flex gap-3 justify-end">
            <button onClick={() => setAssessingPatient(null)} className="px-4 py-2 rounded-md border text-sm hover:bg-muted">Cancel</button>
            <button onClick={handleSubmitAssessment} disabled={submitting}
              className="px-4 py-2 rounded-md bg-foreground text-background text-sm font-medium hover:opacity-90 disabled:opacity-50">
              {submitting ? 'Submitting…' : 'Submit for Doctor Approval'}
            </button>
          </div>
        </div>
      )}

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search patients…"
          className="w-full pl-9 pr-4 py-2.5 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
      </div>

      <div className="bg-card border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="border-b bg-muted/40">
            <tr>
              {['MRN', 'Name', 'DOB', 'Gender', 'Blood Group', 'Active Encounter', 'Action'].map(h => (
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
                    {enc ? <span className="px-2 py-0.5 rounded-full text-xs border border-blue-200 bg-blue-50 text-blue-700 capitalize">{enc.status}</span> : <span className="text-muted-foreground text-xs">None</span>}
                  </td>
                  <td className="px-6 py-4">
                    <button onClick={() => setAssessingPatient(p)}
                      className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-md border hover:bg-muted transition-colors">
                      <Plus className="h-3 w-3" /> Record Vitals
                    </button>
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
