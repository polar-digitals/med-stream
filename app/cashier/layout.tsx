'use client';
import { RoleSidebar, NavItem } from '@/components/role-sidebar';
import { LayoutDashboard, ReceiptText } from 'lucide-react';

const nav: NavItem[] = [
  { href: '/cashier/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/cashier/invoices', label: 'Invoices & Billing', icon: ReceiptText },
];

export default function CashierLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <RoleSidebar navItems={nav} roleLabel="Cashier" />
      <main className="flex-1 overflow-y-auto bg-muted/20">{children}</main>
    </div>
  );
}
