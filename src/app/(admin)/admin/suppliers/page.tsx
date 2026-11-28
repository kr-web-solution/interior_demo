'use client';

import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/button';
import { ModalDialog } from '@/components/ui/dialog';
import { Input, Label } from '@/components/ui/input';
import { useToast } from '@/components/common/ToastProvider';

export default function SuppliersPage() {
  const { tenantSuppliers, createSupplier } = useAppStore();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    contactPerson: '',
    phone: '',
    email: '',
    address: '',
    category: 'Plywood & Laminates',
    paymentTerms: 'Net 15 Days',
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Suppliers & Vendors"
        description="Manage plywood distributors, hardware partners, glass processors, and UPVC extruders."
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" aria-hidden="true" /> Add Supplier
          </Button>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {tenantSuppliers.map((sup) => (
          <div key={sup.id} className="rounded-lg border border-[#E5E8E2] bg-white p-5 space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#B18C62]">{sup.category}</p>
            <h2 className="text-base font-semibold text-[#252923]">{sup.name}</h2>
            <p className="text-xs text-[#777D75]">Contact: {sup.contactPerson}</p>
            <p className="text-xs text-[#777D75]">{sup.phone} · {sup.email}</p>
            <p className="text-xs text-[#777D75]">{sup.address}</p>
            <p className="border-t border-[#E5E8E2] pt-2 text-xs font-medium text-[#303831]">Terms: {sup.paymentTerms}</p>
          </div>
        ))}
      </div>

      <ModalDialog open={open} onClose={() => setOpen(false)} title="Add Supplier">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createSupplier(form);
            setOpen(false);
            setForm({ ...form, name: '', contactPerson: '', phone: '', email: '', address: '' });
            toast({ title: 'Supplier added' });
          }}
          className="space-y-4"
        >
          <div>
            <Label htmlFor="sp-name">Supplier Name *</Label>
            <Input id="sp-name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="sp-contact">Contact Person</Label>
              <Input id="sp-contact" value={form.contactPerson} onChange={(e) => setForm({ ...form, contactPerson: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="sp-phone">Phone *</Label>
              <Input id="sp-phone" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="sp-email">Email</Label>
              <Input id="sp-email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="sp-cat">Category</Label>
              <Input id="sp-cat" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            </div>
          </div>
          <div>
            <Label htmlFor="sp-addr">Address</Label>
            <Input id="sp-addr" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Save Supplier</Button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
