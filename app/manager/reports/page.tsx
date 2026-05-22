'use client';
import { useEffect, useState } from 'react';
import { fetchReportSummary } from '@/lib/api';
import { ReportSummary } from '@/types/fhir';
import { BarChart3, TrendingUp, Users, Activity } from 'lucide-react';

export default function ManagerReportsPage() {
  const [summary, setSummary] = useState<ReportSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReportSummary().then(setSummary).finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Analytics & Reports</h1>
        <p className="text-muted-foreground mt-1">Detailed performance metrics for the hospital.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card border rounded-xl p-8 space-y-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-muted rounded-lg"><TrendingUp className="h-5 w-5" /></div>
            <h2 className="text-xl font-bold">Financial Performance</h2>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-2">Total Revenue Collected</p>
            <p className="text-5xl font-black">{loading ? '…' : summary?.total_revenue_etb.toLocaleString()} <span className="text-2xl text-muted-foreground">ETB</span></p>
          </div>
          <div className="grid grid-cols-2 gap-4 pt-6 border-t">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Pending Invoices</p>
              <p className="text-2xl font-bold">{loading ? '…' : summary?.pending_invoices}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Average Revenue / Patient</p>
              <p className="text-2xl font-bold">
                {loading || !summary?.total_patients ? '…' : Math.round(summary.total_revenue_etb / summary.total_patients).toLocaleString()} ETB
              </p>
            </div>
          </div>
        </div>

        <div className="bg-card border rounded-xl p-8 space-y-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-muted rounded-lg"><Activity className="h-5 w-5" /></div>
            <h2 className="text-xl font-bold">Clinical Operations</h2>
          </div>
          <div className="grid grid-cols-2 gap-6">
            <div>
              <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-2">Total Patients</p>
              <p className="text-4xl font-black flex items-baseline gap-2">
                {loading ? '…' : summary?.total_patients}
                <Users className="h-5 w-5 text-muted-foreground" />
              </p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-2">Encounters</p>
              <p className="text-4xl font-black flex items-baseline gap-2">
                {loading ? '…' : summary?.total_encounters}
                <Activity className="h-5 w-5 text-muted-foreground" />
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 pt-6 border-t">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Active Doctors</p>
              <p className="text-2xl font-bold">{loading ? '…' : summary?.active_doctors}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Active Nurses</p>
              <p className="text-2xl font-bold">{loading ? '…' : summary?.active_nurses}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
