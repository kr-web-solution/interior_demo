'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, ArrowUpRight, Shield, UserCheck, LayoutDashboard } from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';
import { TenantSwitcher } from '@/components/common/TenantSwitcher';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/services', label: 'Services' },
  { href: '/products', label: 'Products' },
  { href: '/projects', label: 'Projects' },
  { href: '/design-process', label: 'Process' },
  { href: '/blog', label: 'Journal' },
  { href: '/contact', label: 'Contact' },
];

export function PublicHeader() {
  const pathname = usePathname();
  const { activeTenant } = useAppStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--brand-border)] bg-[var(--brand-bg)]/95 backdrop-blur-sm">
      {/* Subtle Demo Platform Switcher Bar */}
      <div className="border-b border-[var(--brand-border)] bg-[var(--brand-surface)]/45 px-4 py-1.5 text-xs">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[var(--brand-text)]">
            <span className="font-medium">Demo Workspace:</span>
            <TenantSwitcher compact />
          </div>
          <nav aria-label="Platform Portals" className="flex flex-wrap items-center gap-3 text-[11px] font-medium">
            <Link href="/admin/dashboard" className="inline-flex items-center gap-1 text-[var(--brand-primary)] hover:underline">
              <LayoutDashboard className="h-3 w-3" aria-hidden="true" />
              Admin Studio
            </Link>
            <Link href="/customer/dashboard" className="inline-flex items-center gap-1 text-[var(--brand-primary)] hover:underline">
              <UserCheck className="h-3 w-3" aria-hidden="true" />
              Client Portal
            </Link>
            <Link href="/super-admin" className="inline-flex items-center gap-1 text-[var(--brand-muted)] hover:text-[var(--brand-text)]">
              <Shield className="h-3 w-3" aria-hidden="true" />
              KR Super Admin
            </Link>
            <Link href="/login" className="rounded border border-[var(--brand-border)] bg-white px-2 py-0.5 text-[var(--brand-text)] hover:bg-[#F5F6F3]">
              Demo Login
            </Link>
          </nav>
        </div>
      </div>

      {/* Main Brand Header */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <Link href="/" className="flex items-center gap-3">
          <span
            className="flex h-10 w-10 items-center justify-center rounded-md text-sm font-semibold tracking-wider text-white"
            style={{ backgroundColor: activeTenant.branding.primaryColor }}
          >
            {activeTenant.branding.initials}
          </span>
          <div>
            <span className="font-editorial block text-lg font-semibold leading-none tracking-tight text-[var(--brand-text)]">
              {activeTenant.branding.companyName}
            </span>
            <span className="mt-0.5 block text-[11px] tracking-wide text-[var(--brand-muted)]">
              {activeTenant.branding.location}
            </span>
          </div>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((item) => {
            const active = item.href === '/' ? pathname === '/' : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'rounded-md px-3 py-2 text-sm transition-colors',
                  active
                    ? 'font-medium text-[var(--brand-primary)] underline decoration-[var(--brand-accent)] decoration-2 underline-offset-8'
                    : 'text-[var(--brand-muted)] hover:text-[var(--brand-text)]'
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href="/book-consultation"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-md px-4 py-2.5 text-xs font-medium uppercase tracking-wider text-white transition-opacity hover:opacity-90"
            style={{ backgroundColor: activeTenant.branding.primaryColor }}
          >
            Book Consultation
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-controls="public-mobile-nav"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[var(--brand-border)] bg-white text-[var(--brand-text)] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Panel */}
      {mobileOpen ? (
        <nav
          id="public-mobile-nav"
          aria-label="Mobile Primary"
          className="border-t border-[var(--brand-border)] bg-white px-4 py-4 lg:hidden"
        >
          <ul className="space-y-1">
            {NAV_LINKS.map((item) => {
              const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'block rounded-md px-3 py-2.5 text-sm',
                      active ? 'bg-[var(--brand-bg)] font-semibold text-[var(--brand-primary)]' : 'text-[var(--brand-text)]'
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
            <li className="pt-2">
              <Link
                href="/book-consultation"
                onClick={() => setMobileOpen(false)}
                className="block rounded-md px-4 py-2.5 text-center text-sm font-medium text-white"
                style={{ backgroundColor: activeTenant.branding.primaryColor }}
              >
                Book Free Consultation
              </Link>
            </li>
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
