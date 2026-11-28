'use client';

import React, { useState } from 'react';
import { type ColumnDef } from '@tanstack/react-table';
import { Plus, Trash2 } from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';
import { formatINR } from '@/lib/formatters';
import type { Material, ProductCategory } from '@/types';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable } from '@/components/tables/DataTable';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ConfirmDialog, ModalDialog } from '@/components/ui/dialog';
import { Input, Label, Textarea } from '@/components/ui/input';
import { useToast } from '@/components/common/ToastProvider';

export default function AdminMaterialsPage() {
  const { tenantMaterials, tenantSuppliers, createMaterial, deleteMaterial } = useAppStore();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Material | null>(null);
  const [form, setForm] = useState({
    sku: 'MAT-NEW-01',
    name: '',
    category: 'Modular Kitchen' as ProductCategory,
    supplierId: tenantSuppliers[0]?.id ?? '',
    unit: 'Sheet',
    purchaseCost: 2500,
    stockQuantity: 25,
    reservedQuantity: 0,
    minimumStock: 10,
    description: '',
  });

  const columns: ColumnDef<Material, unknown>[] = [
    {
      accessorKey: 'name',
      header: 'Material',
      cell: ({ row }) => (
        <div>
          <p className="font-semibold">{row.original.name}</p>
          <p className="text-xs text-[#777D75]">{row.original.sku} · {row.original.category}</p>
        </div>
      ),
    },
    {
      accessorKey: 'supplierId',
      header: 'Supplier',
      cell: ({ row }) => tenantSuppliers.find((s) => s.id === row.original.supplierId)?.name ?? 'Primary Vendor',
    },
    { accessorKey: 'purchaseCost', header: 'Unit Cost', cell: ({ row }) => `${formatINR(row.original.purchaseCost)} / ${row.original.unit}` },
    {
      accessorKey: 'stockQuantity',
      header: 'Stock',
      cell: ({ row }) => {
        const low = row.original.stockQuantity <= row.original.minimumStock;
        return (
          <div className="flex items-center gap-2">
            <span className="font-semibold">{row.original.stockQuantity} {row.original.unit}</span>
            {low ? <Badge tone="red">Low Stock</Badge> : <Badge tone="green">Healthy</Badge>}
          </div>
        );
      },
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => (
        <Button variant="ghost" size="icon" aria-label="Delete material" onClick={() => setDeleteTarget(row.original)}>
          <Trash2 className="h-4 w-4 text-red-600" aria-hidden="true" />
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Material Catalogue"
        description="Raw plywood, HDHMR, veneers, UPVC profiles, and hardware specifications with supplier pricing."
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" aria-hidden="true" /> Add Material
          </Button>
        }
      />

      <DataTable data={tenantMaterials} columns={columns} searchPlaceholder="Search material name or SKU..." caption="Materials Catalogue" />

      <ModalDialog open={open} onClose={() => setOpen(false)} title="Add Material">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createMaterial(form);
            setOpen(false);
            setForm({ ...form, name: '', description: '' });
            toast({ title: 'Material added to catalogue' });
          }}
          className="space-y-4"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="mt-name">Material Name *</Label>
              <Input id="mt-name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="mt-sku">SKU</Label>
              <Input id="mt-sku" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <Label htmlFor="mt-cost">Purchase Cost</Label>
              <Input id="mt-cost" type="number" value={form.purchaseCost} onChange={(e) => setForm({ ...form, purchaseCost: Number(e.target.value) })} />
            </div>
            <div>
              <Label htmlFor="mt-qty">Initial Stock</Label>
              <Input id="mt-qty" type="number" value={form.stockQuantity} onChange={(e) => setForm({ ...form, stockQuantity: Number(e.target.value) })} />
            </div>
            <div>
              <Label htmlFor="mt-min">Minimum Stock</Label>
              <Input id="mt-min" type="number" value={form.minimumStock} onChange={(e) => setForm({ ...form, minimumStock: Number(e.target.value) })} />
            </div>
          </div>
          <div>
            <Label htmlFor="mt-desc">Description</Label>
            <Textarea id="mt-desc" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Save Material</Button>
          </div>
        </form>
      </ModalDialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteMaterial(deleteTarget.id);
            toast({ title: `Deleted ${deleteTarget.name}` });
          }
        }}
        title="Delete Material?"
        description={`Remove ${deleteTarget?.name}?`}
        confirmLabel="Delete"
      />
    </div>
  );
}
