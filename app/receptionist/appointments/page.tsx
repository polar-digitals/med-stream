'use client';
import { useEffect, useState, useCallback } from 'react';
import { fetchAppointments, fetchPatients, fetchUsers, createAppointment, updateAppointment } from '@/lib/api';
import { Appointment, Patient, User } from '@/types/fhir';
import { useAuth } from '@/lib/auth-context';
import { Plus, X, Calendar } from 'lucide-react';

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    booked: 'border-blue-200 bg-blue-50 text-blue-700',
    fulfilled: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    cancelled: 'border-red-200 bg-red-50 text-red-600',
    noshow: 'border-gray-200 bg-gray-50 text-gray-600',
    arrived: 'border-purple-200 bg-purple-50 text-purple-700',
  };
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs border capitalize ${colors[status] || 'border-border bg-muted text-muted-foreground'}`}>
      {status}
    </span>
  );
}

export default function AppointmentsPage() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ patient_id: '', doctor_id: '', start: '', comment: '' });

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([fetchAppointments(), fetchPatients(), fetchUsers('doctor')])
      .then(([a, p, d]) => { setAppointments(a); setPatients(p); setDoctors(d); })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.patient_id || !form.doctor_id || !form.start) return;
    setSubmitting(true);
    const patient = patients.find(p => p.id === form.patient_id);
    const doctor = doctors.find(d => d.id === form.doctor_id);
    try {
      await createAppointment({
        id: '', status: 'booked',
        patient_id: form.patient_id,
        patient_display: patient ? `${patient.name[0].given.join(' ')} ${patient.name[0].family}` : '',
        doctor_id: form.doctor_id,
        doctor_display: doctor?.full_name || '',
        start: new Date(form.start).toISOString(),
        comment: form.comment,
        created_by: user?.id,
      });
      setForm({ patient_id: '', doctor_id: '', start: '', comment: '' });
      setShowForm(false);
      load();
    } finally { setSubmitting(false); }
  };

  const handleCancel = async (id: string) => {
    await updateAppointment(id, { status: 'cancelled' });
    load();
  };

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Appointments</h1>
          <p className="text-muted-foreground mt-1">Schedule and manage patient appointments.</p>
        </div>
        <button onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-md bg-foreground text-background text-sm font-medium hover:opacity-90 transition-opacity">
          <Plus className="h-4 w-4" /> New Appointment
        </button>
      </div>

      {/* New Appointment Form */}
      {showForm && (
        <div className="bg-card border rounded-xl p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold flex items-center gap-2"><Calendar className="h-4 w-4" /> Book Appointment</h2>
            <button onClick={() => setShowForm(false)} className="text-muted-foreground hover:text-foreground"><X className="h-4 w-4" /></button>
          </div>
          <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1.5 text-muted-foreground uppercase tracking-wide">Patient</label>
              <select value={form.patient_id} onChange={e => setForm(f => ({...f, patient_id: e.target.value}))} required
                className="w-full px-3 py-2.5 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                <option value="">Select patient…</option>
                {patients.map(p => (
                  <option key={p.id} value={p.id}>{p.name[0].given.join(' ')} {p.name[0].family} — {p.identifier[0]?.value}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5 text-muted-foreground uppercase tracking-wide">Doctor</label>
              <select value={form.doctor_id} onChange={e => setForm(f => ({...f, doctor_id: e.target.value}))} required
                className="w-full px-3 py-2.5 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                <option value="">Select doctor…</option>
                {doctors.map(d => <option key={d.id} value={d.id}>{d.full_name} — {d.specialization}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5 text-muted-foreground uppercase tracking-wide">Date & Time</label>
              <input type="datetime-local" value={form.start} onChange={e => setForm(f => ({...f, start: e.target.value}))} required
                className="w-full px-3 py-2.5 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5 text-muted-foreground uppercase tracking-wide">Notes / Reason</label>
              <input type="text" value={form.comment} placeholder="e.g. Follow-up consultation"
                onChange={e => setForm(f => ({...f, comment: e.target.value}))}
                className="w-full px-3 py-2.5 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
            <div className="sm:col-span-2 flex gap-3 justify-end">
              <button type="button" onClick={() => setShowForm(false)}
                className="px-4 py-2 rounded-md border text-sm hover:bg-muted transition-colors">Cancel</button>
              <button type="submit" disabled={submitting}
                className="px-4 py-2 rounded-md bg-foreground text-background text-sm font-medium hover:opacity-90 disabled:opacity-50">
                {submitting ? 'Booking…' : 'Book Appointment'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Appointments Table */}
      <div className="bg-card border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="border-b bg-muted/40">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide">Patient</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide">Doctor</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide">Date & Time</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide">Notes</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide">Status</th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-muted-foreground uppercase tracking-wide">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {loading ? (
              Array.from({length:3}).map((_,i) => (
                <tr key={i}><td colSpan={6} className="px-6 py-4"><div className="h-5 bg-muted rounded animate-pulse" /></td></tr>
              ))
            ) : appointments.length === 0 ? (
              <tr><td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">No appointments found.</td></tr>
            ) : appointments.map(appt => (
              <tr key={appt.id} className="hover:bg-muted/20 transition-colors">
                <td className="px-6 py-4 font-medium">{appt.patient_display}</td>
                <td className="px-6 py-4 text-muted-foreground">{appt.doctor_display}</td>
                <td className="px-6 py-4 text-muted-foreground">
                  {appt.start ? new Date(appt.start).toLocaleString('en-ET', {dateStyle:'medium', timeStyle:'short'}) : '—'}
                </td>
                <td className="px-6 py-4 text-muted-foreground">{appt.comment || '—'}</td>
                <td className="px-6 py-4"><StatusBadge status={appt.status} /></td>
                <td className="px-6 py-4 text-right">
                  {appt.status === 'booked' && (
                    <button onClick={() => handleCancel(appt.id)}
                      className="text-xs px-3 py-1.5 rounded-md border border-red-200 text-red-600 hover:bg-red-50 transition-colors">
                      Cancel
                    </button>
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
