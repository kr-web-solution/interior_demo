'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, CheckCircle2, Clock } from 'lucide-react';
import { useActiveCustomer } from '@/features/customer-portal/useActiveCustomer';
import { formatDate } from '@/lib/formatters';
import { Badge } from '@/components/ui/badge';
import { SmartImage } from '@/components/common/SmartImage';

export default function CustomerProjectDetailPage() {
  const params = useParams<{ id: string }>();
  const { projects, tenantEmployees, designs } = useActiveCustomer();
  const project = projects.find((p) => p.id === params.id) ?? projects[0];

  if (!project) {
    return (
      <div className="rounded-xl border border-[#E7E5DF] bg-white p-8 text-center text-sm text-[#777D75]">
        Project not found. <Link href="/customer/projects" className="underline">Back to Projects</Link>
      </div>
    );
  }

  const pm = tenantEmployees.find((e) => e.id === project.projectManagerId);

  return (
    <div className="space-y-6">
      <Link href="/customer/projects" className="inline-flex items-center gap-1.5 text-xs font-medium text-[#777D75] hover:text-[#252923]">
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Back to My Projects
      </Link>

      <div className="rounded-xl border border-[#E7E5DF] bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs text-[#777D75]">{project.projectCode} · Project Manager: {pm?.name ?? 'Studio PM'}</p>
            <h1 className="font-editorial mt-1 text-3xl font-semibold text-[#252923]">{project.name}</h1>
          </div>
          <Badge>{project.stage}</Badge>
        </div>
        <div className="mt-5 space-y-2">
          <div className="flex justify-between text-xs font-medium">
            <span>Overall Progress</span>
            <span>{project.progressPercentage}%</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#E6DED1]">
            <div className="h-full bg-[#303831]" style={{ width: `${project.progressPercentage}%` }} />
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-[#E7E5DF] bg-white p-6 lg:col-span-6 space-y-3">
          <h2 className="text-sm font-semibold">Timeline & Stages</h2>
          {project.milestones.map((m) => (
            <div key={m.id} className="flex items-center justify-between rounded-md border border-[#E7E5DF] px-3.5 py-2.5 text-xs">
              <div className="flex items-center gap-2.5">
                {m.status === 'Completed' ? <CheckCircle2 className="h-4 w-4 text-emerald-700" /> : <Clock className="h-4 w-4 text-[#B18C62]" />}
                <div>
                  <p className="font-medium">{m.title}</p>
                  <p className="text-[#777D75]">Due {formatDate(m.dueDate)}</p>
                </div>
              </div>
              <Badge>{m.status}</Badge>
            </div>
          ))}
        </div>

        <div className="space-y-6 lg:col-span-6">
          <div className="rounded-xl border border-[#E7E5DF] bg-white p-6">
            <h2 className="mb-3 text-sm font-semibold">Site Progress Photographs</h2>
            {project.photos.length === 0 ? (
              <p className="text-xs text-[#777D75]">No site photos uploaded yet.</p>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {project.photos.map((ph) => (
                  <div key={ph.id} className="overflow-hidden rounded border border-[#E7E5DF]">
                    <SmartImage src={ph.url} alt={ph.caption} aspectClass="aspect-[4/3]" />
                    <p className="p-2 text-[11px] text-[#777D75]">{ph.caption}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-[#E7E5DF] bg-white p-6">
            <h2 className="mb-3 text-sm font-semibold">Design Files & Documents</h2>
            <ul className="space-y-2 text-xs">
              {designs.map((d) => (
                <li key={d.id} className="flex justify-between rounded border border-[#E7E5DF] px-3 py-2">
                  <span>{d.title} (v{d.versionNumber})</span>
                  <Badge>{d.status}</Badge>
                </li>
              ))}
              {project.documents.map((doc) => (
                <li key={doc.id} className="flex justify-between rounded border border-[#E7E5DF] px-3 py-2">
                  <span>{doc.name}</span>
                  <span className="text-[#777D75]">{doc.size}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
