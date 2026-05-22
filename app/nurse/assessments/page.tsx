'use client';
import { useEffect, useState, useCallback } from 'react';
import { fetchNurseAssessments } from '@/lib/api';
import { NurseAssessment } from '@/types/fhir';
import { ClipboardCheck, CheckCircle2, Clock } from 'lucide-react';

export default function NurseAssessmentsPage() {
  const [assessments, setAssessments] = useState<NurseAssessment[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    fetchNurseAssessments().then(setAssessments).finally(() => setLoading(false));
  }, []);
  useEffect(() => { load(); }, [load]);

  const pending = assessments.filter(a => !a.approved);
  const approved = assessments.filter(a => a.approved);

  function AssessmentCard({ na }: { na: NurseAssessment }) {
    return (
      <div className="bg-card border rounded-xl p-5 space-y-3">
        <div className="flex items-start justify-between">
          <div>
            <p className="font-semibold">{na.subject?.display}</p>
            <p className="text-xs text-muted-foreground">{na.date ? new Date(na.date).toLocaleString('en-ET', {dateStyle:'medium', timeStyle:'short'}) : '—'}</p>
          </div>
          {na.approved
            ? <span className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-full border border-emerald-200 bg-emerald-50 text-emerald-700"><CheckCircle2 className="h-3 w-3" /> Approved</span>
            : <span className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-full border border-amber-200 bg-amber-50 text-amber-700"><Clock className="h-3 w-3" /> Pending</span>
          }
        </div>
        <div className="grid grid-cols-3 gap-2 text-xs">
          {[
            ['BP', na.finding?.bp],
            ['Pulse', na.finding?.pulse],
            ['Temp', na.finding?.temp],
            ['SpO₂', na.finding?.spo2],
            ['Weight', na.finding?.weight],
            ['Height', na.finding?.height],
          ].map(([label, val]) => (
            <div key={label} className="bg-muted rounded-lg p-2">
              <p className="text-muted-foreground mb-0.5">{label}</p>
              <p className="font-medium">{val || '—'}</p>
            </div>
          ))}
        </div>
        {na.note?.[0]?.text && (
          <p className="text-xs text-muted-foreground italic border-l-2 border-border pl-3">&ldquo;{na.note[0].text}&rdquo;</p>
        )}
        {na.approved && na.approver?.display && (
          <p className="text-xs text-muted-foreground">Approved by: <span className="font-medium text-foreground">{na.approver.display}</span></p>
        )}
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Nurse Assessments</h1>
        <p className="text-muted-foreground mt-1">View all vitals records submitted for doctor approval.</p>
      </div>

      <div>
        <div className="flex items-center gap-2 mb-4">
          <Clock className="h-4 w-4 text-amber-500" />
          <h2 className="font-semibold">Pending Approval ({pending.length})</h2>
        </div>
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">{Array.from({length:2}).map((_,i) => <div key={i} className="h-40 bg-muted rounded-xl animate-pulse" />)}</div>
        ) : pending.length === 0 ? (
          <p className="text-muted-foreground text-sm py-4">All assessments have been reviewed.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {pending.map(na => <AssessmentCard key={na.id} na={na} />)}
          </div>
        )}
      </div>

      <div>
        <div className="flex items-center gap-2 mb-4">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <h2 className="font-semibold">Approved ({approved.length})</h2>
        </div>
        {loading ? null : approved.length === 0 ? (
          <p className="text-muted-foreground text-sm py-4">No approved assessments yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {approved.map(na => <AssessmentCard key={na.id} na={na} />)}
          </div>
        )}
      </div>
    </div>
  );
}
