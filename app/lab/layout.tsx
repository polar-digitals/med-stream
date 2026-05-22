'use client';
import { RoleSidebar, NavItem } from '@/components/role-sidebar';
import { LayoutDashboard, FlaskConical } from 'lucide-react';

const nav: NavItem[] = [
  { href: '/lab/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/lab/reports', label: 'Lab Reports', icon: FlaskConical },
];

export default function LabLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <RoleSidebar navItems={nav} roleLabel="Lab Reporter" />
      <main className="flex-1 overflow-y-auto bg-muted/20">{children}</main>
    </div>
  );
}
