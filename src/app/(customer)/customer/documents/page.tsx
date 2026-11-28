'use client';

import React from 'react';
import { FileText } from 'lucide-react';
import { useActiveCustomer } from '@/features/customer-portal/useActiveCustomer';
import { formatDate } from '@/lib/formatters';

export default function CustomerDocumentsPage() {
  const { projects } = useActiveCustomer();
  const docs = projects.flatMap((p) => p.documents.map((d) => ({ ...d, projectName: p.name })));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-editorial text-3xl font-semibold text-[#252923]">Project Documents</h1>
        <p className="text-sm text-[#777D75]">Approved BOQs, electrical layouts, handover certificates & warranties.</p>
      </div>

      {docs.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#E7E5DF] bg-white p-10 text-center text-sm text-[#777D75]">
          No project documents uploaded yet.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {docs.map((doc) => (
            <div key={doc.id} className="flex items-center justify-between rounded-xl border border-[#E7E5DF] bg-white p-4">
              <div className="flex items-center gap-3">
                <FileText className="h-5 w-5 text-[#B18C62]" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold">{doc.name}</p>
                  <p className="text-xs text-[#777D75]">{doc.projectName} · {doc.type} · {doc.size}</p>
                </div>
              </div>
              <span className="text-xs text-[#777D75]">{formatDate(doc.uploadedAt)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
