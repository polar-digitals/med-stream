'use client';
import { useEffect, useState, useCallback, useRef } from 'react';
import { fetchPatients, createPatient } from '@/lib/api';
import { Patient } from '@/types/fhir';
import { Plus, X, Search, User, Printer } from 'lucide-react';

function getPatientName(p: Patient) {
  return p.name?.[0] ? `${p.name[0].given.join(' ')} ${p.name[0].family}` : 'Unknown';
}
function getMRN(p: Patient) { return p.identifier?.[0]?.value || '—'; }

export default function ReceptionistPatientsPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [printPatient, setPrintPatient] = useState<Patient | null>(null);
  const [form, setForm] = useState({
    family: '', given: '', gender: 'male', birthDate: '', phone: ''
  });

  const load = useCallback(() => {
    setLoading(true);
    fetchPatients().then(setPatients).finally(() => setLoading(false));
  }, []);
  useEffect(() => { load(); }, [load]);

  const filtered = patients.filter(p => {
    const name = getPatientName(p).toLowerCase();
    const mrn = getMRN(p).toLowerCase();
    return name.includes(search.toLowerCase()) || mrn.includes(search.toLowerCase());
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const generatedMRN = `MRN-${Date.now().toString().slice(-6)}`;
      await createPatient({
        id: '',
        identifier: [{ system: 'http://medstream.et/mrn', value: generatedMRN }],
        name: [{ family: form.family, given: [form.given] }],
        gender: form.gender as any,
        birthDate: form.birthDate,
        telecom: [{ system: 'phone', value: form.phone }],
        address: [{ line: [], city: 'Addis Ababa', state: 'Addis Ababa', postalCode: '1000', country: 'ETH' }]
      });
      setShowForm(false);
      setForm({ family: '', given: '', gender: 'male', birthDate: '', phone: '' });
      load();
    } finally { setSubmitting(false); }
  };

  const handlePrint = (p: Patient) => {
    setPrintPatient(p);
    setTimeout(() => {
      window.print();
    }, 100);
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          body * { visibility: hidden; }
          #print-section, #print-section * { visibility: visible; }
          #print-section { position: absolute; left: 0; top: 0; width: 100%; height: 100%; }
        }
      `}} />

      {/* Patient ID Card Print View */}
      {printPatient && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center print:bg-white">
          <div className="bg-white p-8 rounded-xl shadow-2xl relative max-w-md w-full print:shadow-none print:p-0">
            <button onClick={() => setPrintPatient(null)} className="absolute top-4 right-4 print:hidden">
              <X className="h-5 w-5 text-muted-foreground hover:text-black" />
            </button>
            <div className="text-center mb-6 print:hidden">
              <h2 className="text-lg font-bold">Print Preview</h2>
              <p className="text-sm text-muted-foreground">Press Ctrl+P or Cmd+P to print if it doesn't open automatically.</p>
            </div>
            
            <div id="print-section" className="mx-auto border-2 border-black w-[3.375in] h-[2.125in] bg-white text-black p-4 rounded-xl flex flex-col justify-between relative overflow-hidden">
              {/* Background watermark */}
              <div className="absolute inset-0 opacity-5 pointer-events-none flex items-center justify-center">
                <Plus className="h-32 w-32" />
              </div>
              
              <div className="flex items-center justify-between border-b-2 border-black pb-2 z-10">
                <div className="flex items-center gap-1.5 font-black text-sm uppercase tracking-widest">
                  <div className="h-5 w-5 bg-black text-white flex items-center justify-center rounded-sm">
                    <Plus className="h-4 w-4" />
                  </div>
                  Med-Stream
                </div>
                <div className="text-[10px] font-bold text-right uppercase leading-tight">Patient<br/>ID Card</div>
              </div>
              
              <div className="z-10 py-1">
                <p className="text-[10px] uppercase text-gray-500 font-bold tracking-wider mb-0.5">Patient Name</p>
                <p className="font-bold text-sm leading-tight truncate">{getPatientName(printPatient)}</p>
                
                <div className="grid grid-cols-2 mt-2 gap-2">
                  <div>
                    <p className="text-[9px] uppercase text-gray-500 font-bold tracking-wider mb-0.5">Unique ID (MRN)</p>
                    <p className="font-mono text-xs font-bold bg-black text-white px-1.5 py-0.5 rounded inline-block">
                      {getMRN(printPatient)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[9px] uppercase text-gray-500 font-bold tracking-wider mb-0.5">DOB / Gender</p>
                    <p className="text-xs font-bold capitalize">{printPatient.birthDate || '—'} · {printPatient.gender}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 flex justify-center print:hidden">
              <button onClick={() => window.print()} className="flex items-center gap-2 px-6 py-2.5 rounded-md bg-foreground text-background font-medium hover:opacity-90">
                <Printer className="h-4 w-4" /> Print Card Now
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="p-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Patient Directory</h1>
            <p className="text-muted-foreground mt-1">Manage core patient registration.</p>
          </div>
          <button onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-md bg-foreground text-background text-sm font-medium hover:opacity-90">
            <Plus className="h-4 w-4" /> Quick Register
          </button>
        </div>

        {showForm && (
          <div className="bg-card border rounded-xl p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-semibold flex items-center gap-2"><User className="h-4 w-4" /> Quick Patient Registration</h2>
              <button onClick={() => setShowForm(false)}><X className="h-4 w-4 text-muted-foreground" /></button>
            </div>
            <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="lg:col-span-2">
                <label className="block text-xs font-medium mb-1.5 text-muted-foreground uppercase tracking-wide">First Name *</label>
                <input type="text" required value={form.given} onChange={e => setForm(f => ({...f, given: e.target.value}))}
                  className="w-full px-3 py-2.5 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
              <div className="lg:col-span-2">
                <label className="block text-xs font-medium mb-1.5 text-muted-foreground uppercase tracking-wide">Last Name *</label>
                <input type="text" required value={form.family} onChange={e => setForm(f => ({...f, family: e.target.value}))}
                  className="w-full px-3 py-2.5 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5 text-muted-foreground uppercase tracking-wide">Gender *</label>
                <select value={form.gender} onChange={e => setForm(f => ({...f, gender: e.target.value}))}
                  className="w-full px-3 py-2.5 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>
              <div className="lg:col-span-2">
                <label className="block text-xs font-medium mb-1.5 text-muted-foreground uppercase tracking-wide">Date of Birth *</label>
                <input type="date" required value={form.birthDate} onChange={e => setForm(f => ({...f, birthDate: e.target.value}))}
                  className="w-full px-3 py-2.5 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
              <div className="lg:col-span-3 flex items-end gap-3">
                <div className="flex-1">
                  <label className="block text-xs font-medium mb-1.5 text-muted-foreground uppercase tracking-wide">Phone Number</label>
                  <input type="tel" value={form.phone} onChange={e => setForm(f => ({...f, phone: e.target.value}))}
                    className="w-full px-3 py-2.5 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                </div>
                <button type="submit" disabled={submitting}
                  className="px-6 py-2.5 h-[42px] rounded-md bg-foreground text-background text-sm font-medium hover:opacity-90 disabled:opacity-50">
                  {submitting ? 'Saving…' : 'Register'}
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or unique ID…"
            className="w-full pl-9 pr-4 py-2.5 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
        </div>

        <div className="bg-card border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="border-b bg-muted/40">
              <tr>
                {['Unique ID (MRN)', 'Full Name', 'Gender', 'DOB', 'Phone', 'Action'].map(h => (
                  <th key={h} className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {loading ? Array.from({length:4}).map((_,i) => (
                <tr key={i}><td colSpan={6} className="px-6 py-4"><div className="h-5 bg-muted rounded animate-pulse" /></td></tr>
              )) : filtered.map(p => (
                <tr key={p.id} className="hover:bg-muted/20 transition-colors">
                  <td className="px-6 py-4 font-mono text-xs font-semibold">{getMRN(p)}</td>
                  <td className="px-6 py-4 font-medium">{getPatientName(p)}</td>
                  <td className="px-6 py-4 capitalize text-muted-foreground">{p.gender}</td>
                  <td className="px-6 py-4 text-muted-foreground">{p.birthDate || '—'}</td>
                  <td className="px-6 py-4 text-muted-foreground">{p.telecom?.[0]?.value || '—'}</td>
                  <td className="px-6 py-4">
                    <button onClick={() => handlePrint(p)}
                      className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-md border hover:bg-muted transition-colors">
                      <Printer className="h-3.5 w-3.5" /> Print Card
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
