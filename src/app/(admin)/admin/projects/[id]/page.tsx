'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, CheckCircle2, Plus } from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';
import { calculateProjectFinancials } from '@/lib/calculations/finance';
import { formatDate, formatINR } from '@/lib/formatters';
import type { ProjectStage } from '@/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Select } from '@/components/ui/input';
import { SmartImage } from '@/components/common/SmartImage';
import { useToast } from '@/components/common/ToastProvider';

const PROJECT_TABS = [
  'Overview',
  'Timeline',
  'Tasks',
  'Designs',
  'Materials',
  'Site Reports',
  'Expenses',
  'Payments',
  'Documents',
] as const;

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

export default function ProjectDetailPage() {
  const params = useParams<{ id: string }>();
  const {
    tenantProjects,
    tenantTasks,
    tenantDesignVersions,
    tenantPurchaseOrders,
    tenantSiteReports,
    tenantExpenses,
    tenantPayments,
    tenantInvoices,
    tenantEmployees,
    updateProject,
    updateMilestoneStatus,
    addProjectPhoto,
    createTask,
    updateTask,
  } = useAppStore();
  const { toast } = useToast();

  const project = tenantProjects.find((p) => p.id === params.id) ?? tenantProjects[0];
  const [tab, setTab] = useState<(typeof PROJECT_TABS)[number]>('Overview');
  const [photoUrl, setPhotoUrl] = useState('/images/kitchen-modular.jpg');
  const [photoCaption, setPhotoCaption] = useState('');
  const [newTaskTitle, setNewTaskTitle] = useState('');

  if (!project) {
    return (
      <div className="rounded-lg border border-[#E5E8E2] bg-white p-8 text-center text-sm text-[#777D75]">
        Project not found. <Link href="/admin/projects" className="text-[#465747] underline">Back to Projects</Link>
      </div>
    );
  }

  const tasks = tenantTasks.filter((t) => t.projectId === project.id);
  const designs = tenantDesignVersions.filter((d) => d.projectId === project.id || d.customerId === project.customerId);
  const pos = tenantPurchaseOrders.filter((po) => po.projectId === project.id);
  const reports = tenantSiteReports.filter((r) => r.projectId === project.id);
  const expenses = tenantExpenses.filter((e) => e.projectId === project.id);
  const payments = tenantPayments.filter((p) => p.projectId === project.id);
  const financials = calculateProjectFinancials({
    project,
    invoices: tenantInvoices,
    payments,
    expenses,
  });

  const handleHandover = () => {
    const completedMilestones = project.milestones.map((m) => ({
      ...m,
      status: 'Completed' as const,
      completedAt: m.completedAt || new Date().toISOString().slice(0, 10),
    }));
    updateProject(project.id, {
      stage: 'Project Handover',
      status: 'Completed',
      progressPercentage: 100,
      milestones: completedMilestones,
    });
    toast({ title: `${project.name} marked Handed Over (100%)` });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link href="/admin/projects" className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#777D75] hover:text-[#252923]">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Back to Projects
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-semibold text-[#252923]">{project.name}</h1>
            <Badge>{project.stage}</Badge>
            <Badge>{project.status}</Badge>
          </div>
          <p className="text-xs text-[#777D75]">
            {project.projectCode} · {project.customerName} · {project.location}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select
            aria-label="Project stage"
            value={project.stage}
            onChange={(e) => {
              const stage = e.target.value as ProjectStage;
              updateProject(project.id, {
                stage,
                status: stage === 'Project Handover' ? 'Completed' : 'Active',
              });
              toast({ title: `Stage updated to ${stage}` });
            }}
            className="h-9 w-48 text-xs"
          >
            {STAGES.map((s) => <option key={s} value={s}>{s}</option>)}
          </Select>
          {project.status !== 'Completed' ? (
            <Button size="sm" onClick={handleHandover}>
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Complete Handover
            </Button>
          ) : null}
        </div>
      </div>

      {/* 9-Tab Bar */}
      <div role="tablist" aria-label="Project workspace tabs" className="flex gap-1 overflow-x-auto border-b border-[#E5E8E2]">
        {PROJECT_TABS.map((t) => (
          <button
            key={t}
            role="tab"
            type="button"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`shrink-0 border-b-2 px-3.5 py-2.5 text-xs font-medium ${
              tab === t ? 'border-[#465747] text-[#303831]' : 'border-transparent text-[#777D75] hover:text-[#252923]'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'Overview' ? (
        <div className="grid gap-5 lg:grid-cols-12">
          <Card className="lg:col-span-7">
            <CardHeader><CardTitle>Execution Summary & Progress ({project.progressPercentage}%)</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#E5E8E2]">
                <div className="h-full bg-[#465747] transition-all" style={{ width: `${project.progressPercentage}%` }} />
              </div>
              <dl className="grid grid-cols-2 gap-4 text-xs sm:grid-cols-3">
                <div><dt className="text-[#777D75]">Start Date</dt><dd className="font-semibold">{formatDate(project.startDate)}</dd></div>
                <div><dt className="text-[#777D75]">Target Handover</dt><dd className="font-semibold">{formatDate(project.expectedCompletion)}</dd></div>
                <div><dt className="text-[#777D75]">Project Type</dt><dd className="font-semibold">{project.projectType}</dd></div>
              </dl>
              <p className="text-xs text-[#777D75]">{project.notes}</p>

              <div className="border-t border-[#E5E8E2] pt-4">
                <p className="mb-2 text-xs font-semibold">Add Site Progress Photo</p>
                <div className="flex flex-wrap gap-2">
                  <Select aria-label="Select sample photo" value={photoUrl} onChange={(e) => setPhotoUrl(e.target.value)} className="h-9 w-52 text-xs">
                    <option value="/images/kitchen-modular.jpg">Modular Kitchen Progress</option>
                    <option value="/images/wardrobe-dressing.jpg">Wardrobe Assembly</option>
                    <option value="/images/tv-unit-console.jpg">Living TV Console</option>
                    <option value="/images/false-ceiling-living.jpg">False Ceiling Lighting</option>
                  </Select>
                  <Input
                    value={photoCaption}
                    onChange={(e) => setPhotoCaption(e.target.value)}
                    placeholder="Photo caption..."
                    className="h-9 flex-1 text-xs"
                  />
                  <Button
                    size="sm"
                    onClick={() => {
                      addProjectPhoto(project.id, photoUrl, photoCaption || 'Site execution progress update');
                      setPhotoCaption('');
                      toast({ title: 'Progress photo added & synced to Client Portal' });
                    }}
                  >
                    Upload Photo
                  </Button>
                </div>
                {project.photos.length > 0 ? (
                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {project.photos.map((ph) => (
                      <div key={ph.id} className="overflow-hidden rounded border border-[#E5E8E2]">
                        <SmartImage src={ph.url} alt={ph.caption} aspectClass="aspect-[4/3]" />
                        <p className="p-2 text-[11px] text-[#777D75]">{ph.caption}</p>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-5">
            <CardHeader><CardTitle>Financial Summary</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-[#777D75]">Contract Value</span><span className="font-semibold">{formatINR(financials.contractValue)}</span></div>
              <div className="flex justify-between"><span className="text-[#777D75]">Total Invoiced</span><span>{formatINR(financials.totalInvoiced)}</span></div>
              <div className="flex justify-between text-emerald-700"><span>Collected</span><span className="font-semibold">{formatINR(financials.totalCollected)}</span></div>
              <div className="flex justify-between text-amber-700"><span>Outstanding Balance</span><span className="font-semibold">{formatINR(financials.outstanding)}</span></div>
              <div className="flex justify-between"><span className="text-[#777D75]">Recorded Expenses</span><span>{formatINR(financials.totalExpenses)}</span></div>
              <div className="border-t border-[#E5E8E2] pt-2 flex justify-between font-semibold">
                <span>Estimated Margin</span>
                <span>{formatINR(financials.estimatedProfit)}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : null}

      {tab === 'Timeline' ? (
        <Card>
          <CardHeader><CardTitle>Milestones (Click status to update progress)</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {project.milestones.map((m) => (
              <div key={m.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E5E8E2] p-3.5">
                <div>
                  <p className="text-sm font-semibold">{m.title}</p>
                  <p className="text-xs text-[#777D75]">{m.stage} · Due {formatDate(m.dueDate)}</p>
                </div>
                <Select
                  aria-label={`Milestone status for ${m.title}`}
                  value={m.status}
                  onChange={(e) => {
                    updateMilestoneStatus(project.id, m.id, e.target.value as 'Completed' | 'In Progress' | 'Pending');
                    toast({ title: `Milestone "${m.title}" marked ${e.target.value}` });
                  }}
                  className="h-8 w-36 text-xs"
                >
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </Select>
              </div>
            ))}
          </CardContent>
        </Card>
      ) : null}

      {tab === 'Tasks' ? (
        <Card>
          <CardHeader><CardTitle>Project Tasks</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newTaskTitle.trim()) return;
                createTask({
                  projectId: project.id,
                  projectName: project.name,
                  title: newTaskTitle.trim(),
                  description: 'Site execution task',
                  assignedEmployeeId: tenantEmployees[0]?.id ?? '',
                  priority: 'Medium',
                  startDate: new Date().toISOString().slice(0, 10),
                  dueDate: project.expectedCompletion,
                  status: 'To Do',
                });
                setNewTaskTitle('');
                toast({ title: 'Task added to project' });
              }}
              className="flex gap-2"
            >
              <Input value={newTaskTitle} onChange={(e) => setNewTaskTitle(e.target.value)} placeholder="Add new project task..." />
              <Button type="submit" size="sm"><Plus className="h-4 w-4" /> Add Task</Button>
            </form>
            <div className="divide-y divide-[#E5E8E2]">
              {tasks.map((t) => (
                <div key={t.id} className="flex items-center justify-between py-2.5">
                  <div>
                    <p className="text-sm font-medium">{t.title}</p>
                    <p className="text-xs text-[#777D75]">Due {formatDate(t.dueDate)} · {t.priority}</p>
                  </div>
                  <Select
                    aria-label={`Task status for ${t.title}`}
                    value={t.status}
                    onChange={(e) => updateTask(t.id, { status: e.target.value as typeof t.status })}
                    className="h-8 w-36 text-xs"
                  >
                    <option value="To Do">To Do</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Review">Review</option>
                    <option value="Completed">Completed</option>
                    <option value="Overdue">Overdue</option>
                  </Select>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : null}

      {tab === 'Designs' ? (
        <div className="grid gap-4 md:grid-cols-3">
          {designs.map((d) => (
            <div key={d.id} className="overflow-hidden rounded-lg border border-[#E5E8E2] bg-white">
              <SmartImage src={d.imageUrl} alt={d.title} aspectClass="aspect-[4/3]" />
              <div className="p-4">
                <div className="flex justify-between"><span className="text-xs font-semibold">v{d.versionNumber}</span><Badge>{d.status}</Badge></div>
                <p className="mt-1 text-sm font-semibold">{d.title}</p>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {tab === 'Materials' ? (
        <div className="space-y-3">
          {pos.length === 0 ? <p className="text-sm text-[#777D75]">No purchase orders linked yet.</p> : pos.map((po) => (
            <div key={po.id} className="flex items-center justify-between rounded-lg border border-[#E5E8E2] bg-white p-4">
              <div>
                <p className="text-sm font-semibold">{po.poNumber} · {po.supplierName}</p>
                <p className="text-xs text-[#777D75]">Delivery {formatDate(po.expectedDelivery)}</p>
              </div>
              <div className="text-right"><p className="text-sm font-semibold">{formatINR(po.totalAmount)}</p><Badge>{po.status}</Badge></div>
            </div>
          ))}
        </div>
      ) : null}

      {tab === 'Site Reports' ? (
        <div className="space-y-3">
          {reports.length === 0 ? <p className="text-sm text-[#777D75]">No daily site reports logged yet.</p> : reports.map((r) => (
            <div key={r.id} className="rounded-lg border border-[#E5E8E2] bg-white p-4 space-y-2 text-xs">
              <p className="font-semibold text-sm">{formatDate(r.reportDate)} · {r.supervisorName}</p>
              <p><strong>Completed:</strong> {r.workCompleted}</p>
              <p><strong>Pending:</strong> {r.workPending}</p>
              <p><strong>Next Day Plan:</strong> {r.nextDayPlan}</p>
            </div>
          ))}
        </div>
      ) : null}

      {tab === 'Expenses' ? (
        <div className="space-y-2">
          {expenses.length === 0 ? <p className="text-sm text-[#777D75]">No expenses recorded yet.</p> : expenses.map((e) => (
            <div key={e.id} className="flex items-center justify-between rounded-lg border border-[#E5E8E2] bg-white p-4 text-sm">
              <div><p className="font-semibold">{e.vendor} ({e.category})</p><p className="text-xs text-[#777D75]">{e.description}</p></div>
              <span className="font-semibold">{formatINR(e.amount)}</span>
            </div>
          ))}
        </div>
      ) : null}

      {tab === 'Payments' ? (
        <div className="space-y-2">
          {payments.length === 0 ? <p className="text-sm text-[#777D75]">No payments received yet.</p> : payments.map((p) => (
            <div key={p.id} className="flex items-center justify-between rounded-lg border border-[#E5E8E2] bg-white p-4 text-sm">
              <div><p className="font-semibold">{p.paymentCode} · {p.method}</p><p className="text-xs text-[#777D75]">{formatDate(p.paymentDate)} · {p.referenceNumber}</p></div>
              <span className="font-semibold text-emerald-700">{formatINR(p.amount)}</span>
            </div>
          ))}
        </div>
      ) : null}

      {tab === 'Documents' ? (
        <div className="space-y-2">
          {project.documents.length === 0 ? <p className="text-sm text-[#777D75]">No documents uploaded yet.</p> : project.documents.map((d) => (
            <div key={d.id} className="flex items-center justify-between rounded-lg border border-[#E5E8E2] bg-white p-4 text-sm">
              <span>{d.name}</span>
              <span className="text-xs text-[#777D75]">{d.type} · {d.size}</span>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
