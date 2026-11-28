'use client';

import React, { useState } from 'react';
import { type ColumnDef } from '@tanstack/react-table';
import { Plus, Trash2, Edit2 } from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';
import { formatINR } from '@/lib/formatters';
import type { Product, ProductCategory } from '@/types';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable } from '@/components/tables/DataTable';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ConfirmDialog, ModalDialog } from '@/components/ui/dialog';
import { Input, Label, Select, Textarea } from '@/components/ui/input';
import { useToast } from '@/components/common/ToastProvider';

const CATEGORIES: ProductCategory[] = [
  'Modular Kitchen',
  'Wardrobes',
  'Furniture',
  'UPVC Products',
  'PVC Panels',
  'Ceiling Materials',
  'Wall Panels',
  'Hardware',
  'Decorative Finishes',
];

export default function AdminProductsPage() {
  const { tenantProducts, createProduct, updateProduct, deleteProduct } = useAppStore();
  const { toast } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  const [form, setForm] = useState({
    name: '',
    sku: '',
    category: 'Modular Kitchen' as ProductCategory,
    description: '',
    image: '/images/kitchen-modular.jpg',
    material: '18mm BWP Marine Ply',
    finish: 'Matte Sage & Oak',
    dimensions: 'Custom',
    unit: 'Set',
    costPrice: 50000,
    sellingPrice: 75000,
    availability: 'Made to Order' as Product['availability'],
    status: 'Active' as Product['status'],
  });

  const openCreate = () => {
    setEditing(null);
    setForm({
      name: '',
      sku: `SKU-${Math.floor(100 + Math.random() * 900)}`,
      category: 'Modular Kitchen',
      description: '',
      image: '/images/kitchen-modular.jpg',
      material: '18mm BWP Marine Ply',
      finish: 'Matte Sage & Oak',
      dimensions: 'Custom',
      unit: 'Set',
      costPrice: 50000,
      sellingPrice: 75000,
      availability: 'Made to Order',
      status: 'Active',
    });
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setForm({
      name: p.name,
      sku: p.sku,
      category: p.category,
      description: p.description,
      image: p.images[0] || '/images/kitchen-modular.jpg',
      material: p.material,
      finish: p.finish,
      dimensions: p.dimensions,
      unit: p.unit,
      costPrice: p.costPrice,
      sellingPrice: p.sellingPrice,
      availability: p.availability,
      status: p.status,
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) {
      updateProduct(editing.id, {
        name: form.name,
        sku: form.sku,
        category: form.category,
        description: form.description,
        images: [form.image],
        material: form.material,
        finish: form.finish,
        dimensions: form.dimensions,
        unit: form.unit,
        costPrice: Number(form.costPrice),
        sellingPrice: Number(form.sellingPrice),
        availability: form.availability,
        status: form.status,
      });
      toast({ title: `Updated ${form.name}` });
    } else {
      createProduct({
        name: form.name,
        sku: form.sku,
        category: form.category,
        description: form.description,
        images: [form.image],
        material: form.material,
        finish: form.finish,
        availableFinishes: [form.finish],
        dimensions: form.dimensions,
        unit: form.unit,
        costPrice: Number(form.costPrice),
        sellingPrice: Number(form.sellingPrice),
        availability: form.availability,
        status: form.status,
      });
      toast({ title: `Added ${form.name} to catalogue` });
    }
    setModalOpen(false);
  };

  const columns: ColumnDef<Product, unknown>[] = [
    {
      accessorKey: 'name',
      header: 'Product',
      cell: ({ row }) => (
        <div>
          <p className="font-semibold text-[#252923]">{row.original.name}</p>
          <p className="text-xs text-[#777D75]">{row.original.sku} · {row.original.finish}</p>
        </div>
      ),
    },
    { accessorKey: 'category', header: 'Category', cell: ({ row }) => <Badge tone="grey">{row.original.category}</Badge> },
    { accessorKey: 'costPrice', header: 'Cost', cell: ({ row }) => formatINR(row.original.costPrice) },
    { accessorKey: 'sellingPrice', header: 'Selling Price', cell: ({ row }) => <span className="font-semibold">{formatINR(row.original.sellingPrice)} / {row.original.unit}</span> },
    { accessorKey: 'availability', header: 'Availability', cell: ({ row }) => <Badge>{row.original.availability}</Badge> },
    { accessorKey: 'status', header: 'Status', cell: ({ row }) => <Badge>{row.original.status}</Badge> },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" aria-label="Edit product" onClick={() => openEdit(row.original)}>
            <Edit2 className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button variant="ghost" size="icon" aria-label="Delete product" onClick={() => setDeleteTarget(row.original)}>
            <Trash2 className="h-4 w-4 text-red-600" aria-hidden="true" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Product Catalogue"
        description="Manage modular kitchens, wardrobes, UPVC systems & furniture used in BOQ & public website."
        actions={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" aria-hidden="true" /> Add Product
          </Button>
        }
      />

      <DataTable data={tenantProducts} columns={columns} searchPlaceholder="Search product name, SKU, finish..." caption="Products Catalogue" />

      <ModalDialog open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Product' : 'Add Product'} maxWidthClass="max-w-xl">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="pr-name">Product Name *</Label>
              <Input id="pr-name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="pr-sku">SKU *</Label>
              <Input id="pr-sku" required value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <Label htmlFor="pr-cat">Category</Label>
              <Select id="pr-cat" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as ProductCategory })}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </Select>
            </div>
            <div>
              <Label htmlFor="pr-cost">Cost Price (INR)</Label>
              <Input id="pr-cost" type="number" value={form.costPrice} onChange={(e) => setForm({ ...form, costPrice: Number(e.target.value) })} />
            </div>
            <div>
              <Label htmlFor="pr-sell">Selling Price (INR)</Label>
              <Input id="pr-sell" type="number" value={form.sellingPrice} onChange={(e) => setForm({ ...form, sellingPrice: Number(e.target.value) })} />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <Label htmlFor="pr-unit">Unit</Label>
              <Input id="pr-unit" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="pr-avail">Availability</Label>
              <Select id="pr-avail" value={form.availability} onChange={(e) => setForm({ ...form, availability: e.target.value as Product['availability'] })}>
                <option value="In Stock">In Stock</option>
                <option value="Made to Order">Made to Order</option>
                <option value="Limited Stock">Limited Stock</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="pr-status">Status</Label>
              <Select id="pr-status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Product['status'] })}>
                <option value="Active">Active</option>
                <option value="Draft">Draft</option>
              </Select>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="pr-mat">Material</Label>
              <Input id="pr-mat" value={form.material} onChange={(e) => setForm({ ...form, material: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="pr-fin">Finish</Label>
              <Input id="pr-fin" value={form.finish} onChange={(e) => setForm({ ...form, finish: e.target.value })} />
            </div>
          </div>
          <div>
            <Label htmlFor="pr-desc">Description</Label>
            <Textarea id="pr-desc" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">Save Product</Button>
          </div>
        </form>
      </ModalDialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteProduct(deleteTarget.id);
            toast({ title: `Deleted ${deleteTarget.name}` });
          }
        }}
        title="Delete Product?"
        description={`Remove ${deleteTarget?.name} from the product catalogue?`}
        confirmLabel="Delete"
      />
    </div>
  );
}
