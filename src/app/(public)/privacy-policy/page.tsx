'use client';

import React from 'react';
import { useAppStore } from '@/hooks/useAppStore';

export default function PrivacyPolicyPage() {
  const { activeTenant } = useAppStore();

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 space-y-6">
      <h1 className="font-editorial text-4xl font-semibold text-[var(--brand-text)]">Privacy Policy</h1>
      <p className="text-sm text-[var(--brand-muted)]">
        Last updated: November 2026 · {activeTenant.branding.companyName} (KR Interior360 Frontend Demonstration)
      </p>
      <div className="space-y-4 rounded-xl border border-[var(--brand-border)] bg-white p-6 text-sm leading-relaxed text-[var(--brand-text)]">
        <p>
          This application is a frontend-only commercial demonstration of the KR Interior360 SaaS platform created by KR Web Solution.
        </p>
        <p>
          Consultation enquiries, customer profiles, BOQ estimates, and simulated payment receipts entered during testing are stored strictly inside your browser&apos;s <code>localStorage</code> and are never transmitted to an external server or third-party API.
        </p>
        <p>
          You can clear all demonstration entries at any time using the <strong>Reset Demo Data</strong> action inside the Admin header.
        </p>
      </div>
    </div>
  );
}
