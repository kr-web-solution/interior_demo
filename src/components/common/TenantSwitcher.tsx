'use client';

import React from 'react';
import { Building2 } from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';
import type { TenantId } from '@/types';
import { useToast } from './ToastProvider';

export function TenantSwitcher({ compact = false }: { compact?: boolean }) {
  const { store, activeTenant, switchTenant } = useAppStore();
  const { toast } = useToast();

  return (
    <div className="flex items-center gap-2">
      {!compact ? (
        <Building2 className="h-4 w-4 shrink-0 text-[#777D75]" aria-hidden="true" />
      ) : null}
      <label htmlFor="tenant-switcher-select" className="sr-only">
        Switch Demo Tenant Company
      </label>
      <select
        id="tenant-switcher-select"
        value={activeTenant.id}
        onChange={(e) => {
          const nextId = e.target.value as TenantId;
          const next = store.tenants.find((t) => t.id === nextId);
          switchTenant(nextId);
          if (next) {
            toast({
              title: `Switched to ${next.branding.companyName}`,
              description: `${next.branding.themeLabel} · ${next.branding.location}`,
              variant: 'info',
            });
          }
        }}
        className="h-8 rounded-md border border-[#E5E8E2] bg-white px-2.5 text-xs font-medium text-[#252923] focus:border-[#465747] focus:outline-none"
      >
        {store.tenants.map((t) => (
          <option key={t.id} value={t.id}>
            {t.branding.companyName} ({t.branding.location.split(',')[0]})
          </option>
        ))}
      </select>
    </div>
  );
}
