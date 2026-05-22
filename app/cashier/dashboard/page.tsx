'use client';
import { useEffect, useState } from 'react';
import { fetchInvoices } from '@/lib/api';
import { Invoice } from '@/types/fhir';
import { ReceiptText, Wallet, AlertCircle, CheckCircle2, ChevronRight } from 'lucide-react';
import Link from 'next/link';

export default function CashierDashboard() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInvoices().then(setInvoices).finally(() => setLoading(false));
  }, []);

  const pending = invoices.filter(i => i.status === 'issued' || i.status === 'draft');
  const paid = invoices.filter(i => i.status === 'balanced');
  const revenue = paid.reduce((sum, i) => sum + (i.totalGross?.value || 0), 0);

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Cashier Dashboard</h1>
        <p className="text-muted-foreground mt-1">Billing and payment management.</p>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Invoices', value: loading ? '…' : invoices.length, icon: ReceiptText },
          { label: 'Pending Payment', value: loading ? '…' : pending.length, icon: AlertCircle },
          { label: 'Paid', value: loading ? '…' : paid.length, icon: CheckCircle2 },
          { label: 'Revenue (ETB)', value: loading ? '…' : revenue.toLocaleString(), icon: Wallet },
        ].map(card => (
          <Link key={card.label} href="/cashier/invoices">
            <div className="bg-card border rounded-xl p-6 hover:shadow-sm transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <div className="p-2 rounded-lg bg-muted"><card.icon className="h-5 w-5 text-foreground" /></div>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </div>
              <p className="text-2xl font-bold tracking-tight">{card.value}</p>
              <p className="text-sm text-muted-foreground mt-1">{card.label}</p>
            </div>
          </Link>
        ))}
      </div>
      <div className="bg-card border rounded-xl">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h2 className="font-semibold">Recent Invoices</h2>
          <Link href="/cashier/invoices" className="text-xs text-muted-foreground hover:text-foreground">Manage all →</Link>
        </div>
        {loading ? (
          <div className="p-6 space-y-3">{Array.from({length:3}).map((_,i) => <div key={i} className="h-12 bg-muted rounded-lg animate-pulse" />)}</div>
        ) : (
          <div className="divide-y">
            {invoices.slice(0,5).map(inv => (
              <div key={inv.id} className="flex items-center justify-between px-6 py-4 hover:bg-muted/30 transition-colors">
                <div>
                  <p className="font-medium text-sm">{inv.subject?.display}</p>
                  <p className="text-xs text-muted-foreground font-mono">{inv.id}</p>
                </div>
                <div className="flex items-center gap-4">
                  <p className="text-sm font-semibold">{inv.totalGross?.value?.toLocaleString()} ETB</p>
                  <span className={`px-2 py-0.5 rounded-full text-xs border capitalize ${
                    inv.status==='balanced' ? 'border-emerald-200 bg-emerald-50 text-emerald-700' :
                    inv.status==='issued' ? 'border-amber-200 bg-amber-50 text-amber-700' :
                    'border-border bg-muted text-muted-foreground'
                  }`}>{inv.status}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
