'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Building2,
  Users,
  CreditCard,
  Layers,
  ToggleRight,
  Activity,
  LifeBuoy,
  ScrollText,
  Settings,
  ExternalLink,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const SUPER_NAV = [
  { href: '/super-admin', label: 'Platform Overview', icon: LayoutDashboard },
  { href: '/super-admin/tenants', label: 'Tenants', icon: Building2 },
  { href: '/super-admin/users', label: 'Platform Users', icon: Users },
  { href: '/super-admin/subscriptions', label: 'Subscriptions', icon: CreditCard },
  { href: '/super-admin/plans', label: 'SaaS Plans', icon: Layers },
  { href: '/super-admin/features', label: 'Feature Controls', icon: ToggleRight },
  { href: '/super-admin/usage', label: 'Tenant Usage', icon: Activity },
  { href: '/super-admin/support', label: 'Support Desk', icon: LifeBuoy },
  { href: '/super-admin/activity-logs', label: 'Activity Logs', icon: ScrollText },
  { href: '/super-admin/settings', label: 'Platform Settings', icon: Settings },
];

export function SuperAdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="font-admin flex min-h-screen bg-[#121417] text-stone-100">
      <aside className="sticky top-0 z-40 hidden h-dvh w-64 shrink-0 flex-col border-r border-stone-800 bg-[#181A1F] lg:flex">
        <div className="flex h-16 shrink-0 items-center gap-3 border-b border-stone-800 px-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-[#E50914] text-sm font-bold text-white">
            KR
          </div>
          <div>
            <p className="text-sm font-semibold text-white">KR Web Solution</p>
            <p className="text-[11px] font-medium text-[#FFD21F]">Interior360 Super Admin</p>
          </div>
        </div>

        <nav aria-label="Super Admin Navigation" className="flex-1 space-y-1 overflow-y-auto overscroll-contain px-3 py-4">
          {SUPER_NAV.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex items-center gap-2.5 rounded-md px-3 py-2 text-xs font-medium transition-colors',
                  active
                    ? 'border-l-2 border-[#E50914] bg-stone-800/90 text-white'
                    : 'text-stone-400 hover:bg-stone-800/50 hover:text-stone-100'
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-stone-800 p-4 space-y-2">
          <Link
            href="/admin/dashboard"
            className="flex items-center justify-center gap-1.5 rounded-md bg-stone-800 px-3 py-2 text-xs font-medium text-stone-200 hover:bg-stone-700"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            Switch to Tenant Admin
          </Link>
          <Link
            href="/"
            className="block text-center text-xs text-stone-400 hover:text-[#FFD21F]"
          >
            View Public Website →
          </Link>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-stone-800 bg-[#181A1F] px-4 sm:px-6">
          <div>
            <p className="text-sm font-semibold text-white">KR Interior360 · Multi-Tenant Control Plane</p>
            <p className="text-xs text-stone-400">Frontend SaaS Demonstration Console</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-full border border-[#FFD21F]/40 bg-[#FFD21F]/10 px-2.5 py-1 text-[11px] font-medium text-[#FFD21F]">
              KR Web Solution
            </span>
          </div>
        </header>

        <div className="flex gap-2 overflow-x-auto border-b border-stone-800 bg-[#181A1F] px-4 py-2 lg:hidden">
          {SUPER_NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'shrink-0 rounded px-2.5 py-1 text-xs',
                pathname === item.href ? 'bg-[#E50914] text-white' : 'bg-stone-800 text-stone-300'
              )}
            >
              {item.label}
            </Link>
          ))}
        </div>

        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
