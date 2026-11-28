import React, { Suspense } from 'react';
import { SuperAdminShell } from '@/components/layout/SuperAdminShell';

export default function SuperAdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#121417]" />}>
      <SuperAdminShell>{children}</SuperAdminShell>
    </Suspense>
  );
}
