'use client';

import React, { useState } from 'react';
import { Plus, Ruler } from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';
import { formatDate } from '@/lib/formatters';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/button';
import { ModalDialog } from '@/components/ui/dialog';
import { Input, Label, Select, Textarea } from '@/components/ui/input';
import { SmartImage } from '@/components/common/SmartImage';
import { useToast } from '@/components/common/ToastProvider';

const SAMPLE_PHOTOS = [
  '/images/site-before.jpg',
  '/images/kitchen-modular.jpg',
  '/images/bedroom-suite.jpg',
  '/images/design-render-3d.jpg',
];

export default function MeasurementsPage() {
  const { tenantMeasurements, tenantCustomers, store, createMeasurement } = useAppStore();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    customerId: tenantCustomers[0]?.id ?? '',
    roomName: 'Modular Kitchen',
    length: 12,
    width: 9,
    height: 9.5,
    unit: 'ft' as 'ft' | 'mm' | 'm',
    notes: '',
    photo: '/images/site-before.jpg',
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createMeasurement({
      customerId: form.customerId,
      roomName: form.roomName,
      length: Number(form.length),
      width: Number(form.width),
      height: Number(form.height),
      unit: form.unit,
      notes: form.notes,
      referencePhotos: [form.photo],
      recordedBy: store.session?.name || 'Ananya Krishnan',
    });
    setOpen(false);
    setForm({ ...form, notes: '' });
    toast({ title: `Measurement saved for ${form.roomName}` });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Room Measurements"
        description="Log site dimensions (L × W × H), electrical/plumbing notes, and reference site photos."
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" aria-hidden="true" /> Record Measurement
          </Button>
        }
      />

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {tenantMeasurements.map((m) => {
          const cust = tenantCustomers.find((c) => c.id === m.customerId);
          return (
            <div key={m.id} className="overflow-hidden rounded-lg border border-[#E5E8E2] bg-white">
              <SmartImage src={m.referencePhotos[0] || '/images/site-before.jpg'} alt={m.roomName} aspectClass="aspect-[16/10]" />
              <div className="p-4 space-y-2.5">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="text-sm font-semibold">{m.roomName}</h2>
                    <p className="text-xs text-[#777D75]">{cust?.name ?? 'Customer'} · {formatDate(m.recordedAt)}</p>
                  </div>
                  <Ruler className="h-4 w-4 text-[#B18C62]" aria-hidden="true" />
                </div>
                <div className="grid grid-cols-3 gap-2 rounded bg-[#F5F6F3] p-2.5 text-center text-xs">
                  <div>
                    <p className="text-[#777D75]">Length</p>
                    <p className="font-semibold">{m.length} {m.unit}</p>
                  </div>
                  <div>
                    <p className="text-[#777D75]">Width</p>
                    <p className="font-semibold">{m.width} {m.unit}</p>
                  </div>
                  <div>
                    <p className="text-[#777D75]">Height</p>
                    <p className="font-semibold">{m.height} {m.unit}</p>
                  </div>
                </div>
                <p className="text-xs text-[#777D75]">{m.notes || 'No extra site remarks.'}</p>
                <p className="text-[11px] text-[#777D75]">Recorded by {m.recordedBy}</p>
              </div>
            </div>
          );
        })}
      </div>

      <ModalDialog open={open} onClose={() => setOpen(false)} title="Record Room Measurement">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="m-cust">Customer</Label>
              <Select id="m-cust" value={form.customerId} onChange={(e) => setForm({ ...form, customerId: e.target.value })}>
                {tenantCustomers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </Select>
            </div>
            <div>
              <Label htmlFor="m-room">Room Name *</Label>
              <Input id="m-room" required value={form.roomName} onChange={(e) => setForm({ ...form, roomName: e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-4 gap-2">
            <div>
              <Label htmlFor="m-l">Length</Label>
              <Input id="m-l" type="number" step="0.1" value={form.length} onChange={(e) => setForm({ ...form, length: Number(e.target.value) })} />
            </div>
            <div>
              <Label htmlFor="m-w">Width</Label>
              <Input id="m-w" type="number" step="0.1" value={form.width} onChange={(e) => setForm({ ...form, width: Number(e.target.value) })} />
            </div>
            <div>
              <Label htmlFor="m-h">Height</Label>
              <Input id="m-h" type="number" step="0.1" value={form.height} onChange={(e) => setForm({ ...form, height: Number(e.target.value) })} />
            </div>
            <div>
              <Label htmlFor="m-u">Unit</Label>
              <Select id="m-u" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value as 'ft' | 'mm' | 'm' })}>
                <option value="ft">ft</option>
                <option value="mm">mm</option>
                <option value="m">m</option>
              </Select>
            </div>
          </div>
          <div>
            <Label htmlFor="m-photo">Reference Site Photo</Label>
            <Select id="m-photo" value={form.photo} onChange={(e) => setForm({ ...form, photo: e.target.value })}>
              {SAMPLE_PHOTOS.map((src) => <option key={src} value={src}>{src}</option>)}
            </Select>
          </div>
          <div>
            <Label htmlFor="m-notes">Site Notes</Label>
            <Textarea id="m-notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Beam drops, plumbing offsets, switchboard heights..." />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Save Measurement</Button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
