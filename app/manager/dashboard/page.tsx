'use client';
import { useEffect, useState } from 'react';
import { fetchReportSummary, fetchUsers } from '@/lib/api';
import { ReportSummary, User } from '@/types/fhir';
import { Users, Wallet, Activity, Calendar, FlaskConical, ReceiptText, Stethoscope } from 'lucide-react';

function StatCard({ label, value, icon: Icon, sub }: { label: string; value: string | number; icon: any; sub?: string }) {
  return (
    <div className="bg-card border rounded-xl p-6">
      <div className="p-2 rounded-lg bg-muted w-fit mb-4"><Icon className="h-5 w-5 text-foreground" /></div>
      <p className="text-3xl font-bold tracking-tight">{value}</p>
      <p className="text-sm text-muted-foreground mt-1">{label}</p>
      {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
    </div>
  );
}

export default function ManagerDashboard() {
  const [summary, setSummary] = useState<ReportSummary | null>(null);
  const [doctors, setDoctors] = useState<User[]>([]);
  const [nurses, setNurses] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchReportSummary(), fetchUsers('doctor'), fetchUsers('nurse')])
      .then(([s, d, n]) => { setSummary(s); setDoctors(d); setNurses(n); })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Hospital Overview</h1>
        <p className="text-muted-foreground mt-1">Full operational and financial report.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Patients" value={loading ? '…' : summary?.total_patients ?? 0} icon={Users} />
        <StatCard label="Total Encounters" value={loading ? '…' : summary?.total_encounters ?? 0} icon={Activity} />
        <StatCard label="Revenue Collected" value={loading ? '…' : `${summary?.total_revenue_etb.toLocaleString() ?? 0} ETB`} icon={Wallet} />
        <StatCard label="Pending Invoices" value={loading ? '…' : summary?.pending_invoices ?? 0} icon={ReceiptText} />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Active Doctors" value={loading ? '…' : summary?.active_doctors ?? 0} icon={Stethoscope} />
        <StatCard label="Active Nurses" value={loading ? '…' : summary?.active_nurses ?? 0} icon={Users} />
        <StatCard label="Appointments Today" value={loading ? '…' : summary?.appointments_today ?? 0} icon={Calendar} />
        <StatCard label="Pending Lab Reports" value={loading ? '…' : summary?.pending_lab_reports ?? 0} icon={FlaskConical} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card border rounded-xl">
          <div className="px-6 py-4 border-b font-semibold">Doctor Directory</div>
          {loading ? <div className="p-6 space-y-2">{Array.from({length:2}).map((_,i)=><div key={i} className="h-10 bg-muted rounded animate-pulse"/>)}</div> : (
            <div className="divide-y">
              {doctors.map(d => (
                <div key={d.id} className="flex items-center gap-3 px-6 py-3">
                  <div className="h-8 w-8 rounded-full bg-foreground text-background flex items-center justify-center text-xs font-bold flex-shrink-0">
                    {d.full_name.split(' ').map(n=>n[0]).slice(0,2).join('')}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{d.full_name}</p>
                    <p className="text-xs text-muted-foreground">{d.specialization} · {d.department}</p>
                  </div>
                  <span className={`ml-auto text-xs px-2 py-0.5 rounded-full border ${d.is_active ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-border text-muted-foreground'}`}>
                    {d.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="bg-card border rounded-xl">
          <div className="px-6 py-4 border-b font-semibold">Nurse Directory</div>
          {loading ? <div className="p-6 space-y-2">{Array.from({length:2}).map((_,i)=><div key={i} className="h-10 bg-muted rounded animate-pulse"/>)}</div> : (
            <div className="divide-y">
              {nurses.map(n => (
                <div key={n.id} className="flex items-center gap-3 px-6 py-3">
                  <div className="h-8 w-8 rounded-full bg-foreground text-background flex items-center justify-center text-xs font-bold flex-shrink-0">
                    {n.full_name.split(' ').map(x=>x[0]).slice(0,2).join('')}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{n.full_name}</p>
                    <p className="text-xs text-muted-foreground">{n.department}</p>
                  </div>
                  <span className="ml-auto text-xs px-2 py-0.5 rounded-full border border-emerald-200 bg-emerald-50 text-emerald-700">Active</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
