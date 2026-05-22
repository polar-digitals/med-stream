'use client';
import { useEffect, useState, useCallback } from 'react';
import { fetchNurseAssessments, approveNurseAssessment } from '@/lib/api';
import { NurseAssessment } from '@/types/fhir';
import { useAuth } from '@/lib/auth-context';
import { CheckCircle2, Clock, Loader2 } from 'lucide-react';

export default function DoctorApprovalsPage() {
  const { user } = useAuth();
  const [assessments, setAssessments] = useState<NurseAssessment[]>([]);
  const [loading, setLoading] = useState(true);
  const [approving, setApproving] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    fetchNurseAssessments().then(setAssessments).finally(() => setLoading(false));
  }, []);
  useEffect(() => { load(); }, [load]);

  const handleApprove = async (id: string) => {
    if (!user) return;
    setApproving(id);
    try {
      await approveNurseAssessment(id, user.id, user.full_name);
      load();
    } finally { setApproving(null); }
  };

  const pending = assessments.filter(a => !a.approved);
  const approved = assessments.filter(a => a.approved);

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Nurse Approval Queue</h1>
        <p className="text-muted-foreground mt-1">Review and approve nursing assessments before consultation.</p>
      </div>

      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-amber-500" />
          <h2 className="font-semibold">Awaiting Approval ({pending.length})</h2>
        </div>
        {loading ? (
          Array.from({length:2}).map((_,i) => <div key={i} className="h-36 bg-muted rounded-xl animate-pulse" />)
        ) : pending.length === 0 ? (
          <div className="bg-card border rounded-xl p-10 text-center text-muted-foreground text-sm">No pending assessments. All clear!</div>
        ) : pending.map(na => (
          <div key={na.id} className="bg-card border rounded-xl p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="font-semibold text-lg">{na.subject?.display}</p>
                <p className="text-sm text-muted-foreground">
                  Assessed by {na.assessor?.display} · {na.date ? new Date(na.date).toLocaleString('en-ET', {dateStyle:'medium', timeStyle:'short'}) : '—'}
                </p>
              </div>
              <button onClick={() => handleApprove(na.id)} disabled={approving === na.id}
                className="flex items-center gap-2 px-4 py-2 rounded-md bg-foreground text-background text-sm font-medium hover:opacity-90 disabled:opacity-50">
                {approving === na.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                {approving === na.id ? 'Approving…' : 'Approve Assessment'}
              </button>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
              {[
                ['Blood Pressure', na.finding?.bp],
                ['Pulse', na.finding?.pulse],
                ['Temperature', na.finding?.temp],
                ['SpO₂', na.finding?.spo2],
                ['Weight', na.finding?.weight],
                ['Height', na.finding?.height],
              ].map(([label, val]) => (
                <div key={label} className="bg-muted rounded-lg p-3 text-center">
                  <p className="text-xs text-muted-foreground mb-1">{label}</p>
                  <p className="text-sm font-semibold">{val || '—'}</p>
                </div>
              ))}
            </div>
            {na.note?.[0]?.text && (
              <p className="mt-4 text-sm text-muted-foreground italic border-l-2 border-border pl-3">&ldquo;{na.note[0].text}&rdquo;</p>
            )}
          </div>
        ))}
      </div>

      {approved.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <h2 className="font-semibold text-muted-foreground">Already Approved ({approved.length})</h2>
          </div>
          <div className="space-y-2">
            {approved.map(na => (
              <div key={na.id} className="bg-muted/30 border rounded-xl px-6 py-4 flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm">{na.subject?.display}</p>
                  <p className="text-xs text-muted-foreground">BP: {na.finding?.bp} · Pulse: {na.finding?.pulse} · Temp: {na.finding?.temp}</p>
                </div>
                <span className="text-xs px-2.5 py-1 rounded-full border border-emerald-200 bg-emerald-50 text-emerald-700">Approved</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
