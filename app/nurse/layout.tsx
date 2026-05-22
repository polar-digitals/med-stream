'use client';
import { RoleSidebar, NavItem } from '@/components/role-sidebar';
import { LayoutDashboard, Users, ClipboardCheck } from 'lucide-react';

const nav: NavItem[] = [
  { href: '/nurse/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/nurse/patients', label: 'Patient List', icon: Users },
  { href: '/nurse/assessments', label: 'Nurse Assessments', icon: ClipboardCheck },
];

export default function NurseLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <RoleSidebar navItems={nav} roleLabel="Nurse" />
      <main className="flex-1 overflow-y-auto bg-muted/20">{children}</main>
    </div>
  );
}
