'use client';
import { useEffect, useState } from 'react';
import { fetchUsers } from '@/lib/api';
import { User } from '@/types/fhir';
import { Search } from 'lucide-react';

export default function ManagerStaffPage() {
  const [staff, setStaff] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchUsers().then(setStaff).finally(() => setLoading(false));
  }, []);

  const filtered = staff.filter(u => 
    u.full_name.toLowerCase().includes(search.toLowerCase()) || 
    u.role.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Staff Directory</h1>
        <p className="text-muted-foreground mt-1">Manage system access and staff roles.</p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or role…"
          className="w-full pl-9 pr-4 py-2.5 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
      </div>

      <div className="bg-card border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="border-b bg-muted/40">
            <tr>
              {['Name', 'Username', 'Role', 'Department', 'Specialization', 'Status'].map(h => (
                <th key={h} className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y">
            {loading ? Array.from({length:5}).map((_,i) => (
              <tr key={i}><td colSpan={6} className="px-6 py-4"><div className="h-5 bg-muted rounded animate-pulse" /></td></tr>
            )) : filtered.map(u => (
              <tr key={u.id} className="hover:bg-muted/20 transition-colors">
                <td className="px-6 py-4 font-medium">{u.full_name}</td>
                <td className="px-6 py-4 font-mono text-xs text-muted-foreground">{u.username}</td>
                <td className="px-6 py-4 capitalize">{u.role}</td>
                <td className="px-6 py-4 text-muted-foreground">{u.department || '—'}</td>
                <td className="px-6 py-4 text-muted-foreground">{u.specialization || '—'}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-0.5 rounded-full text-xs border ${
                    u.is_active ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-border text-muted-foreground'
                  }`}>{u.is_active ? 'Active' : 'Disabled'}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
