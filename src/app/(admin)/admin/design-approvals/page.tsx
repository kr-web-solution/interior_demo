'use client';

import React, { useState } from 'react';
import { Plus, Upload } from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';
import { formatDate } from '@/lib/formatters';
import type { DesignApprovalStatus } from '@/types';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ModalDialog } from '@/components/ui/dialog';
import { Input, Label, Select, Textarea } from '@/components/ui/input';
import { SmartImage } from '@/components/common/SmartImage';
import { useToast } from '@/components/common/ToastProvider';

const SAMPLE_RENDERS = [
  { label: '2BHK Living & Dining 3D Render', url: '/images/design-render-3d.jpg' },
  { label: 'Muted Sage Modular Kitchen Render', url: '/images/kitchen-modular.jpg' },
  { label: 'Fluted Glass Walk-in Wardrobe', url: '/images/wardrobe-dressing.jpg' },
  { label: 'Master Bedroom Suite Concept', url: '/images/bedroom-suite.jpg' },
  { label: 'Fluted Walnut TV Media Wall', url: '/images/tv-unit-console.jpg' },
];

export default function DesignApprovalsPage() {
  const { tenantDesignVersions, tenantCustomers, store, createDesignVersion, updateDesignApproval } = useAppStore();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    customerId: tenantCustomers[0]?.id ?? '',
    projectTitle: '',
    title: '',
    description: '',
    versionNumber: 1,
    imageUrl: '/images/design-render-3d.jpg',
  });

  const handleUploadFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, imageUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cust = tenantCustomers.find((c) => c.id === form.customerId);
    createDesignVersion({
      customerId: form.customerId,
      projectTitle: form.projectTitle || cust?.projectRequirements || 'Interior Design Project',
      title: form.title,
      description: form.description,
      versionNumber: Number(form.versionNumber) || 1,
      imageUrl: form.imageUrl,
      submittedBy: store.session?.name || 'Ananya Krishnan',
    });
    setOpen(false);
    setForm({ ...form, title: '', description: '' });
    toast({ title: 'Design version submitted', description: 'Now visible in the Customer Portal for approval.' });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Design Gallery & Client Approvals"
        description="Upload 3D concepts with version numbers; clients approve or request revisions directly from the portal."
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" aria-hidden="true" /> Upload Design Version
          </Button>
        }
      />

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {tenantDesignVersions.map((dv) => {
          const cust = tenantCustomers.find((c) => c.id === dv.customerId);
          return (
            <div key={dv.id} className="flex flex-col overflow-hidden rounded-lg border border-[#E5E8E2] bg-white">
              <SmartImage src={dv.imageUrl} alt={dv.title} aspectClass="aspect-[4/3]" />
              <div className="flex flex-1 flex-col justify-between p-4 space-y-3">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-[#F5F6F3] px-2 py-0.5 text-[11px] font-semibold text-[#303831]">
                      Version {dv.versionNumber}
                    </span>
                    <Badge>{dv.status}</Badge>
                  </div>
                  <h2 className="mt-2 text-sm font-semibold text-[#252923]">{dv.title}</h2>
                  <p className="text-xs text-[#777D75]">{cust?.name ?? 'Customer'} · {dv.projectTitle}</p>
                  <p className="mt-1.5 text-xs text-[#777D75]">{dv.description}</p>
                  {dv.customerComments ? (
                    <p className="mt-2 rounded bg-[#E9EEE7]/60 p-2 text-xs text-[#252923]">
                      <strong>Client Comment:</strong> {dv.customerComments}
                    </p>
                  ) : null}
                </div>

                <div className="border-t border-[#E5E8E2] pt-3 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[#777D75]">{formatDate(dv.submittedAt)}</span>
                  <Select
                    aria-label={`Set approval status for ${dv.title}`}
                    value={dv.status}
                    onChange={(e) => {
                      updateDesignApproval(dv.id, e.target.value as DesignApprovalStatus);
                      toast({ title: `Design marked as ${e.target.value}` });
                    }}
                    className="h-8 w-40 text-xs"
                  >
                    <option value="Pending approval">Pending approval</option>
                    <option value="Approved">Approved</option>
                    <option value="Revision requested">Revision requested</option>
                    <option value="Rejected">Rejected</option>
                  </Select>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <ModalDialog open={open} onClose={() => setOpen(false)} title="Submit Design Version for Approval" maxWidthClass="max-w-xl">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="dv-cust">Customer</Label>
              <Select id="dv-cust" value={form.customerId} onChange={(e) => setForm({ ...form, customerId: e.target.value })}>
                {tenantCustomers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </Select>
            </div>
            <div>
              <Label htmlFor="dv-ver">Version Number</Label>
              <Input id="dv-ver" type="number" min={1} value={form.versionNumber} onChange={(e) => setForm({ ...form, versionNumber: Number(e.target.value) })} />
            </div>
          </div>
          <div>
            <Label htmlFor="dv-title">Design Title *</Label>
            <Input id="dv-title" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. 2BHK Living & Open Kitchen 3D Concept" />
          </div>
          <div>
            <Label htmlFor="dv-proj">Project Name</Label>
            <Input id="dv-proj" value={form.projectTitle} onChange={(e) => setForm({ ...form, projectTitle: e.target.value })} placeholder="e.g. 2BHK Full Home Interior" />
          </div>
          <div>
            <Label htmlFor="dv-sample">Choose Sample Render OR Upload Image</Label>
            <div className="grid gap-2 sm:grid-cols-2">
              <Select id="dv-sample" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}>
                {SAMPLE_RENDERS.map((s) => <option key={s.url} value={s.url}>{s.label}</option>)}
              </Select>
              <label className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-md border border-[#D4D8D0] bg-white px-3 text-xs font-medium hover:bg-[#F5F6F3]">
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Upload Local Image</span>
                <input type="file" accept="image/*" onChange={handleUploadFile} className="sr-only" />
              </label>
            </div>
          </div>
          <SmartImage src={form.imageUrl} alt="Design preview" aspectClass="aspect-[16/9]" className="rounded-md border border-[#E5E8E2]" />
          <div>
            <Label htmlFor="dv-desc">Design Notes *</Label>
            <Textarea id="dv-desc" required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Submit for Client Approval</Button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
