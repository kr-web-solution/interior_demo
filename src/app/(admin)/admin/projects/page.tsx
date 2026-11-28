'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Kanban, LayoutGrid, List } from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';
import { formatDate, formatINR } from '@/lib/formatters';
import type { ProjectStage } from '@/types';
import { PageHeader } from '@/components/common/PageHeader';
import { Badge } from '@/components/ui/badge';
import { Select } from '@/components/ui/input';
import { useToast } from '@/components/common/ToastProvider';

const STAGES: ProjectStage[] = [
  'Project Confirmation',
  'Site Measurement',
  'Design Planning',
  'Design Approval',
  'Material Procurement',
  'Manufacturing',
  'Installation',
  'Quality Inspection',
  'Project Handover',
];

export default function AdminProjectsPage() {
  const { tenantProjects, tenantEmployees, updateProject } = useAppStore();
  const { toast } = useToast();
  const [view, setView] = useState<'cards' | 'list' | 'kanban'>('cards');

  return (
    <div className="space-y-6">
      <PageHeader
        title="Projects"
        description="Track interior execution from confirmation and procurement to final handover."
        actions={
          <div className="flex rounded-md border border-[#E5E8E2] bg-white p-0.5">
            <button
              type="button"
              onClick={() => setView('cards')}
              className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs font-medium ${view === 'cards' ? 'bg-[#E9EEE7] text-[#303831]' : 'text-[#777D75]'}`}
            >
              <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" /> Cards
            </button>
            <button
              type="button"
              onClick={() => setView('list')}
              className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs font-medium ${view === 'list' ? 'bg-[#E9EEE7] text-[#303831]' : 'text-[#777D75]'}`}
            >
              <List className="h-3.5 w-3.5" aria-hidden="true" /> List
            </button>
            <button
              type="button"
              onClick={() => setView('kanban')}
              className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs font-medium ${view === 'kanban' ? 'bg-[#E9EEE7] text-[#303831]' : 'text-[#777D75]'}`}
            >
              <Kanban className="h-3.5 w-3.5" aria-hidden="true" /> Kanban
            </button>
          </div>
        }
      />

      {view === 'cards' ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {tenantProjects.map((p) => {
            const pm = tenantEmployees.find((e) => e.id === p.projectManagerId);
            return (
              <Link
                key={p.id}
                href={`/admin/projects/${p.id}`}
                className="flex flex-col justify-between rounded-lg border border-[#E5E8E2] bg-white p-5 transition-colors hover:border-[#465747]"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-medium text-[#777D75]">{p.projectCode}</span>
                    <Badge>{p.status}</Badge>
                  </div>
                  <h2 className="mt-1.5 text-base font-semibold text-[#252923]">{p.name}</h2>
                  <p className="text-xs text-[#777D75]">{p.customerName} · {p.location}</p>
                  <div className="mt-4 space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-[#303831]">{p.stage}</span>
                      <span className="font-semibold">{p.progressPercentage}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#E5E8E2]">
                      <div className="h-full bg-[#465747] transition-all" style={{ width: `${p.progressPercentage}%` }} />
                    </div>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-[#E5E8E2] pt-3 text-xs text-[#777D75]">
                  <span>PM: {pm?.name ?? 'Assigned'}</span>
                  <span className="font-semibold text-[#252923]">{formatINR(p.contractValue)}</span>
                </div>
              </Link>
            );
          })}
        </div>
      ) : null}

      {view === 'list' ? (
        <div className="table-wrapper rounded-lg border border-[#E5E8E2] bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F8F9F6] text-xs uppercase text-[#777D75]">
              <tr>
                <th className="border-b border-[#E5E8E2] px-4 py-3">Project</th>
                <th className="border-b border-[#E5E8E2] px-4 py-3">Customer</th>
                <th className="border-b border-[#E5E8E2] px-4 py-3">Stage</th>
                <th className="border-b border-[#E5E8E2] px-4 py-3">Value</th>
                <th className="border-b border-[#E5E8E2] px-4 py-3">Due</th>
                <th className="border-b border-[#E5E8E2] px-4 py-3">Progress</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E8E2]">
              {tenantProjects.map((p) => (
                <tr key={p.id} className="hover:bg-[#F5F6F3]">
                  <td className="px-4 py-3">
                    <Link href={`/admin/projects/${p.id}`} className="font-semibold hover:underline">{p.name}</Link>
                    <p className="text-xs text-[#777D75]">{p.projectCode}</p>
                  </td>
                  <td className="px-4 py-3 text-xs">{p.customerName}</td>
                  <td className="px-4 py-3"><Badge>{p.stage}</Badge></td>
                  <td className="px-4 py-3 font-medium">{formatINR(p.contractValue)}</td>
                  <td className="px-4 py-3 text-xs text-[#777D75]">{formatDate(p.expectedCompletion)}</td>
                  <td className="px-4 py-3 font-semibold">{p.progressPercentage}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {view === 'kanban' ? (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {STAGES.map((stage) => {
            const list = tenantProjects.filter((p) => p.stage === stage);
            return (
              <div key={stage} className="w-72 shrink-0 rounded-lg border border-[#E5E8E2] bg-[#FAFBF9] p-3">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-semibold">{stage}</span>
                  <Badge tone="grey">{list.length}</Badge>
                </div>
                <div className="space-y-2.5">
                  {list.map((p) => (
                    <div key={p.id} className="rounded-md border border-[#E5E8E2] bg-white p-3 space-y-2">
                      <Link href={`/admin/projects/${p.id}`} className="text-sm font-semibold hover:underline">{p.name}</Link>
                      <p className="text-xs text-[#777D75]">{p.customerName} · {formatINR(p.contractValue)}</p>
                      <Select
                        aria-label={`Move ${p.name}`}
                        value={p.stage}
                        onChange={(e) => {
                          const nextStage = e.target.value as ProjectStage;
                          updateProject(p.id, {
                            stage: nextStage,
                            status: nextStage === 'Project Handover' ? 'Completed' : 'Active',
                          });
                          toast({ title: `${p.name} moved to ${nextStage}` });
                        }}
                        className="h-7 text-[11px]"
                      >
                        {STAGES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </Select>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
