'use client';

import React, { useState } from 'react';
import { Plus, FileCheck2 } from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';
import { formatDate, formatINR } from '@/lib/formatters';
import type { Expense } from '@/types';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ModalDialog } from '@/components/ui/dialog';
import { Input, Label, Select, Textarea } from '@/components/ui/input';
import { useToast } from '@/components/common/ToastProvider';

export default function ExpensesPage() {
  const { tenantExpenses, tenantProjects, createExpense } = useAppStore();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);

  const [form, setForm] = useState({
    category: 'Materials' as Expense['category'],
    projectId: tenantProjects[0]?.id ?? '',
    vendor: '',
    amount: 25000,
    date: '2026-11-28',
    description: '',
    receiptLabel: '',
  });

  const totalExpenses = tenantExpenses.reduce((s, e) => s + e.amount, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Expenses"
        description={`Track project materials, subcontractor payouts & studio overheads (${formatINR(totalExpenses)} recorded).`}
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" aria-hidden="true" /> Record Expense
          </Button>
        }
      />

      <div className="table-wrapper rounded-lg border border-[#E5E8E2] bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F8F9F6] text-xs uppercase text-[#777D75]">
            <tr>
              <th className="border-b border-[#E5E8E2] px-4 py-3">Date</th>
              <th className="border-b border-[#E5E8E2] px-4 py-3">Category</th>
              <th className="border-b border-[#E5E8E2] px-4 py-3">Vendor & Description</th>
              <th className="border-b border-[#E5E8E2] px-4 py-3">Project</th>
              <th className="border-b border-[#E5E8E2] px-4 py-3">Receipt</th>
              <th className="border-b border-[#E5E8E2] px-4 py-3 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E8E2]">
            {tenantExpenses.map((exp) => (
              <tr key={exp.id}>
                <td className="px-4 py-3 text-xs text-[#777D75]">{formatDate(exp.date)}</td>
                <td className="px-4 py-3"><Badge tone="grey">{exp.category}</Badge></td>
                <td className="px-4 py-3">
                  <p className="font-medium">{exp.vendor}</p>
                  <p className="text-xs text-[#777D75]">{exp.description}</p>
                </td>
                <td className="px-4 py-3 text-xs text-[#777D75]">{exp.projectName || 'Studio General'}</td>
                <td className="px-4 py-3 text-xs text-[#465747]">
                  {exp.receiptLabel ? (
                    <span className="inline-flex items-center gap-1"><FileCheck2 className="h-3.5 w-3.5" /> {exp.receiptLabel}</span>
                  ) : '—'}
                </td>
                <td className="px-4 py-3 text-right font-semibold">{formatINR(exp.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ModalDialog open={open} onClose={() => setOpen(false)} title="Record Expense">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const proj = tenantProjects.find((p) => p.id === form.projectId);
            createExpense({
              category: form.category,
              projectId: form.projectId || undefined,
              projectName: proj?.name,
              vendor: form.vendor,
              amount: Number(form.amount),
              date: form.date,
              description: form.description,
              receiptLabel: form.receiptLabel || 'Voucher-Demo.pdf',
            });
            setOpen(false);
            setForm({ ...form, vendor: '', description: '', receiptLabel: '' });
            toast({ title: 'Expense logged' });
          }}
          className="space-y-4"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="ex-cat">Category</Label>
              <Select id="ex-cat" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as Expense['category'] })}>
                <option value="Materials">Materials</option>
                <option value="Subcontractor Labour">Subcontractor Labour</option>
                <option value="Logistics">Logistics</option>
                <option value="Site Misc">Site Misc</option>
                <option value="Studio Overhead">Studio Overhead</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="ex-proj">Project</Label>
              <Select id="ex-proj" value={form.projectId} onChange={(e) => setForm({ ...form, projectId: e.target.value })}>
                <option value="">Studio Overhead</option>
                {tenantProjects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </Select>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="ex-vend">Vendor *</Label>
              <Input id="ex-vend" required value={form.vendor} onChange={(e) => setForm({ ...form, vendor: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="ex-amt">Amount (INR) *</Label>
              <Input id="ex-amt" type="number" min={1} required value={form.amount} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="ex-date">Date</Label>
              <Input id="ex-date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="ex-rec">Receipt Filename (Demo)</Label>
              <Input id="ex-rec" value={form.receiptLabel} onChange={(e) => setForm({ ...form, receiptLabel: e.target.value })} placeholder="Bill-102.pdf" />
            </div>
          </div>
          <div>
            <Label htmlFor="ex-desc">Description *</Label>
            <Textarea id="ex-desc" required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Save Expense</Button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
