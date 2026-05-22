'use client';
import { RoleSidebar, NavItem } from '@/components/role-sidebar';
import { LayoutDashboard, Users, BarChart3 } from 'lucide-react';

const nav: NavItem[] = [
  { href: '/manager/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/manager/staff', label: 'Staff Directory', icon: Users },
  { href: '/manager/reports', label: 'Reports', icon: BarChart3 },
];

export default function ManagerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <RoleSidebar navItems={nav} roleLabel="Manager" />
      <main className="flex-1 overflow-y-auto bg-muted/20">{children}</main>
    </div>
  );
}
