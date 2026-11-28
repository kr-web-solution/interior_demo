import React, { Suspense } from 'react';
import { AdminShell } from '@/components/layout/AdminShell';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F5F6F3]" />}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
