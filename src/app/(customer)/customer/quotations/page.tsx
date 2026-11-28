'use client';

import React from 'react';
import { CheckCircle2, XCircle, Printer } from 'lucide-react';
import { useActiveCustomer } from '@/features/customer-portal/useActiveCustomer';
import { formatDate, formatINR, formatINRDecimal } from '@/lib/formatters';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/common/ToastProvider';

export default function CustomerQuotationsPage() {
  const { quotations, acceptQuotation, rejectQuotation } = useActiveCustomer();
  const { toast } = useToast();

  return (
    <div className="space-y-6">
      <div className="no-print">
        <h1 className="font-editorial text-3xl font-semibold text-[#252923]">My Quotations</h1>
        <p className="text-sm text-[#777D75]">Review itemized BOQ proposals, accept to initiate execution, or download PDF.</p>
      </div>

      {quotations.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#E7E5DF] bg-white p-10 text-center text-sm text-[#777D75]">
          No quotations shared yet.
        </div>
      ) : (
        <div className="space-y-6">
          {quotations.map((qt) => (
            <div key={qt.id} className="print-only-surface rounded-xl border border-[#E7E5DF] bg-white p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E7E5DF] pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-editorial text-2xl font-semibold">{qt.quotationNumber}</h2>
                    <Badge>{qt.status}</Badge>
                  </div>
                  <p className="text-xs text-[#777D75]">
                    {qt.projectTitle} · Issued {formatDate(qt.issueDate)} · Valid until {formatDate(qt.expiryDate)}
                  </p>
                </div>

                <div className="no-print flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" onClick={() => window.print()}>
                    <Printer className="h-3.5 w-3.5" aria-hidden="true" /> Download PDF
                  </Button>
                  {qt.status !== 'Accepted' ? (
                    <>
                      <Button
                        size="sm"
                        onClick={() => {
                          acceptQuotation(qt.id);
                          toast({
                            title: `Quotation ${qt.quotationNumber} accepted!`,
                            description: 'Studio team notified to convert into active project.',
                          });
                        }}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Accept Quotation
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          rejectQuotation(qt.id, 'Client requested pricing revision');
                          toast({ title: 'Quotation rejected', variant: 'info' });
                        }}
                      >
                        <XCircle className="h-3.5 w-3.5 text-red-600" aria-hidden="true" /> Reject
                      </Button>
                    </>
                  ) : null}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FAF9F6] text-[11px] uppercase text-[#777D75]">
                    <tr>
                      <th className="px-3 py-2">Room / Item</th>
                      <th className="px-3 py-2">Description</th>
                      <th className="px-3 py-2 text-right">Qty</th>
                      <th className="px-3 py-2 text-right">Line Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E7E5DF]">
                    {qt.items.map((it) => (
                      <tr key={it.id}>
                        <td className="px-3 py-2.5 font-medium">{it.name} <span className="text-[#777D75]">({it.room})</span></td>
                        <td className="px-3 py-2.5 text-[#777D75]">{it.description}</td>
                        <td className="px-3 py-2.5 text-right">{it.quantity} {it.unit}</td>
                        <td className="px-3 py-2.5 text-right font-semibold">{formatINRDecimal(it.lineTotal)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-col justify-between gap-4 border-t border-[#E7E5DF] pt-4 sm:flex-row sm:items-end">
                <div className="text-xs text-[#777D75]">
                  <p className="font-semibold text-[#252923]">Payment Milestones</p>
                  <ul className="mt-1 list-disc pl-4 space-y-0.5">
                    {qt.paymentSchedule.map((s) => <li key={s}>{s}</li>)}
                  </ul>
                </div>
                <div className="text-right">
                  <p className="text-xs text-[#777D75]">Grand Total (Incl. Configured Tax)</p>
                  <p className="font-editorial text-2xl font-semibold text-[#303831]">{formatINR(qt.grandTotal)}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
