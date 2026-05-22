'use client';
import { useEffect, useState } from 'react';
import { fetchNurseAssessments, fetchPatients } from '@/lib/api';
import { NurseAssessment, Patient } from '@/types/fhir';
import { ClipboardCheck, Users, AlertCircle, CheckCircle2, ChevronRight } from 'lucide-react';
import Link from 'next/link';

function StatCard({ label, value, icon: Icon, href, accent }: any) {
  const content = (
    <div className="bg-card border rounded-xl p-6 hover:shadow-sm transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <div className="p-2 rounded-lg bg-muted"><Icon className={`h-5 w-5 ${accent || 'text-foreground'}`} /></div>
        {href && <ChevronRight className="h-4 w-4 text-muted-foreground" />}
      </div>
      <p className="text-3xl font-bold tracking-tight">{value}</p>
      <p className="text-sm text-muted-foreground mt-1">{label}</p>
    </div>
  );
  return href ? <Link href={href}>{content}</Link> : content;
}

export default function NurseDashboard() {
  const [assessments, setAssessments] = useState<NurseAssessment[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchNurseAssessments(), fetchPatients()])
      .then(([a, p]) => { setAssessments(a); setPatients(p); })
      .finally(() => setLoading(false));
  }, []);

  const pending = assessments.filter(a => !a.approved);
  const approved = assessments.filter(a => a.approved);

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Nurse Dashboard</h1>
        <p className="text-muted-foreground mt-1">Manage patient assessments and vitals.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Total Patients" value={loading ? '…' : patients.length} icon={Users} href="/nurse/patients" />
        <StatCard label="Pending Approval" value={loading ? '…' : pending.length} icon={AlertCircle} href="/nurse/assessments" accent="text-amber-500" />
        <StatCard label="Assessments Approved" value={loading ? '…' : approved.length} icon={CheckCircle2} href="/nurse/assessments" accent="text-emerald-600" />
      </div>

      <div className="bg-card border rounded-xl">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h2 className="font-semibold">Pending Assessments</h2>
          <Link href="/nurse/assessments" className="text-xs text-muted-foreground hover:text-foreground">View all →</Link>
        </div>
        {loading ? (
          <div className="p-6 space-y-3">{Array.from({length:2}).map((_,i) => <div key={i} className="h-14 bg-muted rounded-lg animate-pulse" />)}</div>
        ) : pending.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground text-sm">No pending assessments.</div>
        ) : (
          <div className="divide-y">
            {pending.map(na => (
              <div key={na.id} className="flex items-start justify-between px-6 py-4 hover:bg-muted/30 transition-colors">
                <div className="flex items-start gap-3">
                  <ClipboardCheck className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="font-medium text-sm">{na.subject?.display}</p>
                    <p className="text-xs text-muted-foreground">
                      BP: {na.finding?.bp} · Pulse: {na.finding?.pulse} · Temp: {na.finding?.temp}
                    </p>
                    {na.note?.[0]?.text && <p className="text-xs text-muted-foreground mt-0.5 italic">&ldquo;{na.note[0].text}&rdquo;</p>}
                  </div>
                </div>
                <span className="text-xs px-2 py-0.5 rounded-full border border-amber-200 bg-amber-50 text-amber-700 whitespace-nowrap">Awaiting doctor</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
