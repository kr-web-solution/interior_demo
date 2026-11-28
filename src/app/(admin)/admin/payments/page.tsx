'use client';

import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';
import { formatDate, formatINR } from '@/lib/formatters';
import type { PaymentMethod } from '@/types';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ModalDialog } from '@/components/ui/dialog';
import { Input, Label, Select } from '@/components/ui/input';
import { useToast } from '@/components/common/ToastProvider';

export default function PaymentsPage() {
  const { tenantPayments, tenantInvoices, createPayment } = useAppStore();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);

  const openInvoices = tenantInvoices.filter((i) => i.totalAmount > i.paidAmount);
  const [invoiceId, setInvoiceId] = useState(openInvoices[0]?.id ?? tenantInvoices[0]?.id ?? '');
  const [amount, setAmount] = useState(180000);
  const [method, setMethod] = useState<PaymentMethod>('UPI');
  const [reference, setReference] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const inv = tenantInvoices.find((i) => i.id === invoiceId);
    if (!inv) return;
    createPayment({
      customerId: inv.customerId,
      customerName: inv.customerName,
      projectId: inv.projectId,
      projectName: inv.projectName,
      invoiceId: inv.id,
      invoiceNumber: inv.invoiceNumber,
      amount: Number(amount),
      paymentDate: new Date().toISOString().slice(0, 10),
      method,
      referenceNumber: reference || `UPI-${Math.floor(100000 + Math.random() * 899999)}`,
    });
    setOpen(false);
    setReference('');
    toast({ title: `Payment of ${formatINR(amount)} recorded` });
  };

  const totalCollected = tenantPayments.reduce((s, p) => s + p.amount, 0);
  const totalOutstanding = tenantInvoices.reduce((s, i) => s + Math.max(0, i.totalAmount - i.paidAmount), 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payments Ledger"
        description="Track client receipts, advance milestones, and outstanding receivables."
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" aria-hidden="true" /> Record Payment
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-[#E5E8E2] bg-white p-5">
          <p className="text-xs text-[#777D75]">Total Payments Collected</p>
          <p className="mt-1 text-2xl font-semibold text-emerald-700">{formatINR(totalCollected)}</p>
        </div>
        <div className="rounded-lg border border-[#E5E8E2] bg-white p-5">
          <p className="text-xs text-[#777D75]">Outstanding Receivables</p>
          <p className="mt-1 text-2xl font-semibold text-amber-700">{formatINR(totalOutstanding)}</p>
        </div>
      </div>

      <div className="table-wrapper rounded-lg border border-[#E5E8E2] bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F8F9F6] text-xs uppercase text-[#777D75]">
            <tr>
              <th className="border-b border-[#E5E8E2] px-4 py-3">Receipt #</th>
              <th className="border-b border-[#E5E8E2] px-4 py-3">Customer & Project</th>
              <th className="border-b border-[#E5E8E2] px-4 py-3">Invoice</th>
              <th className="border-b border-[#E5E8E2] px-4 py-3">Date</th>
              <th className="border-b border-[#E5E8E2] px-4 py-3">Method & Ref</th>
              <th className="border-b border-[#E5E8E2] px-4 py-3 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E8E2]">
            {tenantPayments.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3 font-semibold">{p.paymentCode}</td>
                <td className="px-4 py-3">
                  <p className="font-medium">{p.customerName}</p>
                  <p className="text-xs text-[#777D75]">{p.projectName}</p>
                </td>
                <td className="px-4 py-3 text-xs">{p.invoiceNumber}</td>
                <td className="px-4 py-3 text-xs text-[#777D75]">{formatDate(p.paymentDate)}</td>
                <td className="px-4 py-3">
                  <Badge tone="grey">{p.method}</Badge>
                  <p className="mt-0.5 font-mono text-[11px] text-[#777D75]">{p.referenceNumber}</p>
                </td>
                <td className="px-4 py-3 text-right font-semibold text-emerald-700">{formatINR(p.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ModalDialog open={open} onClose={() => setOpen(false)} title="Record Simulated Customer Payment">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="pm-inv">Select Invoice</Label>
            <Select id="pm-inv" value={invoiceId} onChange={(e) => setInvoiceId(e.target.value)}>
              {tenantInvoices.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.invoiceNumber} · {i.customerName} (Due: {formatINR(Math.max(0, i.totalAmount - i.paidAmount))})
                </option>
              ))}
            </Select>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="pm-amt">Amount (INR) *</Label>
              <Input id="pm-amt" type="number" min={1} required value={amount} onChange={(e) => setAmount(Number(e.target.value))} />
            </div>
            <div>
              <Label htmlFor="pm-meth">Method</Label>
              <Select id="pm-meth" value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)}>
                <option value="UPI">UPI</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Card">Card</option>
                <option value="Cash">Cash</option>
                <option value="Other">Other</option>
              </Select>
            </div>
          </div>
          <div>
            <Label htmlFor="pm-ref">Reference Number</Label>
            <Input id="pm-ref" value={reference} onChange={(e) => setReference(e.target.value)} placeholder="NEFT / UPI Reference" />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Record Payment</Button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
