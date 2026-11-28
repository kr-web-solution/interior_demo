import React, { Suspense } from 'react';
import { BOQBuilder } from '@/features/boq/BOQBuilder';

export default function AdminBOQPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-[#777D75]">Loading BOQ Builder...</div>}>
      <BOQBuilder />
    </Suspense>
  );
}
