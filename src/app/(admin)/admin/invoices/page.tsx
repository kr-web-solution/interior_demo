'use client';

import React, { useState } from 'react';
import { Plus, Printer, IndianRupee } from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';
import { formatDate, formatINR } from '@/lib/formatters';
import type { Invoice, PaymentMethod } from '@/types';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ModalDialog } from '@/components/ui/dialog';
import { Input, Label, Select } from '@/components/ui/input';
import { useToast } from '@/components/common/ToastProvider';

export default function InvoicesPage() {
  const { activeTenant, tenantInvoices, tenantProjects, tenantCustomers, createInvoice, createPayment } = useAppStore();
  const { toast } = useToast();

  const [createOpen, setCreateOpen] = useState(false);
  const [payInvoice, setPayInvoice] = useState<Invoice | null>(null);
  const [previewInv, setPreviewInv] = useState<Invoice | null>(null);

  const [invForm, setInvForm] = useState({
    projectId: tenantProjects[0]?.id ?? '',
    dueDate: '2026-12-10',
    subtotal: 150000,
    taxAmount: 27000,
    description: 'Milestone Stage Billing',
  });

  const [payAmount, setPayAmount] = useState(0);
  const [payMethod, setPayMethod] = useState<PaymentMethod>('Bank Transfer');
  const [payRef, setPayRef] = useState('');

  const handleCreateInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    const proj = tenantProjects.find((p) => p.id === invForm.projectId);
    const cust = tenantCustomers.find((c) => c.id === proj?.customerId) ?? tenantCustomers[0];
    createInvoice({
      customerId: cust?.id || '',
      customerName: proj?.customerName || cust?.name || 'Customer',
      projectId: proj?.id || '',
      projectName: proj?.name || 'Project',
      issueDate: new Date().toISOString().slice(0, 10),
      dueDate: invForm.dueDate,
      subtotal: Number(invForm.subtotal),
      taxAmount: Number(invForm.taxAmount),
      totalAmount: Number(invForm.subtotal) + Number(invForm.taxAmount),
      description: invForm.description,
    });
    setCreateOpen(false);
    toast({ title: 'Invoice created' });
  };

  const handleRecordPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payInvoice) return;
    createPayment({
      customerId: payInvoice.customerId,
      customerName: payInvoice.customerName,
      projectId: payInvoice.projectId,
      projectName: payInvoice.projectName,
      invoiceId: payInvoice.id,
      invoiceNumber: payInvoice.invoiceNumber,
      amount: Number(payAmount),
      paymentDate: new Date().toISOString().slice(0, 10),
      method: payMethod,
      referenceNumber: payRef || `DEMO-TX-${Math.floor(100000 + Math.random() * 899999)}`,
    });
    setPayInvoice(null);
    toast({ title: `Recorded ${formatINR(payAmount)} payment for ${payInvoice.invoiceNumber}` });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Invoices"
        description="Demonstration billing ledger supporting milestone invoices, partial payments & printable previews."
        actions={
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" aria-hidden="true" /> Create Invoice
          </Button>
        }
      />

      <p className="rounded-md border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-950">
        Demo Notice: This is a frontend business demonstration interface, not a certified GST e-invoicing or tax filing system.
      </p>

      <div className="table-wrapper rounded-lg border border-[#E5E8E2] bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F8F9F6] text-xs uppercase text-[#777D75]">
            <tr>
              <th className="border-b border-[#E5E8E2] px-4 py-3">Invoice #</th>
              <th className="border-b border-[#E5E8E2] px-4 py-3">Customer / Project</th>
              <th className="border-b border-[#E5E8E2] px-4 py-3">Due Date</th>
              <th className="border-b border-[#E5E8E2] px-4 py-3">Total</th>
              <th className="border-b border-[#E5E8E2] px-4 py-3">Paid</th>
              <th className="border-b border-[#E5E8E2] px-4 py-3">Balance</th>
              <th className="border-b border-[#E5E8E2] px-4 py-3">Status</th>
              <th className="border-b border-[#E5E8E2] px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E8E2]">
            {tenantInvoices.map((inv) => {
              const balance = Math.max(0, inv.totalAmount - inv.paidAmount);
              return (
                <tr key={inv.id}>
                  <td className="px-4 py-3 font-semibold">{inv.invoiceNumber}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium">{inv.customerName}</p>
                    <p className="text-xs text-[#777D75]">{inv.projectName}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#777D75]">{formatDate(inv.dueDate)}</td>
                  <td className="px-4 py-3 font-medium">{formatINR(inv.totalAmount)}</td>
                  <td className="px-4 py-3 text-emerald-700 font-medium">{formatINR(inv.paidAmount)}</td>
                  <td className="px-4 py-3 font-semibold text-amber-700">{formatINR(balance)}</td>
                  <td className="px-4 py-3"><Badge>{inv.status}</Badge></td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <div className="inline-flex gap-1">
                      <Button variant="outline" size="sm" onClick={() => setPreviewInv(inv)}>
                        <Printer className="h-3.5 w-3.5" aria-hidden="true" /> Preview
                      </Button>
                      {balance > 0 ? (
                        <Button
                          size="sm"
                          onClick={() => {
                            setPayInvoice(inv);
                            setPayAmount(balance);
                            setPayRef('');
                          }}
                        >
                          <IndianRupee className="h-3.5 w-3.5" aria-hidden="true" /> Record Payment
                        </Button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <ModalDialog open={createOpen} onClose={() => setCreateOpen(false)} title="Create Milestone Invoice">
        <form onSubmit={handleCreateInvoice} className="space-y-4">
          <div>
            <Label htmlFor="ci-proj">Project</Label>
            <Select id="ci-proj" value={invForm.projectId} onChange={(e) => setInvForm({ ...invForm, projectId: e.target.value })}>
              {tenantProjects.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.customerName})</option>)}
            </Select>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="ci-sub">Taxable Subtotal (₹)</Label>
              <Input id="ci-sub" type="number" value={invForm.subtotal} onChange={(e) => setInvForm({ ...invForm, subtotal: Number(e.target.value) })} />
            </div>
            <div>
              <Label htmlFor="ci-tax">Tax Amount (₹)</Label>
              <Input id="ci-tax" type="number" value={invForm.taxAmount} onChange={(e) => setInvForm({ ...invForm, taxAmount: Number(e.target.value) })} />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="ci-due">Due Date</Label>
              <Input id="ci-due" type="date" value={invForm.dueDate} onChange={(e) => setInvForm({ ...invForm, dueDate: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="ci-desc">Description</Label>
              <Input id="ci-desc" value={invForm.description} onChange={(e) => setInvForm({ ...invForm, description: e.target.value })} />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button type="submit">Create Invoice</Button>
          </div>
        </form>
      </ModalDialog>

      <ModalDialog
        open={Boolean(payInvoice)}
        onClose={() => setPayInvoice(null)}
        title={`Record Simulated Payment · ${payInvoice?.invoiceNumber ?? ''}`}
        description="Supports full or partial payments; updates outstanding balance across Admin & Client Portal."
      >
        <form onSubmit={handleRecordPayment} className="space-y-4">
          <div>
            <Label htmlFor="rp-amt">Amount Received (INR) *</Label>
            <Input id="rp-amt" type="number" min={1} required value={payAmount} onChange={(e) => setPayAmount(Number(e.target.value))} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="rp-meth">Payment Method</Label>
              <Select id="rp-meth" value={payMethod} onChange={(e) => setPayMethod(e.target.value as PaymentMethod)}>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="UPI">UPI</option>
                <option value="Card">Card</option>
                <option value="Cash">Cash</option>
                <option value="Other">Other</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="rp-ref">Reference Number</Label>
              <Input id="rp-ref" value={payRef} onChange={(e) => setPayRef(e.target.value)} placeholder="UTR / UPI Ref" />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setPayInvoice(null)}>Cancel</Button>
            <Button type="submit">Save Payment Receipt</Button>
          </div>
        </form>
      </ModalDialog>

      <ModalDialog open={Boolean(previewInv)} onClose={() => setPreviewInv(null)} title="Invoice Preview" maxWidthClass="max-w-2xl">
        {previewInv ? (
          <div className="space-y-4 text-sm">
            <div className="flex justify-between border-b border-[#E5E8E2] pb-4">
              <div>
                <p className="text-lg font-semibold">{activeTenant.branding.companyName}</p>
                <p className="text-xs text-[#777D75]">{activeTenant.branding.address}</p>
                <p className="text-xs text-[#777D75]">GSTIN: {activeTenant.branding.gstNumber}</p>
              </div>
              <div className="text-right">
                <p className="font-semibold">{previewInv.invoiceNumber}</p>
                <p className="text-xs text-[#777D75]">Issued: {formatDate(previewInv.issueDate)}</p>
                <p className="text-xs text-[#777D75]">Due: {formatDate(previewInv.dueDate)}</p>
              </div>
            </div>
            <div>
              <p className="text-xs text-[#777D75]">Billed To</p>
              <p className="font-semibold">{previewInv.customerName}</p>
              <p className="text-xs text-[#777D75]">{previewInv.projectName} — {previewInv.description}</p>
            </div>
            <div className="space-y-1.5 border-t border-[#E5E8E2] pt-3 text-xs">
              <div className="flex justify-between"><span>Subtotal</span><span>{formatINR(previewInv.subtotal)}</span></div>
              <div className="flex justify-between"><span>Estimated Tax</span><span>{formatINR(previewInv.taxAmount)}</span></div>
              <div className="flex justify-between font-semibold text-sm pt-1 border-t border-[#E5E8E2]"><span>Total</span><span>{formatINR(previewInv.totalAmount)}</span></div>
              <div className="flex justify-between text-emerald-700"><span>Paid</span><span>{formatINR(previewInv.paidAmount)}</span></div>
              <div className="flex justify-between font-semibold text-amber-700"><span>Balance Due</span><span>{formatINR(Math.max(0, previewInv.totalAmount - previewInv.paidAmount))}</span></div>
            </div>
            <div className="no-print flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setPreviewInv(null)}>Close</Button>
              <Button onClick={() => window.print()}><Printer className="h-4 w-4" /> Print / Save PDF</Button>
            </div>
          </div>
        ) : null}
      </ModalDialog>
    </div>
  );
}
