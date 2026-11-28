'use client';

import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';
import { formatDate, formatINR } from '@/lib/formatters';
import type { PurchaseOrderStatus } from '@/types';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/button';
import { ModalDialog } from '@/components/ui/dialog';
import { Input, Label, Select } from '@/components/ui/input';
import { useToast } from '@/components/common/ToastProvider';

const PO_STATUSES: PurchaseOrderStatus[] = ['Draft', 'Sent', 'Confirmed', 'Partially Received', 'Received', 'Cancelled'];

export default function PurchaseOrdersPage() {
  const {
    tenantPurchaseOrders,
    tenantSuppliers,
    tenantProjects,
    tenantMaterials,
    createPurchaseOrder,
    updatePurchaseOrderStatus,
  } = useAppStore();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);

  const [form, setForm] = useState({
    supplierId: tenantSuppliers[0]?.id ?? '',
    projectId: tenantProjects[0]?.id ?? '',
    materialId: tenantMaterials[0]?.id ?? '',
    quantity: 10,
    expectedDelivery: '2026-12-05',
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const sup = tenantSuppliers.find((s) => s.id === form.supplierId);
    const proj = tenantProjects.find((p) => p.id === form.projectId);
    const mat = tenantMaterials.find((m) => m.id === form.materialId);
    const rate = mat?.purchaseCost ?? 2500;
    const total = rate * Number(form.quantity);

    createPurchaseOrder({
      supplierId: form.supplierId,
      supplierName: sup?.name || 'Supplier',
      projectId: form.projectId,
      projectName: proj?.name || 'Stock / Project',
      items: [
        {
          materialId: form.materialId,
          materialName: mat?.name || 'Interior Material',
          unit: mat?.unit || 'Unit',
          quantity: Number(form.quantity),
          rate,
          total,
        },
      ],
      totalAmount: total,
      expectedDelivery: form.expectedDelivery,
      status: 'Sent',
    });
    setOpen(false);
    toast({ title: 'Purchase Order created & linked to project' });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Purchase Orders"
        description="Raise supplier POs linked to active projects and track delivery status."
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" aria-hidden="true" /> New Purchase Order
          </Button>
        }
      />

      <div className="table-wrapper rounded-lg border border-[#E5E8E2] bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F8F9F6] text-xs uppercase text-[#777D75]">
            <tr>
              <th className="border-b border-[#E5E8E2] px-4 py-3">PO #</th>
              <th className="border-b border-[#E5E8E2] px-4 py-3">Supplier</th>
              <th className="border-b border-[#E5E8E2] px-4 py-3">Project</th>
              <th className="border-b border-[#E5E8E2] px-4 py-3">Items</th>
              <th className="border-b border-[#E5E8E2] px-4 py-3">Total</th>
              <th className="border-b border-[#E5E8E2] px-4 py-3">Expected</th>
              <th className="border-b border-[#E5E8E2] px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E8E2]">
            {tenantPurchaseOrders.map((po) => (
              <tr key={po.id}>
                <td className="px-4 py-3 font-semibold">{po.poNumber}</td>
                <td className="px-4 py-3 text-xs">{po.supplierName}</td>
                <td className="px-4 py-3 text-xs text-[#777D75]">{po.projectName}</td>
                <td className="px-4 py-3 text-xs">{po.items.map((i) => `${i.materialName} (${i.quantity} ${i.unit})`).join(', ')}</td>
                <td className="px-4 py-3 font-semibold">{formatINR(po.totalAmount)}</td>
                <td className="px-4 py-3 text-xs text-[#777D75]">{formatDate(po.expectedDelivery)}</td>
                <td className="px-4 py-3">
                  <Select
                    aria-label={`Status for ${po.poNumber}`}
                    value={po.status}
                    onChange={(e) => {
                      updatePurchaseOrderStatus(po.id, e.target.value as PurchaseOrderStatus);
                      toast({ title: `${po.poNumber} updated to ${e.target.value}` });
                    }}
                    className="h-8 w-40 text-xs"
                  >
                    {PO_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </Select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ModalDialog open={open} onClose={() => setOpen(false)} title="Create Purchase Order">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <Label htmlFor="po-sup">Supplier</Label>
            <Select id="po-sup" value={form.supplierId} onChange={(e) => setForm({ ...form, supplierId: e.target.value })}>
              {tenantSuppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </Select>
          </div>
          <div>
            <Label htmlFor="po-proj">Linked Project</Label>
            <Select id="po-proj" value={form.projectId} onChange={(e) => setForm({ ...form, projectId: e.target.value })}>
              {tenantProjects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </Select>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="po-mat">Material</Label>
              <Select id="po-mat" value={form.materialId} onChange={(e) => setForm({ ...form, materialId: e.target.value })}>
                {tenantMaterials.map((m) => <option key={m.id} value={m.id}>{m.name} ({formatINR(m.purchaseCost)})</option>)}
              </Select>
            </div>
            <div>
              <Label htmlFor="po-qty">Quantity</Label>
              <Input id="po-qty" type="number" min={1} value={form.quantity} onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })} />
            </div>
          </div>
          <div>
            <Label htmlFor="po-del">Expected Delivery</Label>
            <Input id="po-del" type="date" value={form.expectedDelivery} onChange={(e) => setForm({ ...form, expectedDelivery: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Issue Purchase Order</Button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
