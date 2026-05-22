'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { fetchAppointments, fetchPatients } from '@/lib/api';
import { Appointment, Patient } from '@/types/fhir';
import { Calendar, Users, Clock, Plus, ChevronRight } from 'lucide-react';

function StatCard({ label, value, icon: Icon, href }: { label: string; value: number | string; icon: any; href?: string }) {
  const content = (
    <div className="bg-card border rounded-xl p-6 hover:shadow-sm transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <div className="p-2 rounded-lg bg-muted"><Icon className="h-5 w-5 text-foreground" /></div>
        {href && <ChevronRight className="h-4 w-4 text-muted-foreground" />}
      </div>
      <p className="text-3xl font-bold tracking-tight">{value}</p>
      <p className="text-sm text-muted-foreground mt-1">{label}</p>
    </div>
  );
  return href ? <Link href={href}>{content}</Link> : content;
}

export default function ReceptionistDashboard() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    Promise.all([fetchAppointments({ date_filter: today }), fetchPatients()])
      .then(([a, p]) => { setAppointments(a); setPatients(p); })
      .finally(() => setLoading(false));
  }, [today]);

  const upcoming = appointments.filter(a => a.status === 'booked');

  return (
    <div className="p-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Reception Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            {new Date().toLocaleDateString('en-ET', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <Link href="/receptionist/appointments" className="flex items-center gap-2 px-4 py-2.5 rounded-md bg-foreground text-background text-sm font-medium hover:opacity-90 transition-opacity">
          <Plus className="h-4 w-4" /> New Appointment
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Appointments Today" value={loading ? '…' : appointments.length} icon={Calendar} href="/receptionist/appointments" />
        <StatCard label="Upcoming / Booked" value={loading ? '…' : upcoming.length} icon={Clock} href="/receptionist/appointments" />
        <StatCard label="Total Patients" value={loading ? '…' : patients.length} icon={Users} href="/receptionist/patients" />
      </div>

      <div className="bg-card border rounded-xl">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h2 className="font-semibold">Today&apos;s Appointments</h2>
          <Link href="/receptionist/appointments" className="text-xs text-muted-foreground hover:text-foreground transition-colors">View all →</Link>
        </div>
        {loading ? (
          <div className="p-6 space-y-3">{Array.from({length:3}).map((_,i) => <div key={i} className="h-12 bg-muted rounded-lg animate-pulse" />)}</div>
        ) : appointments.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground text-sm">No appointments scheduled for today.</div>
        ) : (
          <div className="divide-y">
            {appointments.map(appt => (
              <div key={appt.id} className="flex items-center justify-between px-6 py-4 hover:bg-muted/30 transition-colors">
                <div>
                  <p className="font-medium text-sm">{appt.patient_display}</p>
                  <p className="text-xs text-muted-foreground">{appt.doctor_display} · {appt.comment}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground">
                    {appt.start ? new Date(appt.start).toLocaleTimeString('en-ET', {hour:'2-digit',minute:'2-digit'}) : '—'}
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${
                    appt.status === 'booked' ? 'border-foreground/30 bg-muted' :
                    appt.status === 'fulfilled' ? 'border-green-300 bg-green-50 text-green-700' :
                    appt.status === 'cancelled' ? 'border-red-200 bg-red-50 text-red-600' : 'border-border'
                  }`}>{appt.status}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
