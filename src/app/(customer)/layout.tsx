import React, { Suspense } from 'react';
import { CustomerShell } from '@/components/layout/CustomerShell';

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F7F5F0]" />}>
      <CustomerShell>{children}</CustomerShell>
    </Suspense>
  );
}
