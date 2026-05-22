'use client';
import { useEffect, useState, useCallback } from 'react';
import { fetchInvoices, fetchPatients, createInvoice, updateInvoiceStatus } from '@/lib/api';
import { Invoice, Patient } from '@/types/fhir';
import { Plus, X, ReceiptText, CheckCircle2, Loader2 } from 'lucide-react';

function getPatientName(p: Patient) {
  return p.name?.[0] ? `${p.name[0].given.join(' ')} ${p.name[0].family}` : 'Unknown';
}

const SERVICES = [
  { name: 'General Consultation', price: 250 },
  { name: 'Specialist Consultation', price: 400 },
  { name: 'Emergency Visit', price: 350 },
  { name: 'Follow-up Visit', price: 150 },
  { name: 'Complete Blood Count (CBC)', price: 200 },
  { name: 'Urinalysis', price: 150 },
  { name: 'X-Ray (Chest)', price: 450 },
  { name: 'Ultrasound', price: 600 },
];

export default function CashierInvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [processing, setProcessing] = useState<string | null>(null);
  
  const [formPatientId, setFormPatientId] = useState('');
  const [formItems, setFormItems] = useState<{name: string; price: number}[]>([]);
  const [selectedService, setSelectedService] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([fetchInvoices(), fetchPatients()])
      .then(([inv, p]) => { setInvoices(inv); setPatients(p); })
      .finally(() => setLoading(false));
  }, []);
  useEffect(() => { load(); }, [load]);

  const handleAddItem = () => {
    const s = SERVICES.find(x => x.name === selectedService);
    if (s) setFormItems([...formItems, s]);
    setSelectedService('');
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formPatientId || formItems.length === 0) return;
    setSubmitting(true);
    const patient = patients.find(p => p.id === formPatientId);
    const total = formItems.reduce((sum, item) => sum + item.price, 0);
    try {
      await createInvoice({
        id: '', status: 'issued',
        subject: { reference: `Patient/${formPatientId}`, display: patient ? getPatientName(patient) : '' },
        date: new Date().toISOString(),
        totalNet: { value: total, currency: 'ETB' },
        totalGross: { value: total, currency: 'ETB' },
        lineItem: formItems.map((item, i) => ({
          sequence: i + 1,
          chargeItemReference: { display: item.name },
          priceComponent: [{ type: 'base', amount: { value: item.price, currency: 'ETB' } }]
        })),
        paymentTerms: 'Payment due upon service delivery.',
      });
      setShowForm(false);
      setFormPatientId('');
      setFormItems([]);
      load();
    } finally { setSubmitting(false); }
  };

  const handlePay = async (id: string) => {
    setProcessing(id);
    try {
      await updateInvoiceStatus(id, 'balanced');
      load();
    } finally { setProcessing(null); }
  };

  const pending = invoices.filter(i => i.status === 'issued' || i.status === 'draft');
  const paid = invoices.filter(i => i.status === 'balanced');

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Invoices & Billing</h1>
          <p className="text-muted-foreground mt-1">Manage patient billing and payment collection.</p>
        </div>
        <button onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-md bg-foreground text-background text-sm font-medium hover:opacity-90">
          <Plus className="h-4 w-4" /> Create Invoice
        </button>
      </div>

      {showForm && (
        <div className="bg-card border rounded-xl p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold flex items-center gap-2"><ReceiptText className="h-4 w-4" /> New Invoice</h2>
            <button onClick={() => setShowForm(false)}><X className="h-4 w-4 text-muted-foreground" /></button>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium mb-1.5 text-muted-foreground uppercase tracking-wide">Patient *</label>
                <select value={formPatientId} onChange={e => setFormPatientId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                  <option value="">Select patient…</option>
                  {patients.map(p => <option key={p.id} value={p.id}>{getPatientName(p)}</option>)}
                </select>
              </div>
              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <label className="block text-xs font-medium mb-1.5 text-muted-foreground uppercase tracking-wide">Add Service/Item</label>
                  <select value={selectedService} onChange={e => setSelectedService(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                    <option value="">Select service to add…</option>
                    {SERVICES.map(s => <option key={s.name} value={s.name}>{s.name} — {s.price} ETB</option>)}
                  </select>
                </div>
                <button type="button" onClick={handleAddItem} disabled={!selectedService}
                  className="px-4 py-2.5 rounded-md border hover:bg-muted text-sm disabled:opacity-50">Add</button>
              </div>
            </div>
            
            <div className="border rounded-md p-4 bg-muted/20 flex flex-col">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Line Items</h3>
              {formItems.length === 0 ? (
                <div className="flex-1 flex items-center justify-center text-sm text-muted-foreground">No items added yet.</div>
              ) : (
                <div className="flex-1 space-y-2">
                  {formItems.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-sm">
                      <span>{item.name}</span>
                      <span className="font-medium">{item.price.toLocaleString()} ETB</span>
                    </div>
                  ))}
                </div>
              )}
              <div className="mt-4 pt-4 border-t flex justify-between font-bold text-lg">
                <span>Total Due:</span>
                <span>{formItems.reduce((s,i) => s + i.price, 0).toLocaleString()} ETB</span>
              </div>
              <button onClick={handleCreate} disabled={submitting || !formPatientId || formItems.length === 0}
                className="mt-6 w-full py-2.5 rounded-md bg-foreground text-background text-sm font-medium hover:opacity-90 disabled:opacity-50">
                {submitting ? 'Generating Invoice…' : 'Issue Invoice'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div>
        <h2 className="font-semibold mb-3">Pending Payments ({pending.length})</h2>
        <div className="bg-card border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="border-b bg-muted/40">
              <tr>
                {['Invoice ID', 'Patient', 'Date Issued', 'Total Amount', 'Status', 'Action'].map(h => (
                  <th key={h} className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {loading ? Array.from({length:2}).map((_,i) => (
                <tr key={i}><td colSpan={6} className="px-6 py-4"><div className="h-5 bg-muted rounded animate-pulse" /></td></tr>
              )) : pending.length === 0 ? (
                <tr><td colSpan={6} className="px-6 py-10 text-center text-muted-foreground text-sm">No pending invoices.</td></tr>
              ) : pending.map(inv => (
                <tr key={inv.id} className="hover:bg-muted/20 transition-colors">
                  <td className="px-6 py-4 font-mono text-xs">{inv.id}</td>
                  <td className="px-6 py-4 font-medium">{inv.subject?.display}</td>
                  <td className="px-6 py-4 text-muted-foreground text-xs">{inv.date ? new Date(inv.date).toLocaleString('en-ET') : '—'}</td>
                  <td className="px-6 py-4 font-semibold">{inv.totalGross?.value?.toLocaleString()} ETB</td>
                  <td className="px-6 py-4"><span className="px-2 py-0.5 rounded-full text-xs border border-amber-200 bg-amber-50 text-amber-700 capitalize">{inv.status}</span></td>
                  <td className="px-6 py-4">
                    <button onClick={() => handlePay(inv.id)} disabled={processing === inv.id}
                      className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-md bg-foreground text-background hover:opacity-90 disabled:opacity-50">
                      {processing === inv.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <CheckCircle2 className="h-3 w-3" />}
                      Process Payment
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <h2 className="font-semibold mb-3">Paid Invoices ({paid.length})</h2>
        <div className="bg-card border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="border-b bg-muted/40">
              <tr>
                {['Invoice ID', 'Patient', 'Date Issued', 'Items', 'Total Paid'].map(h => (
                  <th key={h} className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {loading ? null : paid.length === 0 ? (
                <tr><td colSpan={5} className="px-6 py-10 text-center text-muted-foreground text-sm">No paid invoices.</td></tr>
              ) : paid.map(inv => (
                <tr key={inv.id} className="hover:bg-muted/20 transition-colors">
                  <td className="px-6 py-4 font-mono text-xs text-muted-foreground">{inv.id}</td>
                  <td className="px-6 py-4 font-medium">{inv.subject?.display}</td>
                  <td className="px-6 py-4 text-muted-foreground text-xs">{inv.date ? new Date(inv.date).toLocaleDateString() : '—'}</td>
                  <td className="px-6 py-4 text-xs text-muted-foreground max-w-xs truncate">
                    {inv.lineItem?.map(l => l.chargeItemReference?.display).join(', ')}
                  </td>
                  <td className="px-6 py-4 font-semibold text-emerald-600">{inv.totalGross?.value?.toLocaleString()} ETB</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
