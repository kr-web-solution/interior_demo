'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { type ColumnDef } from '@tanstack/react-table';
import { Plus, Archive, Eye } from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';
import { formatDate, formatINR } from '@/lib/formatters';
import type { Customer, LeadSource } from '@/types';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable } from '@/components/tables/DataTable';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ConfirmDialog, ModalDialog } from '@/components/ui/dialog';
import { Input, Label, Textarea } from '@/components/ui/input';
import { useToast } from '@/components/common/ToastProvider';

export default function CustomersPage() {
  const { tenantCustomers, tenantEmployees, createCustomer, deleteCustomer } = useAppStore();
  const { toast } = useToast();
  const [addOpen, setAddOpen] = useState(false);
  const [archiveTarget, setArchiveTarget] = useState<Customer | null>(null);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    propertyType: '2BHK Apartment',
    projectRequirements: 'Full Home Interiors',
    budget: 500000,
    source: 'Website' as LeadSource,
    assignedEmployeeId: tenantEmployees[0]?.id ?? '',
    notes: '',
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const created = createCustomer(form);
    setAddOpen(false);
    setForm({ ...form, name: '', phone: '', email: '', address: '', city: '', notes: '' });
    toast({ title: `Customer ${created.name} added` });
  };

  const columns: ColumnDef<Customer, unknown>[] = [
    {
      accessorKey: 'name',
      header: 'Customer',
      cell: ({ row }) => (
        <div>
          <Link href={`/admin/customers/${row.original.id}`} className="font-semibold text-[#252923] hover:underline">
            {row.original.name}
          </Link>
          <p className="text-xs text-[#777D75]">{row.original.customerCode} · {row.original.phone}</p>
        </div>
      ),
    },
    {
      accessorKey: 'city',
      header: 'City / Property',
      cell: ({ row }) => (
        <div>
          <p className="text-xs font-medium">{row.original.city}</p>
          <p className="text-xs text-[#777D75]">{row.original.propertyType}</p>
        </div>
      ),
    },
    {
      accessorKey: 'projectRequirements',
      header: 'Requirements',
      cell: ({ row }) => <span className="text-xs">{row.original.projectRequirements}</span>,
    },
    {
      accessorKey: 'budget',
      header: 'Budget',
      cell: ({ row }) => <span className="font-medium">{formatINR(row.original.budget)}</span>,
    },
    {
      accessorKey: 'source',
      header: 'Source',
      cell: ({ row }) => <Badge tone="grey">{row.original.source}</Badge>,
    },
    {
      accessorKey: 'customerSince',
      header: 'Since',
      cell: ({ row }) => <span className="text-xs text-[#777D75]">{formatDate(row.original.customerSince)}</span>,
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <Link
            href={`/admin/customers/${row.original.id}`}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md hover:bg-[#E9EEE7]"
            aria-label={`View ${row.original.name}`}
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Button variant="ghost" size="icon" aria-label={`Archive ${row.original.name}`} onClick={() => setArchiveTarget(row.original)}>
            <Archive className="h-4 w-4 text-[#777D75]" aria-hidden="true" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customers"
        description="Manage verified client profiles, project history, quotations, payments, and site visits."
        actions={
          <Button onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" aria-hidden="true" /> Add Customer
          </Button>
        }
      />

      <DataTable data={tenantCustomers} columns={columns} searchPlaceholder="Search customer name, city, phone..." caption="Customer Directory" />

      <ModalDialog open={addOpen} onClose={() => setAddOpen(false)} title="Add New Customer" maxWidthClass="max-w-xl">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="nc-name">Full Name *</Label>
              <Input id="nc-name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="nc-phone">Phone *</Label>
              <Input id="nc-phone" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="nc-email">Email *</Label>
              <Input id="nc-email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="nc-city">City *</Label>
              <Input id="nc-city" required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            </div>
          </div>
          <div>
            <Label htmlFor="nc-addr">Site Address</Label>
            <Input id="nc-addr" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="nc-req">Project Requirements</Label>
              <Input id="nc-req" value={form.projectRequirements} onChange={(e) => setForm({ ...form, projectRequirements: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="nc-budget">Estimated Budget (INR)</Label>
              <Input id="nc-budget" type="number" value={form.budget} onChange={(e) => setForm({ ...form, budget: Number(e.target.value) })} />
            </div>
          </div>
          <div>
            <Label htmlFor="nc-notes">Notes</Label>
            <Textarea id="nc-notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button type="submit">Save Customer</Button>
          </div>
        </form>
      </ModalDialog>

      <ConfirmDialog
        open={Boolean(archiveTarget)}
        onClose={() => setArchiveTarget(null)}
        onConfirm={() => {
          if (archiveTarget) {
            deleteCustomer(archiveTarget.id);
            toast({ title: `${archiveTarget.name} archived` });
          }
        }}
        title="Archive Customer?"
        description={`Archive ${archiveTarget?.name}? Related quotations and projects remain preserved.`}
        confirmLabel="Archive"
      />
    </div>
  );
}
