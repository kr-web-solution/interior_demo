'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Building2, Users, CreditCard, Activity, Plus, ExternalLink } from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';
import { formatDate, formatINR } from '@/lib/formatters';
import { ROLE_LABELS } from '@/lib/permissions';
import type { Tenant, TenantFeatureFlags, TenantId } from '@/types';
import { Button } from '@/components/ui/button';
import { Input, Label, Select } from '@/components/ui/input';
import { ModalDialog } from '@/components/ui/dialog';
import { useToast } from '@/components/common/ToastProvider';

export function SuperAdminOverview() {
  const { store, switchTenant } = useAppStore();
  const router = useRouter();
  const activeTenants = store.tenants.filter((t) => t.status === 'active').length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-white">KR Interior360 Platform Overview</h1>
        <p className="text-xs text-stone-400">Multi-tenant SaaS demonstration control plane by KR Web Solution</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-stone-800 bg-[#181A1F] p-5">
          <Building2 className="mb-2 h-5 w-5 text-[#FFD21F]" aria-hidden="true" />
          <p className="text-2xl font-semibold text-white">{store.tenants.length}</p>
          <p className="text-xs text-stone-400">Total Demo Tenants ({activeTenants} Active)</p>
        </div>
        <div className="rounded-lg border border-stone-800 bg-[#181A1F] p-5">
          <Users className="mb-2 h-5 w-5 text-[#E50914]" aria-hidden="true" />
          <p className="text-2xl font-semibold text-white">{store.users.length}</p>
          <p className="text-xs text-stone-400">Seeded Platform Accounts</p>
        </div>
        <div className="rounded-lg border border-stone-800 bg-[#181A1F] p-5">
          <CreditCard className="mb-2 h-5 w-5 text-[#FFD21F]" aria-hidden="true" />
          <p className="text-2xl font-semibold text-white">{store.tenants.filter((t) => t.subscriptionStatus === 'active').length}</p>
          <p className="text-xs text-stone-400">Active Demo Subscriptions</p>
        </div>
        <div className="rounded-lg border border-stone-800 bg-[#181A1F] p-5">
          <Activity className="mb-2 h-5 w-5 text-emerald-400" aria-hidden="true" />
          <p className="text-2xl font-semibold text-white">{store.leads.length + store.projects.length}</p>
          <p className="text-xs text-stone-400">Total Leads & Projects Across Tenants</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-lg border border-stone-800 bg-[#181A1F] p-5 lg:col-span-7">
          <h2 className="mb-4 text-sm font-semibold text-white">Tenant Companies</h2>
          <div className="space-y-3">
            {store.tenants.map((t) => (
              <div key={t.id} className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-stone-800 bg-[#121417] p-4">
                <div className="flex items-center gap-3">
                  <span
                    className="flex h-10 w-10 items-center justify-center rounded-md text-xs font-bold text-white"
                    style={{ backgroundColor: t.branding.primaryColor }}
                  >
                    {t.branding.initials}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-white">{t.branding.companyName}</p>
                    <p className="text-xs text-stone-400">{t.branding.category} · {t.branding.location}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded bg-stone-800 px-2 py-0.5 text-[11px] uppercase text-[#FFD21F]">{t.planId}</span>
                  <button
                    type="button"
                    onClick={() => {
                      switchTenant(t.id);
                      router.push('/admin/dashboard');
                    }}
                    className="inline-flex items-center gap-1 rounded bg-[#E50914] px-2.5 py-1 text-xs font-medium text-white hover:opacity-90"
                  >
                    Open Studio <ExternalLink className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-stone-800 bg-[#181A1F] p-5 lg:col-span-5">
          <h2 className="mb-4 text-sm font-semibold text-white">Recent Platform Activity</h2>
          <ul className="space-y-3 text-xs">
            {store.superAdminLogs.slice(0, 6).map((log) => (
              <li key={log.id} className="border-b border-stone-800 pb-2.5 last:border-0">
                <p className="font-medium text-stone-100">{log.event}</p>
                <p className="mt-0.5 text-stone-400">{log.tenantName} · {log.actor} · {log.timestamp}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export function SuperAdminTenantsView() {
  const { store, switchTenant, updateTenantStatus, createDemoTenant } = useAppStore();
  const { toast } = useToast();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    companyName: '',
    category: 'Residential & Modular Interiors',
    location: 'Chennai, Tamil Nadu',
    themeLabel: 'Modern Organic Luxury',
    primaryColor: '#303831',
    accentColor: '#B18C62',
    planId: 'growth' as Tenant['planId'],
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-white">Tenant Management</h1>
          <p className="text-xs text-stone-400">Provision, activate/deactivate, and inspect tenant interior companies.</p>
        </div>
        <Button onClick={() => setOpen(true)} className="bg-[#E50914] hover:bg-[#c50812] text-white">
          <Plus className="h-4 w-4" /> Provision Demo Tenant
        </Button>
      </div>

      <div className="overflow-x-auto rounded-lg border border-stone-800 bg-[#181A1F]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-stone-800 text-xs uppercase text-stone-400">
            <tr>
              <th className="px-4 py-3">Company</th>
              <th className="px-4 py-3">Location</th>
              <th className="px-4 py-3">Plan</th>
              <th className="px-4 py-3">Users</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-800 text-stone-200">
            {store.tenants.map((t) => (
              <tr key={t.id}>
                <td className="px-4 py-3">
                  <p className="font-semibold text-white">{t.branding.companyName}</p>
                  <p className="text-xs text-stone-400">{t.branding.category}</p>
                </td>
                <td className="px-4 py-3 text-xs">{t.branding.location}</td>
                <td className="px-4 py-3 text-xs uppercase text-[#FFD21F]">{t.planId}</td>
                <td className="px-4 py-3 text-xs">{t.stats.activeUsers}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2 py-0.5 text-xs ${t.status === 'active' ? 'bg-emerald-950 text-emerald-300' : 'bg-stone-800 text-stone-400'}`}>
                    {t.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button
                    type="button"
                    onClick={() => {
                      const next = t.status === 'active' ? 'inactive' : 'active';
                      updateTenantStatus(t.id, next);
                      toast({ title: `${t.branding.companyName} set to ${next}` });
                    }}
                    className="rounded border border-stone-700 px-2.5 py-1 text-xs hover:bg-stone-800"
                  >
                    {t.status === 'active' ? 'Deactivate' : 'Activate'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      switchTenant(t.id);
                      router.push('/admin/dashboard');
                    }}
                    className="rounded bg-[#E50914] px-2.5 py-1 text-xs text-white"
                  >
                    Switch & Inspect
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ModalDialog open={open} onClose={() => setOpen(false)} title="Provision New Demo Tenant">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createDemoTenant(form);
            setOpen(false);
            toast({ title: `Tenant ${form.companyName} provisioned!` });
          }}
          className="space-y-4 text-[#252923]"
        >
          <div>
            <Label htmlFor="tn-name">Company Name *</Label>
            <Input id="tn-name" required value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} placeholder="e.g. Atelier South Interiors" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="tn-cat">Category</Label>
              <Input id="tn-cat" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="tn-loc">Location</Label>
              <Input id="tn-loc" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <Label htmlFor="tn-plan">Plan</Label>
              <Select id="tn-plan" value={form.planId} onChange={(e) => setForm({ ...form, planId: e.target.value as Tenant['planId'] })}>
                <option value="starter">Starter</option>
                <option value="growth">Growth</option>
                <option value="enterprise">Enterprise</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="tn-prim">Primary Color</Label>
              <Input id="tn-prim" type="color" value={form.primaryColor} onChange={(e) => setForm({ ...form, primaryColor: e.target.value })} className="h-10 p-1" />
            </div>
            <div>
              <Label htmlFor="tn-acc">Accent Color</Label>
              <Input id="tn-acc" type="color" value={form.accentColor} onChange={(e) => setForm({ ...form, accentColor: e.target.value })} className="h-10 p-1" />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Create Tenant</Button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}

export function SuperAdminFeaturesView() {
  const { store, toggleTenantFeature } = useAppStore();
  const { toast } = useToast();

  const featureKeys: { key: keyof TenantFeatureFlags; label: string }[] = [
    { key: 'crm', label: 'CRM & Leads' },
    { key: 'inventory', label: 'Inventory & POs' },
    { key: 'customerPortal', label: 'Customer Portal' },
    { key: 'advancedAnalytics', label: 'Advanced Analytics' },
    { key: 'websiteCms', label: 'Website CMS' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-white">Tenant Feature Controls</h1>
        <p className="text-xs text-stone-400">
          Enable or disable modules per company—changes immediately update the Admin navigation for that tenant.
        </p>
      </div>

      <div className="space-y-4">
        {store.tenants.map((t) => (
          <div key={t.id} className="rounded-lg border border-stone-800 bg-[#181A1F] p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-white">{t.branding.companyName}</h2>
                <p className="text-xs text-stone-400">{t.branding.location} · {t.planId.toUpperCase()} Plan</p>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {featureKeys.map((fk) => {
                const enabled = t.features[fk.key];
                return (
                  <button
                    key={fk.key}
                    type="button"
                    onClick={() => {
                      toggleTenantFeature(t.id as TenantId, fk.key);
                      toast({ title: `${fk.label} ${enabled ? 'disabled' : 'enabled'} for ${t.branding.companyName}` });
                    }}
                    className={`flex items-center justify-between rounded-md border px-3 py-2.5 text-xs font-medium transition-colors ${
                      enabled
                        ? 'border-emerald-700/60 bg-emerald-950/40 text-emerald-300'
                        : 'border-stone-700 bg-[#121417] text-stone-400'
                    }`}
                  >
                    <span>{fk.label}</span>
                    <span>{enabled ? 'ON' : 'OFF'}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SuperAdminUsersView() {
  const { store } = useAppStore();
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-white">Platform Users Directory</h1>
      <div className="overflow-x-auto rounded-lg border border-stone-800 bg-[#181A1F]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-stone-800 text-xs uppercase text-stone-400">
            <tr>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Tenant</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-800 text-stone-200">
            {store.users.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3 font-medium text-white">{u.name}</td>
                <td className="px-4 py-3 text-xs text-stone-400">{u.email}</td>
                <td className="px-4 py-3 text-xs">{ROLE_LABELS[u.role]}</td>
                <td className="px-4 py-3 text-xs">{u.tenantId}</td>
                <td className="px-4 py-3 text-xs text-emerald-400">{u.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function SuperAdminSubscriptionsView() {
  const { store } = useAppStore();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-white">Demo Subscriptions</h1>
        <p className="text-xs text-stone-400">Frontend subscription placeholders—no live billing gateway connected.</p>
      </div>
      <div className="overflow-x-auto rounded-lg border border-stone-800 bg-[#181A1F]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-stone-800 text-xs uppercase text-stone-400">
            <tr>
              <th className="px-4 py-3">Tenant</th>
              <th className="px-4 py-3">Plan</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Expiry Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-800 text-stone-200">
            {store.tenants.map((t) => (
              <tr key={t.id}>
                <td className="px-4 py-3 font-medium text-white">{t.branding.companyName}</td>
                <td className="px-4 py-3 text-xs uppercase text-[#FFD21F]">{t.planId}</td>
                <td className="px-4 py-3 text-xs">{t.subscriptionStatus}</td>
                <td className="px-4 py-3 text-xs text-stone-400">{formatDate(t.expiryDate)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function SuperAdminPlansView() {
  const { store } = useAppStore();
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-white">SaaS Subscription Plans (Demo Placeholders)</h1>
      <div className="grid gap-5 md:grid-cols-3">
        {store.plans.map((p) => (
          <div key={p.id} className="rounded-lg border border-stone-800 bg-[#181A1F] p-6 space-y-4">
            <h2 className="text-base font-semibold text-white">{p.name}</h2>
            <p className="text-2xl font-bold text-[#FFD21F]">{formatINR(p.monthlyPriceInr)} <span className="text-xs font-normal text-stone-400">/ month</span></p>
            <p className="text-xs text-stone-400">Up to {p.maxUsers} users · {p.storageLimitGb} GB storage</p>
            <ul className="space-y-1.5 text-xs text-stone-300">
              {p.highlights.map((h) => <li key={h}>• {h}</li>)}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SuperAdminUsageView() {
  const { store } = useAppStore();
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-white">Tenant Usage & Telemetry</h1>
      <div className="grid gap-4 md:grid-cols-3">
        {store.tenants.map((t) => (
          <div key={t.id} className="rounded-lg border border-stone-800 bg-[#181A1F] p-5 space-y-2">
            <p className="text-sm font-semibold text-white">{t.branding.companyName}</p>
            <p className="text-xs text-stone-400">Active Users: <strong className="text-white">{t.stats.activeUsers}</strong></p>
            <p className="text-xs text-stone-400">Storage Used: <strong className="text-white">{t.stats.storageUsedMb} MB</strong></p>
            <p className="text-xs text-stone-400">Monthly Enquiries: <strong className="text-[#FFD21F]">{t.stats.monthlyLeads}</strong></p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SuperAdminActivityLogsView() {
  const { store } = useAppStore();
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-white">Platform Activity Logs</h1>
      <div className="rounded-lg border border-stone-800 bg-[#181A1F] divide-y divide-stone-800">
        {store.superAdminLogs.map((log) => (
          <div key={log.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 text-xs">
            <div>
              <p className="font-medium text-white">{log.event}</p>
              <p className="text-stone-400">{log.tenantName} · Actor: {log.actor}</p>
            </div>
            <span className="text-stone-500">{log.timestamp}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
