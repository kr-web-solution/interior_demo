'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Briefcase,
  CheckSquare,
  FileText,
  Receipt,
  CreditCard,
  FolderOpen,
  LifeBuoy,
  User,
  ExternalLink,
  RotateCcw,
} from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';
import { TenantSwitcher } from '@/components/common/TenantSwitcher';
import { cn } from '@/lib/utils';

const CUSTOMER_NAV = [
  { href: '/customer/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/customer/projects', label: 'My Projects', icon: Briefcase },
  { href: '/customer/design-approvals', label: 'Design Approvals', icon: CheckSquare },
  { href: '/customer/quotations', label: 'Quotations', icon: FileText },
  { href: '/customer/invoices', label: 'Invoices', icon: Receipt },
  { href: '/customer/payments', label: 'Payments', icon: CreditCard },
  { href: '/customer/documents', label: 'Documents', icon: FolderOpen },
  { href: '/customer/support', label: 'Support', icon: LifeBuoy },
  { href: '/customer/profile', label: 'Profile', icon: User },
];

export function CustomerShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { activeTenant, tenantCustomers, store, loginAsCustomer } = useAppStore();

  const activeCustomer =
    tenantCustomers.find((c) => c.id === store.session?.customerId) ??
    tenantCustomers.find((c) => c.name.toLowerCase().includes('arun')) ??
    tenantCustomers[0];

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#252923]">
      <header className="no-print sticky top-0 z-30 border-b border-[var(--brand-border)] bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <span
              className="flex h-9 w-9 items-center justify-center rounded-md text-xs font-semibold text-white"
              style={{ backgroundColor: activeTenant.branding.primaryColor }}
            >
              {activeTenant.branding.initials}
            </span>
            <div>
              <p className="text-sm font-semibold">{activeTenant.branding.companyName} · Client Portal</p>
              <p className="text-[11px] text-[#777D75]">
                Viewing as: <span className="font-medium text-[#252923]">{activeCustomer?.name ?? 'Guest Customer'}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {tenantCustomers.length > 0 ? (
              <select
                aria-label="Switch demo customer"
                value={activeCustomer?.id ?? ''}
                onChange={(e) => loginAsCustomer(e.target.value)}
                className="h-8 rounded-md border border-[#E5E8E2] bg-white px-2 text-xs font-medium text-[#252923]"
              >
                {tenantCustomers.map((c) => (
                  <option key={c.id} value={c.id}>
                    Customer: {c.name} ({c.city})
                  </option>
                ))}
              </select>
            ) : null}
            <TenantSwitcher compact />
            <Link
              href="/admin/dashboard"
              className="inline-flex h-8 items-center gap-1 rounded-md border border-[#E5E8E2] px-2.5 text-xs font-medium hover:bg-[#F5F6F3]"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              Admin View
            </Link>
            <Link
              href="/"
              className="inline-flex h-8 items-center gap-1 rounded-md border border-[#E5E8E2] px-2.5 text-xs font-medium hover:bg-[#F5F6F3]"
            >
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
              Website
            </Link>
          </div>
        </div>

        <nav aria-label="Customer Portal Navigation" className="border-t border-[#E5E8E2] bg-[#FAF9F6]">
          <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 py-2 sm:px-6">
            {CUSTOMER_NAV.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'inline-flex shrink-0 items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
                    active
                      ? 'bg-[#303831] text-white'
                      : 'text-[#555B54] hover:bg-[#E6DED1]/50 hover:text-[#252923]'
                  )}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">{children}</main>
    </div>
  );
}
