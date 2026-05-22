'use client';
import { useEffect, useState, useCallback } from 'react';
import { fetchLabReports, fetchPatients, createLabReport, updateLabReport } from '@/lib/api';
import { DiagnosticReport, Patient } from '@/types/fhir';
import { useAuth } from '@/lib/auth-context';
import { Plus, X, FlaskConical, CheckCircle2, Loader2 } from 'lucide-react';

function getPatientName(p: Patient) {
  return p.name?.[0] ? `${p.name[0].given.join(' ')} ${p.name[0].family}` : 'Unknown';
}

const TEST_TYPES = [
  'Complete Blood Count (CBC)', 'Urinalysis', 'Blood Glucose (Fasting)',
  'Lipid Panel', 'Liver Function Test (LFT)', 'Renal Function Test (RFT)',
  'Thyroid Function (TSH)', 'Malaria Rapid Test', 'HIV Test', 'Hepatitis B/C',
  'Stool Routine Exam', 'Sputum AFB (TB)',
];

export default function LabReportsPage() {
  const { user } = useAuth();
  const [reports, setReports] = useState<DiagnosticReport[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [completing, setCompleting] = useState<string | null>(null);
  const [form, setForm] = useState({ patient_id: '', test: '', conclusion: '' });

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([fetchLabReports(), fetchPatients()])
      .then(([r, p]) => { setReports(r); setPatients(p); })
      .finally(() => setLoading(false));
  }, []);
  useEffect(() => { load(); }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const patient = patients.find(p => p.id === form.patient_id);
    try {
      await createLabReport({
        id: '', status: 'registered',
        code: { text: form.test },
        subject: { reference: `Patient/${form.patient_id}`, display: patient ? getPatientName(patient) : '' },
        performer: [{ reference: `Practitioner/${user?.id}`, display: user?.full_name || '' }],
        effectiveDateTime: new Date().toISOString(),
        category: [{ coding: [{ code: 'LAB', display: 'Laboratory' }] }],
      });
      setShowForm(false);
      setForm({ patient_id: '', test: '', conclusion: '' });
      load();
    } finally { setSubmitting(false); }
  };

  const handleComplete = async (id: string) => {
    const conclusion = prompt('Enter test conclusion / result:');
    if (!conclusion) return;
    setCompleting(id);
    try {
      await updateLabReport(id, { status: 'final', conclusion });
      load();
    } finally { setCompleting(null); }
  };

  const pending = reports.filter(r => r.status === 'registered' || r.status === 'partial');
  const completed = reports.filter(r => r.status === 'final' || r.status === 'amended');

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Lab Reports</h1>
          <p className="text-muted-foreground mt-1">FHIR DiagnosticReport — create and finalize test results.</p>
        </div>
        <button onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-md bg-foreground text-background text-sm font-medium hover:opacity-90">
          <Plus className="h-4 w-4" /> New Report
        </button>
      </div>

      {showForm && (
        <div className="bg-card border rounded-xl p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold flex items-center gap-2"><FlaskConical className="h-4 w-4" /> Register Lab Report</h2>
            <button onClick={() => setShowForm(false)}><X className="h-4 w-4 text-muted-foreground" /></button>
          </div>
          <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1.5 text-muted-foreground uppercase tracking-wide">Patient *</label>
              <select value={form.patient_id} onChange={e => setForm(f => ({...f, patient_id: e.target.value}))} required
                className="w-full px-3 py-2.5 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                <option value="">Select patient…</option>
                {patients.map(p => <option key={p.id} value={p.id}>{getPatientName(p)}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5 text-muted-foreground uppercase tracking-wide">Test Type *</label>
              <select value={form.test} onChange={e => setForm(f => ({...f, test: e.target.value}))} required
                className="w-full px-3 py-2.5 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                <option value="">Select test…</option>
                {TEST_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="sm:col-span-2 flex gap-3 justify-end">
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 rounded-md border text-sm hover:bg-muted">Cancel</button>
              <button type="submit" disabled={submitting}
                className="px-4 py-2 rounded-md bg-foreground text-background text-sm font-medium hover:opacity-90 disabled:opacity-50">
                {submitting ? 'Creating…' : 'Register Report'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Pending */}
      <div>
        <h2 className="font-semibold mb-3">Pending ({pending.length})</h2>
        <div className="bg-card border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="border-b bg-muted/40">
              <tr>
                {['Patient', 'Test', 'Ordered', 'Status', 'Action'].map(h => (
                  <th key={h} className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {loading ? Array.from({length:2}).map((_,i) => (
                <tr key={i}><td colSpan={5} className="px-6 py-4"><div className="h-5 bg-muted rounded animate-pulse" /></td></tr>
              )) : pending.length === 0 ? (
                <tr><td colSpan={5} className="px-6 py-10 text-center text-muted-foreground text-sm">No pending reports.</td></tr>
              ) : pending.map(r => (
                <tr key={r.id} className="hover:bg-muted/20 transition-colors">
                  <td className="px-6 py-4 font-medium">{r.subject?.display}</td>
                  <td className="px-6 py-4">{r.code?.text}</td>
                  <td className="px-6 py-4 text-muted-foreground text-xs">{r.effectiveDateTime ? new Date(r.effectiveDateTime).toLocaleDateString() : '—'}</td>
                  <td className="px-6 py-4"><span className="px-2 py-0.5 rounded-full text-xs border border-amber-200 bg-amber-50 text-amber-700 capitalize">{r.status}</span></td>
                  <td className="px-6 py-4">
                    <button onClick={() => handleComplete(r.id)} disabled={completing === r.id}
                      className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-md bg-foreground text-background hover:opacity-90 disabled:opacity-50">
                      {completing === r.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <CheckCircle2 className="h-3 w-3" />}
                      Mark Final
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Completed */}
      <div>
        <h2 className="font-semibold mb-3">Completed ({completed.length})</h2>
        <div className="bg-card border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="border-b bg-muted/40">
              <tr>
                {['Patient', 'Test', 'Issued', 'Conclusion', 'Status'].map(h => (
                  <th key={h} className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {loading ? null : completed.length === 0 ? (
                <tr><td colSpan={5} className="px-6 py-10 text-center text-muted-foreground text-sm">No completed reports.</td></tr>
              ) : completed.map(r => (
                <tr key={r.id} className="hover:bg-muted/20 transition-colors">
                  <td className="px-6 py-4 font-medium">{r.subject?.display}</td>
                  <td className="px-6 py-4">{r.code?.text}</td>
                  <td className="px-6 py-4 text-muted-foreground text-xs">{r.issued ? new Date(r.issued).toLocaleDateString() : '—'}</td>
                  <td className="px-6 py-4 text-sm max-w-xs truncate">{r.conclusion || '—'}</td>
                  <td className="px-6 py-4"><span className="px-2 py-0.5 rounded-full text-xs border border-emerald-200 bg-emerald-50 text-emerald-700">Final</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
