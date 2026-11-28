'use client';

import React, { useState } from 'react';
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';
import { formatDate } from '@/lib/formatters';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ModalDialog } from '@/components/ui/dialog';
import { Input, Label, Select } from '@/components/ui/input';
import { useToast } from '@/components/common/ToastProvider';

export default function InventoryPage() {
  const { tenantMaterials, tenantInventoryTx, tenantSuppliers, tenantProjects, recordInventoryTransaction } = useAppStore();
  const { toast } = useToast();
  const [txOpen, setTxOpen] = useState<'stock_in' | 'stock_out' | null>(null);
  const [materialId, setMaterialId] = useState(tenantMaterials[0]?.id ?? '');
  const [quantity, setQuantity] = useState(5);
  const [projectId, setProjectId] = useState(tenantProjects[0]?.id ?? '');
  const [reference, setReference] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!txOpen) return;
    recordInventoryTransaction({
      materialId,
      type: txOpen,
      quantity: Number(quantity),
      projectId: txOpen === 'stock_out' ? projectId : undefined,
      reference: reference || (txOpen === 'stock_in' ? 'Manual GRN Stock-In' : 'Site Issue Slip'),
    });
    toast({ title: txOpen === 'stock_in' ? 'Stock received' : 'Stock issued to site' });
    setTxOpen(null);
    setReference('');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inventory & Warehouse"
        description="Monitor available & reserved material stock, low-stock alerts, and site issue transactions."
        actions={
          <>
            <Button variant="outline" onClick={() => setTxOpen('stock_in')}>
              <ArrowDownLeft className="h-4 w-4 text-emerald-700" aria-hidden="true" /> Stock In
            </Button>
            <Button onClick={() => setTxOpen('stock_out')}>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" /> Stock Out (Issue)
            </Button>
          </>
        }
      />

      <div className="table-wrapper rounded-lg border border-[#E5E8E2] bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F8F9F6] text-xs uppercase text-[#777D75]">
            <tr>
              <th className="border-b border-[#E5E8E2] px-4 py-3">SKU / Material</th>
              <th className="border-b border-[#E5E8E2] px-4 py-3">Category</th>
              <th className="border-b border-[#E5E8E2] px-4 py-3">Available</th>
              <th className="border-b border-[#E5E8E2] px-4 py-3">Reserved</th>
              <th className="border-b border-[#E5E8E2] px-4 py-3">Minimum</th>
              <th className="border-b border-[#E5E8E2] px-4 py-3">Supplier</th>
              <th className="border-b border-[#E5E8E2] px-4 py-3">Alert</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E8E2]">
            {tenantMaterials.map((m) => {
              const low = m.stockQuantity <= m.minimumStock;
              const sup = tenantSuppliers.find((s) => s.id === m.supplierId);
              return (
                <tr key={m.id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold">{m.name}</p>
                    <p className="text-xs text-[#777D75]">{m.sku}</p>
                  </td>
                  <td className="px-4 py-3 text-xs">{m.category}</td>
                  <td className="px-4 py-3 font-semibold">{m.stockQuantity} {m.unit}</td>
                  <td className="px-4 py-3 text-xs text-[#777D75]">{m.reservedQuantity} {m.unit}</td>
                  <td className="px-4 py-3 text-xs text-[#777D75]">{m.minimumStock} {m.unit}</td>
                  <td className="px-4 py-3 text-xs">{sup?.name ?? 'Primary'}</td>
                  <td className="px-4 py-3">{low ? <Badge tone="red">Low Stock</Badge> : <Badge tone="green">Healthy</Badge>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="rounded-lg border border-[#E5E8E2] bg-white p-5">
        <h2 className="mb-3 text-sm font-semibold">Recent Stock Movements</h2>
        <div className="divide-y divide-[#E5E8E2] text-xs">
          {tenantInventoryTx.map((tx) => (
            <div key={tx.id} className="flex items-center justify-between py-2.5">
              <div>
                <p className="font-medium">{tx.materialName}</p>
                <p className="text-[#777D75]">{tx.reference} · {formatDate(tx.date)}</p>
              </div>
              <Badge tone={tx.type === 'stock_in' ? 'green' : 'amber'}>
                {tx.type === 'stock_in' ? `+${tx.quantity} In` : `-${tx.quantity} Out`}
              </Badge>
            </div>
          ))}
        </div>
      </div>

      <ModalDialog
        open={Boolean(txOpen)}
        onClose={() => setTxOpen(null)}
        title={txOpen === 'stock_in' ? 'Record Stock-In (GRN)' : 'Record Stock-Out (Issue to Site)'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="inv-mat">Material</Label>
            <Select id="inv-mat" value={materialId} onChange={(e) => setMaterialId(e.target.value)}>
              {tenantMaterials.map((m) => <option key={m.id} value={m.id}>{m.name} (Avail: {m.stockQuantity})</option>)}
            </Select>
          </div>
          <div>
            <Label htmlFor="inv-qty">Quantity</Label>
            <Input id="inv-qty" type="number" min={1} value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} />
          </div>
          {txOpen === 'stock_out' ? (
            <div>
              <Label htmlFor="inv-proj">Project</Label>
              <Select id="inv-proj" value={projectId} onChange={(e) => setProjectId(e.target.value)}>
                {tenantProjects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </Select>
            </div>
          ) : null}
          <div>
            <Label htmlFor="inv-ref">Reference / Slip #</Label>
            <Input id="inv-ref" value={reference} onChange={(e) => setReference(e.target.value)} placeholder="PO # or Site Issue note" />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setTxOpen(null)}>Cancel</Button>
            <Button type="submit">Confirm Transaction</Button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
