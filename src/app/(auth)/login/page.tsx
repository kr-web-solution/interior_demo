'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShieldAlert, ArrowRight, UserCheck } from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';
import { DEMO_ACCOUNTS, ROLE_LABELS } from '@/lib/permissions';
import { TenantSwitcher } from '@/components/common/TenantSwitcher';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';
import { useToast } from '@/components/common/ToastProvider';

export default function LoginPage() {
  const router = useRouter();
  const { activeTenant, loginAsRole } = useAppStore();
  const { toast } = useToast();

  const [email, setEmail] = useState('owner@heaveninteriors.demo');
  const [password, setPassword] = useState('demo1234');

  const handleManualLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const matched = DEMO_ACCOUNTS.find((a) => a.email.toLowerCase() === email.trim().toLowerCase()) ?? DEMO_ACCOUNTS[0];
    loginAsRole(matched.role, matched.email, matched.name);
    toast({ title: `Signed in as ${matched.name}`, description: ROLE_LABELS[matched.role] });
    router.push(matched.defaultRedirect);
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col justify-center px-4 py-12 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link href="/" className="text-sm font-medium text-[#303831] hover:underline">
          ← Back to {activeTenant.branding.companyName} Website
        </Link>
        <TenantSwitcher />
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="rounded-xl border border-[#E7E5DF] bg-white p-6 sm:p-8 lg:col-span-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B18C62]">KR Interior360</p>
          <h1 className="font-editorial mt-2 text-3xl font-semibold text-[#252923]">Demo Workspace Login</h1>
          <p className="mt-2 text-xs leading-relaxed text-[#777D75]">
            Sign in using any demo credential below or click a role card on the right for instant role switching.
          </p>

          <form onSubmit={handleManualLogin} className="mt-6 space-y-4">
            <div>
              <Label htmlFor="login-email">Email</Label>
              <Input id="login-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div>
              <Label htmlFor="login-pass">Password (Demo)</Label>
              <Input id="login-pass" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            <Button type="submit" variant="brand" className="w-full">
              Sign In to Demo Workspace
            </Button>
          </form>

          <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-950">
            <p className="flex items-center gap-1.5 font-semibold">
              <ShieldAlert className="h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
              Frontend Demo Notice
            </p>
            <p className="mt-1 text-amber-900/90">
              This uses simulated browser sessions (`localStorage`). Server-validated JWT/OAuth authentication via FastAPI must be wired before production deployment.
            </p>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#252923]">Quick Select Demo Account (8 Roles)</h2>
            <Link href="/customer-login" className="text-xs font-medium text-[#465747] hover:underline">
              Customer Portal Login →
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.id}
                type="button"
                onClick={() => {
                  loginAsRole(acc.role, acc.email, acc.name);
                  toast({ title: `Logged in as ${acc.name}`, description: ROLE_LABELS[acc.role] });
                  router.push(acc.defaultRedirect);
                }}
                className="flex flex-col justify-between rounded-lg border border-[#E7E5DF] bg-white p-4 text-left transition-colors hover:border-[#B18C62] hover:bg-[#FAF9F6]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#303831]">
                      <UserCheck className="h-3.5 w-3.5 text-[#B18C62]" aria-hidden="true" />
                      {ROLE_LABELS[acc.role]}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#777D75]" aria-hidden="true" />
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-[#252923]">{acc.name}</p>
                  <p className="mt-0.5 text-xs text-[#777D75]">{acc.description}</p>
                </div>
                <p className="mt-3 border-t border-[#E7E5DF] pt-2 font-mono text-[11px] text-[#777D75]">
                  {acc.email} · pass: {acc.passwordHint}
                </p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
