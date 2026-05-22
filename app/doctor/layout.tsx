'use client';
import { RoleSidebar, NavItem } from '@/components/role-sidebar';
import { LayoutDashboard, Users, FileText, Pill, CheckCircle } from 'lucide-react';

const nav: NavItem[] = [
  { href: '/doctor/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/doctor/patients', label: 'Patient List', icon: Users },
  { href: '/doctor/ehr', label: 'EHR / Records', icon: FileText },
  { href: '/doctor/prescriptions', label: 'Prescriptions', icon: Pill },
  { href: '/doctor/approvals', label: 'Nurse Approvals', icon: CheckCircle },
];

export default function DoctorLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <RoleSidebar navItems={nav} roleLabel="Doctor" />
      <main className="flex-1 overflow-y-auto bg-muted/20">{children}</main>
    </div>
  );
}
