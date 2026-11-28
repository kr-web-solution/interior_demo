'use client';

import React from 'react';
import Link from 'next/link';
import { useActiveCustomer } from '@/features/customer-portal/useActiveCustomer';
import { formatDate, formatINR } from '@/lib/formatters';
import { Badge } from '@/components/ui/badge';

export default function CustomerProjectsPage() {
  const { projects } = useActiveCustomer();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-editorial text-3xl font-semibold text-[#252923]">My Projects</h1>
        <p className="text-sm text-[#777D75]">Track live progress, milestones, and site photographs.</p>
      </div>

      {projects.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#E7E5DF] bg-white p-10 text-center text-sm text-[#777D75]">
          No active projects yet. Once you accept a quotation, your project workspace will appear here.
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {projects.map((p) => (
            <Link
              key={p.id}
              href={`/customer/projects/${p.id}`}
              className="rounded-xl border border-[#E7E5DF] bg-white p-6 transition-colors hover:border-[#B18C62]"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#777D75]">{p.projectCode}</span>
                <Badge>{p.status}</Badge>
              </div>
              <h2 className="font-editorial mt-2 text-xl font-semibold">{p.name}</h2>
              <p className="text-xs text-[#777D75]">{p.location} · Handover target {formatDate(p.expectedCompletion)}</p>
              <div className="mt-4 space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span>{p.stage}</span>
                  <span className="font-semibold">{p.progressPercentage}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#E6DED1]">
                  <div className="h-full bg-[#303831]" style={{ width: `${p.progressPercentage}%` }} />
                </div>
              </div>
              <p className="mt-4 text-xs font-semibold text-[#303831]">Contract Value: {formatINR(p.contractValue)}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
