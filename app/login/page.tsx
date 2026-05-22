'use client';

import { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { HeartPulse, AlertCircle, Loader2, Eye, EyeOff } from 'lucide-react';
import { Role } from '@/types/fhir';

const ROLE_LABELS: Record<Role, string> = {
  receptionist: 'Receptionist',
  nurse: 'Nurse',
  doctor: 'Doctor',
  lab: 'Lab Reporter',
  cashier: 'Cashier',
  manager: 'Manager',
};

const DEMO_ACCOUNTS: { role: Role; username: string; password: string }[] = [
  { role: 'receptionist', username: 'reception1', password: 'password123' },
  { role: 'nurse',        username: 'nurse1',      password: 'password123' },
  { role: 'doctor',       username: 'doctor1',     password: 'password123' },
  { role: 'lab',          username: 'lab1',        password: 'password123' },
  { role: 'cashier',      username: 'cashier1',    password: 'password123' },
  { role: 'manager',      username: 'manager1',    password: 'password123' },
];

export default function LoginPage() {
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(username, password);
    } catch (err: any) {
      if (err.message && (err.message.includes('fetch') || err.message.includes('Network') || err.message.includes('Failed to fetch'))) {
        setError('Network error: Could not connect to the backend server. Make sure it is running.');
      } else {
        setError(err.message || 'Invalid username or password.');
      }
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (acc: typeof DEMO_ACCOUNTS[0]) => {
    setUsername(acc.username);
    setPassword(acc.password);
    setError('');
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left Panel */}
      <div className="hidden lg:flex flex-col justify-between w-[420px] border-r bg-card p-12">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-foreground">
            <HeartPulse className="h-5 w-5 text-background" />
          </div>
          <span className="font-bold text-lg tracking-tight">MedStream HMS</span>
        </div>

        <div>
          <blockquote className="text-2xl font-light leading-relaxed text-foreground/80 mb-6">
            "Connecting care. Streamlining every step of the patient journey."
          </blockquote>
          <p className="text-sm text-muted-foreground">
            A FHIR-compliant hospital management system designed for Ethiopian healthcare facilities.
          </p>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Demo Accounts</p>
          <div className="grid grid-cols-2 gap-2">
            {DEMO_ACCOUNTS.map(acc => (
              <button
                key={acc.role}
                onClick={() => fillDemo(acc)}
                className="text-left p-2.5 rounded-md border border-border hover:bg-muted/60 transition-colors"
              >
                <p className="text-xs font-semibold">{ROLE_LABELS[acc.role]}</p>
                <p className="text-xs text-muted-foreground">{acc.username}</p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel — Login Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-sm">
          {/* Mobile Logo */}
          <div className="flex items-center gap-3 mb-10 lg:hidden">
            <div className="p-2 rounded-lg bg-foreground">
              <HeartPulse className="h-5 w-5 text-background" />
            </div>
            <span className="font-bold text-lg">MedStream HMS</span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight mb-1">Sign in</h1>
          <p className="text-muted-foreground mb-8 text-sm">Enter your credentials to access your dashboard.</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="username" className="block text-sm font-medium mb-1.5">
                Username
              </label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={e => setUsername(e.target.value)}
                required
                autoComplete="username"
                placeholder="e.g. doctor1"
                className="w-full px-3 py-2.5 rounded-md border border-input bg-background text-sm
                           focus:outline-none focus:ring-2 focus:ring-ring transition-shadow"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className="w-full px-3 py-2.5 pr-10 rounded-md border border-input bg-background text-sm
                             focus:outline-none focus:ring-2 focus:ring-ring transition-shadow"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 p-3 rounded-md bg-destructive/10 text-destructive text-sm">
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-md
                         bg-foreground text-background text-sm font-medium
                         hover:opacity-90 disabled:opacity-50 transition-opacity"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          {/* Mobile demo accounts */}
          <div className="mt-8 lg:hidden">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Demo Accounts</p>
            <div className="grid grid-cols-2 gap-2">
              {DEMO_ACCOUNTS.map(acc => (
                <button
                  key={acc.role}
                  onClick={() => fillDemo(acc)}
                  className="text-left p-2.5 rounded-md border border-border hover:bg-muted/60 transition-colors"
                >
                  <p className="text-xs font-semibold">{ROLE_LABELS[acc.role]}</p>
                  <p className="text-xs text-muted-foreground">{acc.username}</p>
                </button>
              ))}
            </div>
          </div>

          <p className="text-center text-xs text-muted-foreground mt-10">
            MedStream HMS · FHIR HL7 Compliant · v2.0
          </p>
        </div>
      </div>
    </div>
  );
}
