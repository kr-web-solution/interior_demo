'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  UserCheck,
  CalendarClock,
  Palette,
  Ruler,
  CheckSquare,
  Package,
  Layers,
  Calculator,
  FileText,
  Briefcase,
  ClipboardList,
  FileSpreadsheet,
  Truck,
  ShoppingCart,
  Boxes,
  Receipt,
  CreditCard,
  Wallet,
  UserCog,
  Clock,
  BarChart3,
  PieChart,
  Globe,
  Settings,
  Bell,
  Search,
  Plus,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  LogOut,
  ExternalLink,
  ShieldAlert,
} from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';
import { canAccessRoute, DEMO_ACCOUNTS, ROLE_LABELS } from '@/lib/permissions';
import { TenantSwitcher } from '@/components/common/TenantSwitcher';
import { ConfirmDialog, ModalDialog } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/common/ToastProvider';
import { cn } from '@/lib/utils';

interface NavGroup {
  label: string;
  items: { href: string; label: string; icon: React.ComponentType<{ className?: string }>; feature?: 'crm' | 'inventory' | 'websiteCms' | 'advancedAnalytics' }[];
}

const ADMIN_NAV_GROUPS: NavGroup[] = [
  {
    label: 'Overview',
    items: [
      { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { href: '/admin/analytics', label: 'Analytics', icon: PieChart, feature: 'advancedAnalytics' },
      { href: '/admin/reports', label: 'Reports', icon: BarChart3 },
    ],
  },
  {
    label: 'Sales & CRM',
    items: [
      { href: '/admin/leads', label: 'Leads & Pipeline', icon: Users, feature: 'crm' },
      { href: '/admin/customers', label: 'Customers', icon: UserCheck, feature: 'crm' },
      { href: '/admin/site-visits', label: 'Site Visits', icon: CalendarClock },
    ],
  },
  {
    label: 'Design & Commercial',
    items: [
      { href: '/admin/design-briefs', label: 'Design Briefs', icon: Palette },
      { href: '/admin/measurements', label: 'Measurements', icon: Ruler },
      { href: '/admin/design-approvals', label: 'Design Approvals', icon: CheckSquare },
      { href: '/admin/boq', label: 'BOQ Builder', icon: Calculator },
      { href: '/admin/quotations', label: 'Quotations', icon: FileText },
    ],
  },
  {
    label: 'Execution',
    items: [
      { href: '/admin/projects', label: 'Projects', icon: Briefcase },
      { href: '/admin/tasks', label: 'Tasks', icon: ClipboardList },
      { href: '/admin/site-reports', label: 'Daily Site Reports', icon: FileSpreadsheet },
    ],
  },
  {
    label: 'Catalog & Supply',
    items: [
      { href: '/admin/products', label: 'Products', icon: Package },
      { href: '/admin/materials', label: 'Materials', icon: Layers },
      { href: '/admin/suppliers', label: 'Suppliers', icon: Truck, feature: 'inventory' },
      { href: '/admin/purchase-orders', label: 'Purchase Orders', icon: ShoppingCart, feature: 'inventory' },
      { href: '/admin/inventory', label: 'Inventory', icon: Boxes, feature: 'inventory' },
    ],
  },
  {
    label: 'Finance & Team',
    items: [
      { href: '/admin/invoices', label: 'Invoices', icon: Receipt },
      { href: '/admin/payments', label: 'Payments', icon: CreditCard },
      { href: '/admin/expenses', label: 'Expenses', icon: Wallet },
      { href: '/admin/employees', label: 'Employees', icon: UserCog },
      { href: '/admin/attendance', label: 'Attendance', icon: Clock },
    ],
  },
  {
    label: 'Website & Settings',
    items: [
      { href: '/admin/website', label: 'Website CMS', icon: Globe, feature: 'websiteCms' },
      { href: '/admin/settings', label: 'Studio Settings', icon: Settings },
    ],
  },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { toast } = useToast();
  const {
    store,
    activeTenant,
    tenantLeads,
    tenantCustomers,
    tenantProjects,
    tenantQuotations,
    tenantInvoices,
    tenantEmployees,
    tenantNotifications,
    markNotificationRead,
    markAllNotificationsRead,
    loginAsRole,
    logout,
    resetDemoData,
  } = useAppStore();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const session = store.session;
  const activeRole = session?.role ?? 'owner';
  const unreadCount = tenantNotifications.filter((n) => !n.read).length;

  const isAuthorized = !session || canAccessRoute(session.role, pathname);

  const visibleGroups = useMemo(() => {
    return ADMIN_NAV_GROUPS.map((group) => ({
      ...group,
      items: group.items.filter((item) => {
        if (item.feature && !activeTenant.features[item.feature]) return false;
        return canAccessRoute(activeRole, item.href);
      }),
    })).filter((g) => g.items.length > 0);
  }, [activeRole, activeTenant.features]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results: { type: string; title: string; subtitle: string; href: string }[] = [];
    for (const c of tenantCustomers) {
      if (c.name.toLowerCase().includes(q) || c.phone.includes(q) || c.city.toLowerCase().includes(q)) {
        results.push({ type: 'Customer', title: c.name, subtitle: `${c.customerCode} · ${c.city}`, href: `/admin/customers/${c.id}` });
      }
    }
    for (const l of tenantLeads) {
      if (l.customerName.toLowerCase().includes(q) || l.location.toLowerCase().includes(q)) {
        results.push({ type: 'Lead', title: l.customerName, subtitle: `${l.leadCode} · ${l.serviceRequirement}`, href: `/admin/leads/${l.id}` });
      }
    }
    for (const p of tenantProjects) {
      if (p.name.toLowerCase().includes(q) || p.projectCode.toLowerCase().includes(q)) {
        results.push({ type: 'Project', title: p.name, subtitle: `${p.projectCode} · ${p.stage}`, href: `/admin/projects/${p.id}` });
      }
    }
    for (const qt of tenantQuotations) {
      if (qt.quotationNumber.toLowerCase().includes(q) || qt.customerName.toLowerCase().includes(q)) {
        results.push({ type: 'Quotation', title: qt.quotationNumber, subtitle: qt.customerName, href: `/admin/quotations/${qt.id}` });
      }
    }
    for (const inv of tenantInvoices) {
      if (inv.invoiceNumber.toLowerCase().includes(q) || inv.customerName.toLowerCase().includes(q)) {
        results.push({ type: 'Invoice', title: inv.invoiceNumber, subtitle: `${inv.customerName} · ${inv.status}`, href: `/admin/invoices` });
      }
    }
    for (const emp of tenantEmployees) {
      if (emp.name.toLowerCase().includes(q) || emp.department.toLowerCase().includes(q)) {
        results.push({ type: 'Employee', title: emp.name, subtitle: `${ROLE_LABELS[emp.role]} · ${emp.department}`, href: `/admin/employees` });
      }
    }
    return results.slice(0, 14);
  }, [searchQuery, tenantCustomers, tenantEmployees, tenantInvoices, tenantLeads, tenantProjects, tenantQuotations]);

  const breadcrumb = pathname
    .replace(/^\/admin\/?/, '')
    .split('/')
    .filter(Boolean)
    .map((seg) => seg.replace(/-/g, ' '))
    .join(' / ') || 'dashboard';

  const renderNavLinks = (onNavigate?: () => void) => (
    <div className="space-y-5 px-3 py-4">
      {visibleGroups.map((group) => (
        <div key={group.label}>
          {!collapsed ? (
            <p className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-widest text-[#777D75]">
              {group.label}
            </p>
          ) : null}
          <ul className="space-y-0.5">
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href || (item.href !== '/admin/dashboard' && pathname.startsWith(`${item.href}/`));
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    title={collapsed ? item.label : undefined}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex items-center rounded-md py-2 text-xs font-medium transition-colors',
                      collapsed ? 'justify-center px-0' : 'gap-2.5 px-2.5',
                      active
                        ? 'bg-[#E9EEE7] text-[#303831]'
                        : 'text-[#555B54] hover:bg-[#F5F6F3] hover:text-[#252923]'
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {!collapsed ? <span className="truncate">{item.label}</span> : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );

  return (
    <div className="font-admin flex min-h-screen bg-[#F5F6F3] text-[#252923]">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'no-print sticky top-0 z-40 hidden h-dvh shrink-0 flex-col border-r border-[#E5E8E2] bg-white transition-all duration-200 lg:flex',
          collapsed ? 'w-[72px]' : 'w-64'
        )}
      >
        <button
          type="button"
          onClick={() => setCollapsed((v) => !v)}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="absolute -right-3 top-4 z-50 flex h-6 w-6 items-center justify-center rounded-full border border-[#E5E8E2] bg-white text-[#555B54] shadow-xs transition-colors hover:bg-[#F5F6F3] hover:text-[#252923]"
        >
          {collapsed ? <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" /> : <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />}
        </button>

        <div
          className={cn(
            'flex h-14 shrink-0 items-center border-b border-[#E5E8E2]',
            collapsed ? 'justify-center px-2' : 'px-4'
          )}
        >
          <Link
            href="/admin/dashboard"
            className={cn('flex items-center overflow-hidden', collapsed ? 'justify-center' : 'gap-2.5')}
          >
            <span
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-xs font-semibold text-white"
              style={{ backgroundColor: activeTenant.branding.primaryColor }}
            >
              {activeTenant.branding.initials}
            </span>
            {!collapsed ? (
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#252923]">{activeTenant.branding.companyName}</p>
                <p className="truncate text-[10px] text-[#777D75]">KR Interior360</p>
              </div>
            ) : null}
          </Link>
        </div>

        <nav aria-label="Admin Sidebar" className="flex-1 overflow-y-auto overscroll-contain">
          {renderNavLinks()}
        </nav>

        <div className="shrink-0 border-t border-[#E5E8E2] p-3">
          <Link
            href="/"
            title={collapsed ? 'View Public Website' : undefined}
            className={cn(
              'flex items-center justify-center rounded-md border border-[#E5E8E2] py-2 text-xs font-medium text-[#252923] hover:bg-[#F5F6F3]',
              collapsed ? 'px-0' : 'gap-2 px-2.5'
            )}
          >
            <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {!collapsed ? <span>View Public Website</span> : null}
          </Link>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 flex w-72 flex-col bg-white shadow-xl">
            <div className="flex h-14 items-center justify-between border-b border-[#E5E8E2] px-4">
              <span className="text-sm font-semibold">{activeTenant.branding.companyName}</span>
              <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close navigation menu" className="p-1.5">
                <X className="h-4 w-4" />
              </button>
            </div>
            <nav aria-label="Mobile Admin Sidebar" className="flex-1 overflow-y-auto">
              {renderNavLinks(() => setMobileOpen(false))}
            </nav>
          </aside>
        </div>
      ) : null}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-[#E5E8E2] bg-white px-4 sm:px-6 lg:pl-7">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-md border border-[#E5E8E2] p-1.5 text-[#252923] lg:hidden"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>
            <div className="hidden sm:block">
              <p className="text-xs capitalize text-[#777D75]">
                Studio / <span className="font-medium text-[#252923]">{breadcrumb}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex h-8 items-center gap-2 rounded-md border border-[#E5E8E2] bg-[#F5F6F3] px-2.5 text-xs text-[#777D75] hover:border-[#cfd4cc] hover:text-[#252923]"
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden md:inline">Global search...</span>
            </button>

            <div className="hidden md:block">
              <TenantSwitcher />
            </div>

            <Link
              href="/admin/boq"
              className="hidden sm:inline-flex h-8 items-center gap-1 rounded-md bg-[#465747] px-2.5 text-xs font-medium text-white hover:bg-[#384739]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>New BOQ</span>
            </Link>

            <button
              type="button"
              onClick={() => setNotifOpen(true)}
              aria-label="Open notifications"
              className="relative flex h-8 w-8 items-center justify-center rounded-md border border-[#E5E8E2] bg-white text-[#252923] hover:bg-[#F5F6F3]"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
              {unreadCount > 0 ? (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#B18C62] px-1 text-[10px] font-semibold text-white">
                  {unreadCount}
                </span>
              ) : null}
            </button>

            <button
              type="button"
              onClick={() => setResetOpen(true)}
              title="Reset Demo Data"
              aria-label="Reset Demo Data"
              className="hidden sm:flex h-8 w-8 items-center justify-center rounded-md border border-[#E5E8E2] bg-white text-[#777D75] hover:bg-[#F5F6F3] hover:text-[#252923]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <div className="flex items-center gap-1.5 border-l border-[#E5E8E2] pl-2">
              <label htmlFor="admin-role-switch" className="sr-only">
                Switch active demo role
              </label>
              <select
                id="admin-role-switch"
                value={activeRole}
                onChange={(e) => {
                  const nextRole = e.target.value as typeof activeRole;
                  if (nextRole === 'customer') {
                    loginAsRole('customer');
                    router.push('/customer/dashboard');
                  } else if (nextRole === 'super_admin') {
                    loginAsRole('super_admin');
                    router.push('/super-admin');
                  } else {
                    loginAsRole(nextRole);
                    toast({ title: `Role switched to ${ROLE_LABELS[nextRole]}`, variant: 'info' });
                  }
                }}
                className="h-8 rounded-md border border-[#E5E8E2] bg-white px-2 text-xs font-medium text-[#252923]"
              >
                {DEMO_ACCOUNTS.map((acc) => (
                  <option key={acc.id} value={acc.role}>
                    {ROLE_LABELS[acc.role]}
                  </option>
                ))}
              </select>
              {session ? (
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    router.push('/login');
                  }}
                  title="Log out"
                  aria-label="Log out"
                  className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E5E8E2] text-[#777D75] hover:bg-[#F5F6F3]"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ) : null}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">
          {!isAuthorized ? (
            <div className="mx-auto max-w-lg rounded-lg border border-[#E5E8E2] bg-white p-8 text-center">
              <ShieldAlert className="mx-auto mb-3 h-8 w-8 text-amber-600" aria-hidden="true" />
              <h1 className="text-lg font-semibold text-[#252923]">Restricted in {ROLE_LABELS[activeRole]} View</h1>
              <p className="mt-1 text-sm text-[#777D75]">
                This demonstration route is outside the {ROLE_LABELS[activeRole]} permissions profile. Switch roles in the header or return to an allowed module.
              </p>
              <div className="mt-5 flex justify-center gap-2">
                <Button onClick={() => loginAsRole('owner')}>Switch to Owner</Button>
                <Button variant="outline" onClick={() => router.push('/admin/dashboard')}>
                  Go to Dashboard
                </Button>
              </div>
            </div>
          ) : (
            children
          )}
        </main>
      </div>

      {/* Global Search Modal */}
      <ModalDialog
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        title="Global Studio Search"
        description={`Search customers, leads, projects, quotations, invoices & team in ${activeTenant.branding.companyName}`}
      >
        <div className="space-y-4">
          <input
            type="search"
            autoFocus
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Type customer name, quotation #, project code..."
            className="h-10 w-full rounded-md border border-[#D4D8D0] px-3 text-sm focus:border-[#465747] focus:outline-none"
          />
          {searchQuery.trim() === '' ? (
            <p className="text-xs text-[#777D75]">Try searching &ldquo;Lakshmi&rdquo;, &ldquo;Arun&rdquo;, &ldquo;QT-HI&rdquo;, or &ldquo;PRJ&rdquo;.</p>
          ) : searchResults.length === 0 ? (
            <p className="text-sm text-[#777D75]">No matching records found in this tenant.</p>
          ) : (
            <ul className="divide-y divide-[#E5E8E2] rounded-md border border-[#E5E8E2]">
              {searchResults.map((res, idx) => (
                <li key={`${res.href}-${idx}`}>
                  <Link
                    href={res.href}
                    onClick={() => setSearchOpen(false)}
                    className="flex items-center justify-between px-3.5 py-2.5 hover:bg-[#F5F6F3]"
                  >
                    <div>
                      <p className="text-sm font-medium text-[#252923]">{res.title}</p>
                      <p className="text-xs text-[#777D75]">{res.subtitle}</p>
                    </div>
                    <Badge tone="grey">{res.type}</Badge>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </ModalDialog>

      {/* Notification Centre Modal */}
      <ModalDialog
        open={notifOpen}
        onClose={() => setNotifOpen(false)}
        title="Notification Centre"
        description="Enquiries, site visits, design approvals, stock alerts & payments"
      >
        <div className="space-y-3">
          <div className="flex justify-end">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                markAllNotificationsRead();
                toast({ title: 'All notifications marked as read' });
              }}
            >
              Mark all as read
            </Button>
          </div>
          {tenantNotifications.length === 0 ? (
            <p className="py-6 text-center text-sm text-[#777D75]">You are all caught up.</p>
          ) : (
            <ul className="space-y-2">
              {tenantNotifications.map((n) => (
                <li
                  key={n.id}
                  className={cn(
                    'rounded-lg border p-3 transition-colors',
                    n.read ? 'border-[#E5E8E2] bg-white' : 'border-[#c7d3c2] bg-[#E9EEE7]/45'
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={n.href}
                      onClick={() => {
                        markNotificationRead(n.id);
                        setNotifOpen(false);
                      }}
                      className="flex-1"
                    >
                      <p className="text-sm font-medium text-[#252923]">{n.title}</p>
                      <p className="mt-0.5 text-xs text-[#777D75]">{n.message}</p>
                      <p className="mt-1 text-[11px] text-[#777D75]">{n.createdAt}</p>
                    </Link>
                    {!n.read ? (
                      <button
                        type="button"
                        onClick={() => markNotificationRead(n.id)}
                        className="text-[11px] font-medium text-[#465747] hover:underline"
                      >
                        Mark read
                      </button>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </ModalDialog>

      {/* Reset Demo Data Confirmation */}
      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={() => {
          resetDemoData();
          toast({ title: 'Demo data restored', description: 'All tenants and records reset to clean seed state.' });
        }}
        title="Reset Demo Data?"
        description="This clears all edits, enquiries, BOQs, and payments stored in your browser and restores the original seeded demonstration dataset."
        confirmLabel="Reset Demo Data"
      />
    </div>
  );
}
