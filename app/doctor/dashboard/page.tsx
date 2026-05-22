'use client';
import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { fetchAppointments, fetchNurseAssessments, fetchPrescriptions } from '@/lib/api';
import { Appointment, NurseAssessment, MedicationRequest } from '@/types/fhir';
import { Calendar, Pill, ClipboardCheck, ChevronRight } from 'lucide-react';
import Link from 'next/link';

function StatCard({ label, value, icon: Icon, href }: any) {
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

export default function DoctorDashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [pendingApprovals, setPendingApprovals] = useState<NurseAssessment[]>([]);
  const [prescriptions, setPrescriptions] = useState<MedicationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    Promise.all([
      fetchAppointments({ doctor_id: user?.id, date_filter: today }),
      fetchNurseAssessments(false),
      fetchPrescriptions(),
    ]).then(([a, na, rx]) => {
      setAppointments(a);
      setPendingApprovals(na);
      setPrescriptions(rx);
    }).finally(() => setLoading(false));
  }, [user?.id, today]);

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Good morning, {user?.full_name?.split(' ')[0]}</h1>
        <p className="text-muted-foreground mt-1">Here&apos;s your clinical overview for today.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Appointments Today" value={loading ? '…' : appointments.length} icon={Calendar} href="/doctor/patients" />
        <StatCard label="Nurse Approvals Pending" value={loading ? '…' : pendingApprovals.length} icon={ClipboardCheck} href="/doctor/approvals" />
        <StatCard label="Active Prescriptions" value={loading ? '…' : prescriptions.filter(r => r.status === 'active').length} icon={Pill} href="/doctor/prescriptions" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Appointments */}
        <div className="bg-card border rounded-xl">
          <div className="flex items-center justify-between px-6 py-4 border-b">
            <h2 className="font-semibold">Today&apos;s Appointments</h2>
            <Link href="/doctor/patients" className="text-xs text-muted-foreground hover:text-foreground">View all →</Link>
          </div>
          {loading ? (
            <div className="p-6 space-y-3">{Array.from({length:2}).map((_,i) => <div key={i} className="h-12 bg-muted rounded-lg animate-pulse" />)}</div>
          ) : appointments.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground text-sm">No appointments today.</div>
          ) : (
            <div className="divide-y">
              {appointments.map(appt => (
                <div key={appt.id} className="flex items-center justify-between px-6 py-3 hover:bg-muted/30 transition-colors">
                  <div>
                    <p className="font-medium text-sm">{appt.patient_display}</p>
                    <p className="text-xs text-muted-foreground">{appt.comment}</p>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {appt.start ? new Date(appt.start).toLocaleTimeString('en-ET',{hour:'2-digit',minute:'2-digit'}) : '—'}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pending Nurse Approvals */}
        <div className="bg-card border rounded-xl">
          <div className="flex items-center justify-between px-6 py-4 border-b">
            <h2 className="font-semibold">Pending Nurse Approvals</h2>
            <Link href="/doctor/approvals" className="text-xs text-muted-foreground hover:text-foreground">Review all →</Link>
          </div>
          {loading ? (
            <div className="p-6 space-y-3">{Array.from({length:2}).map((_,i) => <div key={i} className="h-12 bg-muted rounded-lg animate-pulse" />)}</div>
          ) : pendingApprovals.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground text-sm">All assessments reviewed.</div>
          ) : (
            <div className="divide-y">
              {pendingApprovals.map(na => (
                <div key={na.id} className="flex items-center justify-between px-6 py-3 hover:bg-muted/30 transition-colors">
                  <div>
                    <p className="font-medium text-sm">{na.subject?.display}</p>
                    <p className="text-xs text-muted-foreground">BP: {na.finding?.bp} · Temp: {na.finding?.temp}</p>
                  </div>
                  <Link href="/doctor/approvals" className="text-xs px-2.5 py-1 rounded-md border hover:bg-muted transition-colors">Review</Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
