'use client';

import React from 'react';
import { useActiveCustomer } from '@/features/customer-portal/useActiveCustomer';
import { formatDate, formatINR } from '@/lib/formatters';
import { Badge } from '@/components/ui/badge';

export default function CustomerPaymentsPage() {
  const { payments } = useActiveCustomer();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-editorial text-3xl font-semibold text-[#252923]">Payment History</h1>
        <p className="text-sm text-[#777D75]">Receipts recorded by the studio finance team.</p>
      </div>

      <div className="table-wrapper rounded-xl border border-[#E7E5DF] bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#FAF9F6] text-xs uppercase text-[#777D75]">
            <tr>
              <th className="border-b border-[#E7E5DF] px-4 py-3">Receipt #</th>
              <th className="border-b border-[#E7E5DF] px-4 py-3">Invoice</th>
              <th className="border-b border-[#E7E5DF] px-4 py-3">Date</th>
              <th className="border-b border-[#E7E5DF] px-4 py-3">Method & Ref</th>
              <th className="border-b border-[#E7E5DF] px-4 py-3 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E7E5DF]">
            {payments.length === 0 ? (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-sm text-[#777D75]">No payments recorded yet.</td></tr>
            ) : (
              payments.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3 font-semibold">{p.paymentCode}</td>
                  <td className="px-4 py-3 text-xs">{p.invoiceNumber}</td>
                  <td className="px-4 py-3 text-xs text-[#777D75]">{formatDate(p.paymentDate)}</td>
                  <td className="px-4 py-3">
                    <Badge tone="grey">{p.method}</Badge>
                    <span className="ml-2 font-mono text-[11px] text-[#777D75]">{p.referenceNumber}</span>
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-emerald-700">{formatINR(p.amount)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
