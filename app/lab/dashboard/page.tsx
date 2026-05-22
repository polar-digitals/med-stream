'use client';
import { useEffect, useState } from 'react';
import { fetchLabReports } from '@/lib/api';
import { DiagnosticReport } from '@/types/fhir';
import { FlaskConical, Clock, CheckCircle2, ChevronRight } from 'lucide-react';
import Link from 'next/link';

export default function LabDashboard() {
  const [reports, setReports] = useState<DiagnosticReport[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLabReports().then(setReports).finally(() => setLoading(false));
  }, []);

  const pending = reports.filter(r => r.status === 'registered' || r.status === 'partial');
  const completed = reports.filter(r => r.status === 'final' || r.status === 'amended');

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Lab Dashboard</h1>
        <p className="text-muted-foreground mt-1">Manage diagnostic reports and test results.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Total Reports', value: reports.length, icon: FlaskConical, href: '/lab/reports' },
          { label: 'Pending', value: pending.length, icon: Clock, href: '/lab/reports' },
          { label: 'Completed', value: completed.length, icon: CheckCircle2, href: '/lab/reports' },
        ].map(card => (
          <Link key={card.label} href={card.href}>
            <div className="bg-card border rounded-xl p-6 hover:shadow-sm transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <div className="p-2 rounded-lg bg-muted"><card.icon className="h-5 w-5 text-foreground" /></div>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </div>
              <p className="text-3xl font-bold">{loading ? '…' : card.value}</p>
              <p className="text-sm text-muted-foreground mt-1">{card.label}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="bg-card border rounded-xl">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h2 className="font-semibold">Pending Lab Reports</h2>
          <Link href="/lab/reports" className="text-xs text-muted-foreground hover:text-foreground">View all →</Link>
        </div>
        {loading ? (
          <div className="p-6 space-y-3">{Array.from({length:2}).map((_,i) => <div key={i} className="h-12 bg-muted rounded-lg animate-pulse" />)}</div>
        ) : pending.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground text-sm">No pending reports.</div>
        ) : (
          <div className="divide-y">
            {pending.map(r => (
              <div key={r.id} className="flex items-center justify-between px-6 py-4 hover:bg-muted/30 transition-colors">
                <div>
                  <p className="font-medium text-sm">{r.code?.text}</p>
                  <p className="text-xs text-muted-foreground">{r.subject?.display}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground">
                    {r.effectiveDateTime ? new Date(r.effectiveDateTime).toLocaleDateString() : '—'}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-xs border border-amber-200 bg-amber-50 text-amber-700 capitalize">{r.status}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
