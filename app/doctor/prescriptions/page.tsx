'use client';
import { useEffect, useState, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { fetchPrescriptions, fetchPatients, createPrescription, updatePrescription } from '@/lib/api';
import { MedicationRequest, Patient } from '@/types/fhir';
import { useAuth } from '@/lib/auth-context';
import { Plus, X, Pill } from 'lucide-react';

function getPatientName(p: Patient) {
  return p.name?.[0] ? `${p.name[0].given.join(' ')} ${p.name[0].family}` : 'Unknown';
}

function PrescriptionsContent() {
  const { user } = useAuth();
  const params = useSearchParams();
  const defaultPatient = params.get('patient') || '';
  const [prescriptions, setPrescriptions] = useState<MedicationRequest[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(!!defaultPatient);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    patient_id: defaultPatient,
    medication: '', dosage: '', frequency: '', duration: '', route: 'Oral', note: '',
  });

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([fetchPrescriptions(), fetchPatients()])
      .then(([rx, p]) => { setPrescriptions(rx); setPatients(p); })
      .finally(() => setLoading(false));
  }, []);
  useEffect(() => { load(); }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.patient_id || !form.medication) return;
    setSubmitting(true);
    const patient = patients.find(p => p.id === form.patient_id);
    try {
      await createPrescription({
        id: '', status: 'active', intent: 'order',
        subject: { reference: `Patient/${form.patient_id}`, display: patient ? getPatientName(patient) : '' },
        requester: { reference: `Practitioner/${user?.id}`, display: user?.full_name || '' },
        medicationCodeableConcept: { text: form.medication },
        dosageInstruction: [{
          text: `${form.dosage}, ${form.frequency} for ${form.duration}`,
          route: { text: form.route },
        }],
        authoredOn: new Date().toISOString(),
        note: form.note ? [{ text: form.note }] : [],
      });
      setShowForm(false);
      setForm({ patient_id: '', medication: '', dosage: '', frequency: '', duration: '', route: 'Oral', note: '' });
      load();
    } finally { setSubmitting(false); }
  };

  const handleCancel = async (id: string) => {
    await updatePrescription(id, 'cancelled');
    load();
  };

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Prescriptions</h1>
          <p className="text-muted-foreground mt-1">Create and manage medication requests (FHIR MedicationRequest).</p>
        </div>
        <button onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-md bg-foreground text-background text-sm font-medium hover:opacity-90">
          <Plus className="h-4 w-4" /> New Prescription
        </button>
      </div>

      {showForm && (
        <div className="bg-card border rounded-xl p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold flex items-center gap-2"><Pill className="h-4 w-4" /> New Medication Request</h2>
            <button onClick={() => setShowForm(false)}><X className="h-4 w-4 text-muted-foreground" /></button>
          </div>
          <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1.5 text-muted-foreground uppercase tracking-wide">Patient *</label>
              <select value={form.patient_id} onChange={e => setForm(f => ({ ...f, patient_id: e.target.value }))} required
                className="w-full px-3 py-2.5 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                <option value="">Select patient…</option>
                {patients.map(p => <option key={p.id} value={p.id}>{getPatientName(p)}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5 text-muted-foreground uppercase tracking-wide">Medication *</label>
              <input type="text" value={form.medication} placeholder="e.g. Amoxicillin 500mg" required
                onChange={e => setForm(f => ({ ...f, medication: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5 text-muted-foreground uppercase tracking-wide">Dosage</label>
              <input type="text" value={form.dosage} placeholder="e.g. 1 capsule"
                onChange={e => setForm(f => ({ ...f, dosage: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5 text-muted-foreground uppercase tracking-wide">Frequency</label>
              <select value={form.frequency} onChange={e => setForm(f => ({ ...f, frequency: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                <option value="">Select…</option>
                <option>Once daily</option><option>Twice daily</option>
                <option>Three times daily</option><option>Four times daily</option>
                <option>As needed</option><option>Every 8 hours</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5 text-muted-foreground uppercase tracking-wide">Duration</label>
              <input type="text" value={form.duration} placeholder="e.g. 7 days"
                onChange={e => setForm(f => ({ ...f, duration: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5 text-muted-foreground uppercase tracking-wide">Route</label>
              <select value={form.route} onChange={e => setForm(f => ({ ...f, route: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                <option>Oral</option><option>IV</option><option>IM</option>
                <option>Topical</option><option>Inhalation</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium mb-1.5 text-muted-foreground uppercase tracking-wide">Additional Notes</label>
              <input type="text" value={form.note} placeholder="e.g. Take with food"
                onChange={e => setForm(f => ({ ...f, note: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
            <div className="sm:col-span-2 flex gap-3 justify-end">
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 rounded-md border text-sm hover:bg-muted">Cancel</button>
              <button type="submit" disabled={submitting}
                className="px-4 py-2 rounded-md bg-foreground text-background text-sm font-medium hover:opacity-90 disabled:opacity-50">
                {submitting ? 'Creating…' : 'Create Prescription'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-card border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="border-b bg-muted/40">
            <tr>
              {['Patient', 'Medication', 'Instructions', 'Authored', 'Status', 'Action'].map(h => (
                <th key={h} className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y">
            {loading ? Array.from({ length: 3 }).map((_, i) => (
              <tr key={i}><td colSpan={6} className="px-6 py-4"><div className="h-5 bg-muted rounded animate-pulse" /></td></tr>
            )) : prescriptions.length === 0 ? (
              <tr><td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">No prescriptions found.</td></tr>
            ) : prescriptions.map(rx => (
              <tr key={rx.id} className="hover:bg-muted/20 transition-colors">
                <td className="px-6 py-4 font-medium">{rx.subject?.display}</td>
                <td className="px-6 py-4">{rx.medicationCodeableConcept?.text || '—'}</td>
                <td className="px-6 py-4 text-muted-foreground text-xs">{rx.dosageInstruction?.[0]?.text || '—'}</td>
                <td className="px-6 py-4 text-muted-foreground text-xs">{rx.authoredOn ? new Date(rx.authoredOn).toLocaleDateString() : '—'}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-0.5 rounded-full text-xs border capitalize ${rx.status === 'active' ? 'border-blue-200 bg-blue-50 text-blue-700' :
                    rx.status === 'completed' ? 'border-emerald-200 bg-emerald-50 text-emerald-700' :
                      'border-red-200 bg-red-50 text-red-600'}`}>{rx.status}</span>
                </td>
                <td className="px-6 py-4">
                  {rx.status === 'active' && (
                    <button onClick={() => handleCancel(rx.id)}
                      className="text-xs px-3 py-1.5 rounded-md border border-red-200 text-red-600 hover:bg-red-50">Cancel</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function DoctorPrescriptionsPage() {
  return <Suspense><PrescriptionsContent /></Suspense>;
}
