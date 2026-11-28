'use client';

import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';
import { formatDate, formatINR } from '@/lib/formatters';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/button';
import { ModalDialog } from '@/components/ui/dialog';
import { Input, Label, Select, Textarea } from '@/components/ui/input';
import { useToast } from '@/components/common/ToastProvider';

export default function DesignBriefsPage() {
  const { tenantDesignBriefs, tenantCustomers, createDesignBrief } = useAppStore();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    customerId: tenantCustomers[0]?.id ?? '',
    projectName: '',
    roomDetails: 'Living Room, Modular Kitchen, 2 Bedrooms',
    stylePreference: 'Modern Organic Luxury',
    budget: 500000,
    colourPreference: 'Warm Ivory, Muted Sage, Champagne Bronze',
    materialPreference: 'IS:710 BWP Marine Ply, Fluted Oak Veneer',
    requirements: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createDesignBrief(form);
    setOpen(false);
    setForm({ ...form, projectName: '', requirements: '' });
    toast({ title: 'Design brief saved' });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Design Briefs"
        description="Capture style direction, colour moodboards, room lists, and material preferences."
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" aria-hidden="true" /> New Design Brief
          </Button>
        }
      />

      <div className="grid gap-5 md:grid-cols-2">
        {tenantDesignBriefs.map((brief) => {
          const cust = tenantCustomers.find((c) => c.id === brief.customerId);
          return (
            <div key={brief.id} className="rounded-lg border border-[#E5E8E2] bg-white p-5 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-base font-semibold">{brief.projectName}</h2>
                  <p className="text-xs text-[#777D75]">{cust?.name ?? 'Client'} · {formatDate(brief.createdAt)}</p>
                </div>
                <span className="rounded bg-[#E9EEE7] px-2.5 py-1 text-xs font-semibold text-[#303831]">
                  {formatINR(brief.budget)}
                </span>
              </div>
              <dl className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <dt className="text-[#777D75]">Style Preference</dt>
                  <dd className="font-medium">{brief.stylePreference}</dd>
                </div>
                <div>
                  <dt className="text-[#777D75]">Rooms</dt>
                  <dd className="font-medium">{brief.roomDetails}</dd>
                </div>
                <div>
                  <dt className="text-[#777D75]">Colour Palette</dt>
                  <dd className="font-medium">{brief.colourPreference}</dd>
                </div>
                <div>
                  <dt className="text-[#777D75]">Preferred Materials</dt>
                  <dd className="font-medium">{brief.materialPreference}</dd>
                </div>
              </dl>
              <p className="border-t border-[#E5E8E2] pt-3 text-xs text-[#777D75]">{brief.requirements}</p>
            </div>
          );
        })}
      </div>

      <ModalDialog open={open} onClose={() => setOpen(false)} title="Create Design Brief" maxWidthClass="max-w-xl">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="db-cust">Customer</Label>
              <Select id="db-cust" value={form.customerId} onChange={(e) => setForm({ ...form, customerId: e.target.value })}>
                {tenantCustomers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </Select>
            </div>
            <div>
              <Label htmlFor="db-proj">Project Name *</Label>
              <Input id="db-proj" required value={form.projectName} onChange={(e) => setForm({ ...form, projectName: e.target.value })} placeholder="e.g. 2BHK Coimbatore Residence" />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="db-style">Style Preference</Label>
              <Input id="db-style" value={form.stylePreference} onChange={(e) => setForm({ ...form, stylePreference: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="db-budget">Budget (INR)</Label>
              <Input id="db-budget" type="number" value={form.budget} onChange={(e) => setForm({ ...form, budget: Number(e.target.value) })} />
            </div>
          </div>
          <div>
            <Label htmlFor="db-rooms">Room Details</Label>
            <Input id="db-rooms" value={form.roomDetails} onChange={(e) => setForm({ ...form, roomDetails: e.target.value })} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="db-col">Colour Preference</Label>
              <Input id="db-col" value={form.colourPreference} onChange={(e) => setForm({ ...form, colourPreference: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="db-mat">Material Preference</Label>
              <Input id="db-mat" value={form.materialPreference} onChange={(e) => setForm({ ...form, materialPreference: e.target.value })} />
            </div>
          </div>
          <div>
            <Label htmlFor="db-req">Detailed Client Notes *</Label>
            <Textarea id="db-req" required value={form.requirements} onChange={(e) => setForm({ ...form, requirements: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Save Design Brief</Button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
