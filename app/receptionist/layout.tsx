'use client';
import { RoleSidebar, NavItem } from '@/components/role-sidebar';
import { LayoutDashboard, Calendar, Users, Stethoscope } from 'lucide-react';

const nav: NavItem[] = [
  { href: '/receptionist/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/receptionist/appointments', label: 'Appointments', icon: Calendar },
  { href: '/receptionist/patients', label: 'Patient List', icon: Users },
  { href: '/receptionist/doctors', label: 'Doctor List', icon: Stethoscope },
];

export default function ReceptionistLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <RoleSidebar navItems={nav} roleLabel="Receptionist" />
      <main className="flex-1 overflow-y-auto bg-muted/20">{children}</main>
    </div>
  );
}
