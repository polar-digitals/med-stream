'use client';
import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { fetchPatients, fetchObservations, fetchEncounters, fetchNurseAssessments } from '@/lib/api';
import { Patient, Observation, Encounter, NurseAssessment } from '@/types/fhir';
import { Suspense } from 'react';

function getPatientName(p: Patient) {
  return p.name?.[0] ? `${p.name[0].given.join(' ')} ${p.name[0].family}` : 'Unknown';
}

function EHRContent() {
  const params = useSearchParams();
  const patientId = params.get('patient');
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selected, setSelected] = useState<Patient | null>(null);
  const [observations, setObservations] = useState<Observation[]>([]);
  const [encounters, setEncounters] = useState<Encounter[]>([]);
  const [nurseChecks, setNurseChecks] = useState<NurseAssessment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchPatients(), fetchEncounters(), fetchObservations(), fetchNurseAssessments()])
      .then(([p, e, o, na]) => {
        setPatients(p);
        setEncounters(e);
        setObservations(o);
        setNurseChecks(na);
        if (patientId) setSelected(p.find(pt => pt.id === patientId) || null);
        else if (p.length) setSelected(p[0]);
      }).finally(() => setLoading(false));
  }, [patientId]);

  const patientObs = selected ? observations.filter(o => o.subject?.reference === `Patient/${selected.id}`) : [];
  const patientEnc = selected ? encounters.filter(e => e.subject?.reference === `Patient/${selected.id}`) : [];
  const patientNA = selected ? nurseChecks.filter(n => n.subject?.reference === `Patient/${selected.id}`) : [];

  return (
    <div className="p-8 flex gap-6 h-full">
      {/* Patient selector */}
      <div className="w-64 flex-shrink-0">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Select Patient</h2>
        <div className="space-y-1">
          {patients.map(p => (
            <button key={p.id} onClick={() => setSelected(p)}
              className={`w-full text-left px-3 py-2.5 rounded-md text-sm transition-colors ${selected?.id === p.id ? 'bg-foreground text-background' : 'hover:bg-muted'}`}>
              <p className="font-medium">{getPatientName(p)}</p>
              <p className={`text-xs ${selected?.id === p.id ? 'text-background/70' : 'text-muted-foreground'}`}>{p.identifier?.[0]?.value}</p>
            </button>
          ))}
        </div>
      </div>

      {/* EHR content */}
      <div className="flex-1 min-w-0 space-y-6">
        {loading ? (
          <div className="space-y-4">{Array.from({length:3}).map((_,i) => <div key={i} className="h-24 bg-muted rounded-xl animate-pulse" />)}</div>
        ) : !selected ? (
          <div className="bg-card border rounded-xl p-10 text-center text-muted-foreground">Select a patient to view their record.</div>
        ) : (
          <>
            {/* Patient header */}
            <div className="bg-card border rounded-xl p-6">
              <div className="flex items-start gap-4">
                <div className="h-14 w-14 rounded-full bg-foreground text-background flex items-center justify-center text-lg font-bold flex-shrink-0">
                  {getPatientName(selected).split(' ').map(n=>n[0]).slice(0,2).join('')}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 flex-1">
                  {[
                    ['Full Name', getPatientName(selected)],
                    ['MRN', selected.identifier?.[0]?.value || '—'],
                    ['Date of Birth', selected.birthDate || '—'],
                    ['Gender', selected.gender],
                    ['Blood Group', selected.bloodGroup || '—'],
                    ['Phone', selected.telecom?.[0]?.value || '—'],
                    ['City', selected.address?.[0]?.city || '—'],
                    ['Emergency', selected.emergencyContact?.name || '—'],
                  ].map(([label, val]) => (
                    <div key={label}>
                      <p className="text-xs text-muted-foreground">{label}</p>
                      <p className="text-sm font-medium capitalize">{val}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Encounters */}
            <div className="bg-card border rounded-xl">
              <div className="px-6 py-4 border-b font-semibold">Encounter History</div>
              {patientEnc.length === 0 ? <div className="px-6 py-8 text-muted-foreground text-sm">No encounters recorded.</div> : (
                <div className="divide-y">
                  {patientEnc.map(e => (
                    <div key={e.id} className="px-6 py-4 flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium">{e.reasonCode?.[0]?.text || 'Unspecified'}</p>
                        <p className="text-xs text-muted-foreground">{e.serviceType?.text} · {e.period?.start ? new Date(e.period.start).toLocaleDateString() : '—'}</p>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-xs border capitalize ${
                        e.status==='finished' ? 'border-emerald-200 bg-emerald-50 text-emerald-700' :
                        e.status==='in-progress' ? 'border-blue-200 bg-blue-50 text-blue-700' :
                        'border-border bg-muted text-muted-foreground'}`}>{e.status}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Vitals / Observations */}
            <div className="bg-card border rounded-xl">
              <div className="px-6 py-4 border-b font-semibold">Observations & Vitals</div>
              {patientObs.length === 0 ? <div className="px-6 py-8 text-muted-foreground text-sm">No observations recorded.</div> : (
                <div className="divide-y">
                  {patientObs.map(o => (
                    <div key={o.id} className="px-6 py-4 flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium">{o.code?.text}</p>
                        <p className="text-xs text-muted-foreground">{o.category?.[0]?.text} · {o.effectiveDateTime ? new Date(o.effectiveDateTime).toLocaleDateString() : '—'}</p>
                      </div>
                      <p className="text-sm font-semibold">
                        {o.valueString || (o.valueQuantity ? `${o.valueQuantity.value} ${o.valueQuantity.unit}` : '—')}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Nurse Assessments */}
            <div className="bg-card border rounded-xl">
              <div className="px-6 py-4 border-b font-semibold">Nurse Assessments</div>
              {patientNA.length === 0 ? <div className="px-6 py-8 text-muted-foreground text-sm">No assessments recorded.</div> : (
                <div className="divide-y">
                  {patientNA.map(na => (
                    <div key={na.id} className="px-6 py-4">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm text-muted-foreground">{na.date ? new Date(na.date).toLocaleString() : '—'} · By {na.assessor?.display}</p>
                        <span className={`text-xs px-2 py-0.5 rounded-full border ${na.approved ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-amber-200 bg-amber-50 text-amber-700'}`}>
                          {na.approved ? 'Approved' : 'Pending'}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-xs">
                        {Object.entries(na.finding || {}).map(([k, v]) => (
                          <div key={k} className="bg-muted rounded-lg p-2">
                            <p className="text-muted-foreground capitalize">{k.replace('spo2','SpO₂')}</p>
                            <p className="font-medium">{v}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function DoctorEHRPage() {
  return (
    <Suspense>
      <div>
        <div className="px-8 pt-8 pb-0">
          <h1 className="text-3xl font-bold tracking-tight">Electronic Health Record</h1>
          <p className="text-muted-foreground mt-1">Full clinical history, vitals, and encounter records.</p>
        </div>
        <EHRContent />
      </div>
    </Suspense>
  );
}
