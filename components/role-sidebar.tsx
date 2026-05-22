'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { cn } from '@/lib/utils';
import { HeartPulse, LogOut, LucideIcon } from 'lucide-react';

export type NavItem = { href: string; label: string; icon: LucideIcon };

interface RoleSidebarProps {
  navItems: NavItem[];
  roleLabel: string;
}

function NavLink({ href, label, icon: Icon }: NavItem) {
  const pathname = usePathname();
  const isActive = pathname === href || pathname.startsWith(href + '/');
  return (
    <Link
      href={href}
      className={cn(
        'flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all duration-150',
        isActive
          ? 'bg-foreground text-background'
          : 'text-muted-foreground hover:bg-muted hover:text-foreground'
      )}
    >
      <Icon className="h-4 w-4 flex-shrink-0" />
      <span>{label}</span>
    </Link>
  );
}

export function RoleSidebar({ navItems, roleLabel }: RoleSidebarProps) {
  const { user, logout } = useAuth();

  return (
    <aside className="w-64 min-h-screen border-r bg-card flex flex-col sticky top-0 h-screen overflow-hidden">
      {/* Logo */}
      <div className="px-6 py-5 border-b flex items-center gap-3">
        <div className="p-1.5 rounded-md bg-foreground">
          <HeartPulse className="h-4 w-4 text-background" />
        </div>
        <span className="font-bold tracking-tight">MedStream HMS</span>
      </div>

      {/* Role badge */}
      <div className="px-4 py-3 border-b">
        <span className="inline-block px-2.5 py-0.5 text-xs font-semibold rounded-full border border-border bg-muted text-muted-foreground uppercase tracking-wider">
          {roleLabel}
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map(item => (
          <NavLink key={item.href} {...item} />
        ))}
      </nav>

      {/* User footer */}
      <div className="px-4 py-4 border-t space-y-3">
        <div className="flex items-center gap-3 px-2">
          <div className="h-8 w-8 rounded-full bg-foreground text-background flex items-center justify-center text-xs font-bold flex-shrink-0">
            {user?.full_name?.split(' ').map(n => n[0]).slice(0, 2).join('')}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium truncate">{user?.full_name}</p>
            <p className="text-xs text-muted-foreground truncate">{user?.department || user?.specialization}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-2 w-full px-3 py-2 rounded-md text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </div>
    </aside>
  );
}
