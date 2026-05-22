'use client';
import { useEffect, useState } from 'react';
import { fetchUsers } from '@/lib/api';
import { User } from '@/types/fhir';

export default function ReceptionistDoctorsPage() {
  const [doctors, setDoctors] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchUsers('doctor').then(setDoctors).finally(() => setLoading(false)); }, []);

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Doctor Directory</h1>
        <p className="text-muted-foreground mt-1">{doctors.length} active physicians on staff.</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? Array.from({length:3}).map((_,i) => (
          <div key={i} className="bg-card border rounded-xl p-6 h-32 animate-pulse bg-muted" />
        )) : doctors.map(d => (
          <div key={d.id} className="bg-card border rounded-xl p-6 hover:shadow-sm transition-shadow">
            <div className="flex items-center gap-4 mb-4">
              <div className="h-12 w-12 rounded-full bg-foreground text-background flex items-center justify-center font-bold text-sm flex-shrink-0">
                {d.full_name.split(' ').map(n => n[0]).slice(0,2).join('')}
              </div>
              <div>
                <p className="font-semibold">{d.full_name}</p>
                <p className="text-sm text-muted-foreground">{d.specialization}</p>
              </div>
            </div>
            <div className="space-y-1 text-sm text-muted-foreground">
              <p>Department: <span className="text-foreground">{d.department}</span></p>
              <p>Username: <span className="font-mono text-xs">{d.username}</span></p>
            </div>
            <span className={`mt-3 inline-block px-2 py-0.5 rounded-full text-xs border ${d.is_active ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-border text-muted-foreground'}`}>
              {d.is_active ? 'On Duty' : 'Inactive'}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
