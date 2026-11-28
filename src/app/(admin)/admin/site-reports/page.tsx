'use client';

import React, { useState } from 'react';
import { Plus, Upload } from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';
import { formatDate } from '@/lib/formatters';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/button';
import { ModalDialog } from '@/components/ui/dialog';
import { Input, Label, Select, Textarea } from '@/components/ui/input';
import { SmartImage } from '@/components/common/SmartImage';
import { useToast } from '@/components/common/ToastProvider';

export default function SiteReportsPage() {
  const { tenantSiteReports, tenantProjects, tenantEmployees, createSiteReport } = useAppStore();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);

  const [form, setForm] = useState({
    projectId: tenantProjects[0]?.id ?? '',
    reportDate: '2026-11-28',
    supervisorId: tenantEmployees.find((e) => e.role === 'project_manager')?.id ?? tenantEmployees[0]?.id ?? '',
    workCompleted: '',
    workPending: '',
    materialsUsed: '',
    issuesIdentified: 'None',
    nextDayPlan: '',
    photo: '/images/kitchen-modular.jpg',
  });

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setForm((p) => ({ ...p, photo: reader.result as string }));
    };
    reader.readAsDataURL(file);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const proj = tenantProjects.find((p) => p.id === form.projectId);
    const sup = tenantEmployees.find((em) => em.id === form.supervisorId);
    createSiteReport({
      projectId: form.projectId,
      projectName: proj?.name || 'Project',
      reportDate: form.reportDate,
      supervisorId: form.supervisorId,
      supervisorName: sup?.name || 'Site Supervisor',
      workCompleted: form.workCompleted,
      workPending: form.workPending,
      materialsUsed: form.materialsUsed,
      issuesIdentified: form.issuesIdentified,
      nextDayPlan: form.nextDayPlan,
      photos: [form.photo],
    });
    setOpen(false);
    setForm({ ...form, workCompleted: '', workPending: '', materialsUsed: '', nextDayPlan: '' });
    toast({ title: 'Daily site report published', description: 'Photos synced to Project Gallery & Client Portal.' });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Daily Site Reports"
        description="Log supervisor field updates, material consumption, site issues & progress photography."
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" aria-hidden="true" /> New Site Report
          </Button>
        }
      />

      <div className="grid gap-5 md:grid-cols-2">
        {tenantSiteReports.map((r) => (
          <div key={r.id} className="rounded-lg border border-[#E5E8E2] bg-white p-5 space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-sm font-semibold">{r.projectName}</h2>
                <p className="text-xs text-[#777D75]">{formatDate(r.reportDate)} · Supervisor: {r.supervisorName}</p>
              </div>
            </div>
            <div className="space-y-1.5 text-xs">
              <p><strong className="text-[#252923]">Completed:</strong> {r.workCompleted}</p>
              <p><strong className="text-[#252923]">Pending:</strong> {r.workPending}</p>
              <p><strong className="text-[#252923]">Materials Used:</strong> {r.materialsUsed}</p>
              <p><strong className="text-[#252923]">Issues:</strong> {r.issuesIdentified}</p>
              <p><strong className="text-[#252923]">Next-Day Plan:</strong> {r.nextDayPlan}</p>
            </div>
            {r.photos.length > 0 ? (
              <div className="grid grid-cols-2 gap-2 pt-2">
                {r.photos.map((ph, idx) => (
                  <SmartImage key={idx} src={ph} alt="Daily site photo" aspectClass="aspect-[4/3]" className="rounded" />
                ))}
              </div>
            ) : null}
          </div>
        ))}
      </div>

      <ModalDialog open={open} onClose={() => setOpen(false)} title="Submit Daily Site Report" maxWidthClass="max-w-xl">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="sr-proj">Select Project</Label>
              <Select id="sr-proj" value={form.projectId} onChange={(e) => setForm({ ...form, projectId: e.target.value })}>
                {tenantProjects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </Select>
            </div>
            <div>
              <Label htmlFor="sr-date">Report Date</Label>
              <Input id="sr-date" type="date" value={form.reportDate} onChange={(e) => setForm({ ...form, reportDate: e.target.value })} />
            </div>
          </div>
          <div>
            <Label htmlFor="sr-comp">Work Completed *</Label>
            <Textarea id="sr-comp" required value={form.workCompleted} onChange={(e) => setForm({ ...form, workCompleted: e.target.value })} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="sr-pend">Work Pending</Label>
              <Input id="sr-pend" value={form.workPending} onChange={(e) => setForm({ ...form, workPending: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="sr-mat">Materials Used</Label>
              <Input id="sr-mat" value={form.materialsUsed} onChange={(e) => setForm({ ...form, materialsUsed: e.target.value })} />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="sr-iss">Issues Identified</Label>
              <Input id="sr-iss" value={form.issuesIdentified} onChange={(e) => setForm({ ...form, issuesIdentified: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="sr-next">Next-Day Plan</Label>
              <Input id="sr-next" value={form.nextDayPlan} onChange={(e) => setForm({ ...form, nextDayPlan: e.target.value })} />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Select aria-label="Sample site photo" value={form.photo} onChange={(e) => setForm({ ...form, photo: e.target.value })} className="text-xs">
              <option value="/images/kitchen-modular.jpg">Kitchen Progress Photo</option>
              <option value="/images/wardrobe-dressing.jpg">Wardrobe Progress Photo</option>
              <option value="/images/false-ceiling-living.jpg">Ceiling Lighting Photo</option>
            </Select>
            <label className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-[#D4D8D0] px-3 text-xs font-medium">
              <Upload className="h-3.5 w-3.5" aria-hidden="true" /> Upload Photo
              <input type="file" accept="image/*" onChange={handlePhotoUpload} className="sr-only" />
            </label>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Publish Report</Button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
