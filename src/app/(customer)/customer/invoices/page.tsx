'use client';

import React from 'react';
import { Printer } from 'lucide-react';
import { useActiveCustomer } from '@/features/customer-portal/useActiveCustomer';
import { formatDate, formatINR } from '@/lib/formatters';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export default function CustomerInvoicesPage() {
  const { invoices } = useActiveCustomer();

  const totalBilled = invoices.reduce((s, i) => s + i.totalAmount, 0);
  const totalPaid = invoices.reduce((s, i) => s + i.paidAmount, 0);
  const balance = Math.max(0, totalBilled - totalPaid);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-editorial text-3xl font-semibold text-[#252923]">Invoices & Balance</h1>
          <p className="text-sm text-[#777D75]">Stage-wise billing statements and remaining balance.</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => window.print()}>
          <Printer className="h-3.5 w-3.5" aria-hidden="true" /> Print Statement
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#E7E5DF] bg-white p-5">
          <p className="text-xs text-[#777D75]">Total Invoiced</p>
          <p className="mt-1 text-2xl font-semibold">{formatINR(totalBilled)}</p>
        </div>
        <div className="rounded-xl border border-[#E7E5DF] bg-white p-5">
          <p className="text-xs text-[#777D75]">Total Paid</p>
          <p className="mt-1 text-2xl font-semibold text-emerald-700">{formatINR(totalPaid)}</p>
        </div>
        <div className="rounded-xl border border-[#E7E5DF] bg-white p-5">
          <p className="text-xs text-[#777D75]">Outstanding Balance</p>
          <p className="mt-1 text-2xl font-semibold text-amber-700">{formatINR(balance)}</p>
        </div>
      </div>

      <div className="table-wrapper rounded-xl border border-[#E7E5DF] bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#FAF9F6] text-xs uppercase text-[#777D75]">
            <tr>
              <th className="border-b border-[#E7E5DF] px-4 py-3">Invoice #</th>
              <th className="border-b border-[#E7E5DF] px-4 py-3">Description</th>
              <th className="border-b border-[#E7E5DF] px-4 py-3">Due Date</th>
              <th className="border-b border-[#E7E5DF] px-4 py-3">Total</th>
              <th className="border-b border-[#E7E5DF] px-4 py-3">Paid</th>
              <th className="border-b border-[#E7E5DF] px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E7E5DF]">
            {invoices.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-sm text-[#777D75]">No invoices raised yet.</td></tr>
            ) : (
              invoices.map((inv) => (
                <tr key={inv.id}>
                  <td className="px-4 py-3 font-semibold">{inv.invoiceNumber}</td>
                  <td className="px-4 py-3 text-xs">{inv.description}</td>
                  <td className="px-4 py-3 text-xs text-[#777D75]">{formatDate(inv.dueDate)}</td>
                  <td className="px-4 py-3 font-medium">{formatINR(inv.totalAmount)}</td>
                  <td className="px-4 py-3 text-emerald-700">{formatINR(inv.paidAmount)}</td>
                  <td className="px-4 py-3"><Badge>{inv.status}</Badge></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
