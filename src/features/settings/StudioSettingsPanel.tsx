'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAppStore } from '@/hooks/useAppStore';
import { DEMO_ACCOUNTS, ROLE_LABELS } from '@/lib/permissions';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label, Select } from '@/components/ui/input';
import { useToast } from '@/components/common/ToastProvider';

export type SettingsTab = 'general' | 'branding' | 'users' | 'roles';

export function StudioSettingsPanel({ initialTab = 'general' }: { initialTab?: SettingsTab }) {
  const { activeTenant, tenantEmployees, updateTenantBranding } = useAppStore();
  return (
    <StudioSettingsInner
      key={activeTenant.id}
      initialTab={initialTab}
      activeTenant={activeTenant}
      tenantEmployees={tenantEmployees}
      updateTenantBranding={updateTenantBranding}
    />
  );
}

function StudioSettingsInner({
  initialTab,
  activeTenant,
  tenantEmployees,
  updateTenantBranding,
}: {
  initialTab: SettingsTab;
  activeTenant: ReturnType<typeof useAppStore>['activeTenant'];
  tenantEmployees: ReturnType<typeof useAppStore>['tenantEmployees'];
  updateTenantBranding: ReturnType<typeof useAppStore>['updateTenantBranding'];
}) {
  const { toast } = useToast();
  const b = activeTenant.branding;

  const [tab, setTab] = useState<SettingsTab>(initialTab);
  const [form, setForm] = useState(b);

  const handleSaveBranding = (e: React.FormEvent) => {
    e.preventDefault();
    updateTenantBranding(form);
    toast({
      title: 'Tenant branding updated!',
      description: 'Public website, customer portal, and studio headers now reflect your changes.',
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Studio Settings & Tenant Branding"
        description={`Configure ${b.companyName} identity, theme tokens, users & role permissions.`}
      />

      <div className="flex flex-wrap gap-1 border-b border-[#E5E8E2]">
        {[
          { id: 'general' as const, label: 'General Info' },
          { id: 'branding' as const, label: 'Branding & Theme' },
          { id: 'users' as const, label: 'Users' },
          { id: 'roles' as const, label: 'Roles & Permissions' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`border-b-2 px-3.5 py-2.5 text-xs font-medium ${
              tab === t.id ? 'border-[#465747] text-[#303831]' : 'border-transparent text-[#777D75]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'general' ? (
        <Card>
          <CardHeader><CardTitle>Company Profile & Contact Details</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handleSaveBranding} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="st-cname">Company Name</Label>
                  <Input id="st-cname" value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} />
                </div>
                <div>
                  <Label htmlFor="st-init">Logo Initials</Label>
                  <Input id="st-init" maxLength={3} value={form.initials} onChange={(e) => setForm({ ...form, initials: e.target.value.toUpperCase() })} />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="st-phone">Phone</Label>
                  <Input id="st-phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                </div>
                <div>
                  <Label htmlFor="st-email">Email</Label>
                  <Input id="st-email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </div>
              </div>
              <div>
                <Label htmlFor="st-addr">Studio Address</Label>
                <Input id="st-addr" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="st-gst">GST Number (Demo)</Label>
                  <Input id="st-gst" value={form.gstNumber} onChange={(e) => setForm({ ...form, gstNumber: e.target.value })} />
                </div>
                <div>
                  <Label htmlFor="st-hours">Business Hours</Label>
                  <Input id="st-hours" value={form.businessHours} onChange={(e) => setForm({ ...form, businessHours: e.target.value })} />
                </div>
              </div>
              <Button type="submit">Save Company Details</Button>
            </form>
          </CardContent>
        </Card>
      ) : null}

      {tab === 'branding' ? (
        <Card>
          <CardHeader><CardTitle>Live Theme Tokens & Typography</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handleSaveBranding} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-4">
                <div>
                  <Label htmlFor="br-prim">Primary Color</Label>
                  <Input id="br-prim" type="color" value={form.primaryColor} onChange={(e) => setForm({ ...form, primaryColor: e.target.value })} className="h-10 p-1" />
                </div>
                <div>
                  <Label htmlFor="br-sec">Secondary Sage</Label>
                  <Input id="br-sec" type="color" value={form.secondaryColor} onChange={(e) => setForm({ ...form, secondaryColor: e.target.value })} className="h-10 p-1" />
                </div>
                <div>
                  <Label htmlFor="br-acc">Accent Bronze</Label>
                  <Input id="br-acc" type="color" value={form.accentColor} onChange={(e) => setForm({ ...form, accentColor: e.target.value })} className="h-10 p-1" />
                </div>
                <div>
                  <Label htmlFor="br-bg">Website Background</Label>
                  <Input id="br-bg" type="color" value={form.backgroundColor} onChange={(e) => setForm({ ...form, backgroundColor: e.target.value })} className="h-10 p-1" />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="br-hfont">Heading Font</Label>
                  <Select
                    id="br-hfont"
                    value={form.headingFont}
                    onChange={(e) => setForm({ ...form, headingFont: e.target.value as typeof form.headingFont })}
                  >
                    <option value="Playfair Display">Playfair Display (Editorial)</option>
                    <option value="Cormorant Garamond">Cormorant Garamond (Architectural)</option>
                    <option value="Plus Jakarta Sans">Plus Jakarta Sans (Minimalist)</option>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="br-bfont">Body Font</Label>
                  <Select
                    id="br-bfont"
                    value={form.bodyFont}
                    onChange={(e) => setForm({ ...form, bodyFont: e.target.value as typeof form.bodyFont })}
                  >
                    <option value="DM Sans">DM Sans</option>
                    <option value="Inter">Inter</option>
                  </Select>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Button type="submit">Apply Branding Live</Button>
                <Link href="/" className="text-xs font-medium text-[#465747] hover:underline">
                  Verify on Public Website →
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      ) : null}

      {tab === 'users' ? (
        <div className="table-wrapper rounded-lg border border-[#E5E8E2] bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F8F9F6] text-xs uppercase text-[#777D75]">
              <tr>
                <th className="border-b border-[#E5E8E2] px-4 py-3">Name</th>
                <th className="border-b border-[#E5E8E2] px-4 py-3">Email</th>
                <th className="border-b border-[#E5E8E2] px-4 py-3">Role</th>
                <th className="border-b border-[#E5E8E2] px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E8E2]">
              {tenantEmployees.map((emp) => (
                <tr key={emp.id}>
                  <td className="px-4 py-3 font-medium">{emp.name}</td>
                  <td className="px-4 py-3 text-xs text-[#777D75]">{emp.email}</td>
                  <td className="px-4 py-3 text-xs">{ROLE_LABELS[emp.role]}</td>
                  <td className="px-4 py-3"><Badge>{emp.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {tab === 'roles' ? (
        <div className="grid gap-4 md:grid-cols-2">
          {DEMO_ACCOUNTS.map((acc) => (
            <div key={acc.id} className="rounded-lg border border-[#E5E8E2] bg-white p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold">{ROLE_LABELS[acc.role]}</p>
                <Badge tone="grey">{acc.role}</Badge>
              </div>
              <p className="mt-1 text-xs text-[#777D75]">{acc.description}</p>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
