'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, User } from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';
import { TenantSwitcher } from '@/components/common/TenantSwitcher';
import { useToast } from '@/components/common/ToastProvider';

export default function CustomerLoginPage() {
  const router = useRouter();
  const { activeTenant, tenantCustomers, loginAsCustomer } = useAppStore();
  const { toast } = useToast();

  return (
    <div className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center px-4 py-12 sm:px-6">
      <div className="mb-6 flex items-center justify-between">
        <Link href="/" className="text-sm font-medium text-[#303831] hover:underline">
          ← Back to {activeTenant.branding.companyName}
        </Link>
        <TenantSwitcher />
      </div>

      <div className="rounded-xl border border-[#E7E5DF] bg-white p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B18C62]">Client Project Portal</p>
        <h1 className="font-editorial mt-2 text-3xl font-semibold text-[#252923]">
          Sign In as a {activeTenant.branding.companyName} Client
        </h1>
        <p className="mt-2 text-sm text-[#777D75]">
          Select any customer profile below to review live milestones, approve 3D designs, accept quotations, and check payment receipts.
        </p>

        <div className="mt-6 space-y-3">
          {tenantCustomers.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                loginAsCustomer(c.id);
                toast({ title: `Signed in as ${c.name}`, description: `${c.projectRequirements}` });
                router.push('/customer/dashboard');
              }}
              className="flex w-full items-center justify-between rounded-lg border border-[#E7E5DF] p-4 text-left transition-colors hover:border-[#B18C62] hover:bg-[#FAF9F6]"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#303831] text-white">
                  <User className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#252923]">{c.name}</p>
                  <p className="text-xs text-[#777D75]">
                    {c.customerCode} · {c.city} · {c.projectRequirements}
                  </p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-[#777D75]" aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
