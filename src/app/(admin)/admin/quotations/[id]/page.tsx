'use client';

import React from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Printer, CheckCircle2, XCircle, FolderKanban, Copy } from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';
import { formatDate, formatINR, formatINRDecimal } from '@/lib/formatters';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/common/ToastProvider';

export default function QuotationDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const {
    activeTenant,
    tenantQuotations,
    acceptQuotation,
    rejectQuotation,
    duplicateQuotation,
    convertQuotationToProject,
  } = useAppStore();
  const { toast } = useToast();

  const qt = tenantQuotations.find((q) => q.id === params.id) ?? tenantQuotations[0];
  const b = activeTenant.branding;

  if (!qt) {
    return (
      <div className="rounded-lg border border-[#E5E8E2] bg-white p-8 text-center text-sm text-[#777D75]">
        Quotation not found.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/admin/quotations" className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#777D75] hover:text-[#252923]">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Back to Quotations
          </Link>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-semibold text-[#252923]">{qt.quotationNumber}</h1>
            <Badge>{qt.status}</Badge>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Printer className="h-3.5 w-3.5" aria-hidden="true" /> Download PDF / Print
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              const copy = duplicateQuotation(qt.id);
              if (copy) {
                toast({ title: `Created revision ${copy.quotationNumber}` });
                router.push(`/admin/quotations/${copy.id}`);
              }
            }}
          >
            <Copy className="h-3.5 w-3.5" aria-hidden="true" /> Duplicate Revision
          </Button>
          {qt.status !== 'Accepted' ? (
            <>
              <Button
                size="sm"
                onClick={() => {
                  acceptQuotation(qt.id);
                  toast({ title: 'Quotation marked Accepted' });
                }}
              >
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Mark Accepted
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  rejectQuotation(qt.id, 'Client requested revision');
                  toast({ title: 'Quotation marked Rejected', variant: 'info' });
                }}
              >
                <XCircle className="h-3.5 w-3.5 text-red-600" aria-hidden="true" /> Reject
              </Button>
            </>
          ) : null}
          {qt.status === 'Accepted' && !qt.projectId ? (
            <Button
              variant="brand"
              size="sm"
              onClick={() => {
                const proj = convertQuotationToProject(qt.id);
                if (proj) {
                  toast({ title: `Project ${proj.projectCode} created!`, description: '40% advance invoice also generated.' });
                  router.push(`/admin/projects/${proj.id}`);
                }
              }}
            >
              <FolderKanban className="h-3.5 w-3.5" aria-hidden="true" /> Convert to Project
            </Button>
          ) : qt.projectId ? (
            <Link
              href={`/admin/projects/${qt.projectId}`}
              className="inline-flex h-8 items-center rounded-md bg-[#465747] px-3 text-xs font-medium text-white"
            >
              Open Project →
            </Link>
          ) : null}
        </div>
      </div>

      {/* Branded Printable Quotation Template */}
      <div className="print-only-surface mx-auto max-w-4xl rounded-xl border border-[#E5E8E2] bg-white p-8 shadow-xs sm:p-10">
        <div className="flex flex-wrap items-start justify-between gap-6 border-b border-[#E5E8E2] pb-6">
          <div className="flex items-center gap-3">
            <span
              className="flex h-12 w-12 items-center justify-center rounded-md text-base font-bold text-white"
              style={{ backgroundColor: b.primaryColor }}
            >
              {b.initials}
            </span>
            <div>
              <h2 className="font-editorial text-2xl font-semibold text-[#252923]">{b.companyName}</h2>
              <p className="text-xs text-[#777D75]">{b.address}</p>
              <p className="text-xs text-[#777D75]">{b.phone} · {b.email} · GSTIN: {b.gstNumber}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: b.accentColor }}>QUOTATION</p>
            <p className="text-lg font-semibold text-[#252923]">{qt.quotationNumber}</p>
            <p className="text-xs text-[#777D75]">Issued: {formatDate(qt.issueDate)}</p>
            <p className="text-xs text-[#777D75]">Valid Until: {formatDate(qt.expiryDate)}</p>
          </div>
        </div>

        <div className="my-6 grid gap-4 rounded-lg bg-[#FAF9F6] p-4 sm:grid-cols-2 text-xs">
          <div>
            <p className="font-semibold uppercase tracking-wider text-[#777D75]">Prepared For</p>
            <p className="mt-1 text-sm font-semibold text-[#252923]">{qt.customerName}</p>
            <p className="text-[#777D75]">{qt.customerAddress}</p>
            <p className="text-[#777D75]">{qt.customerPhone} · {qt.customerEmail}</p>
          </div>
          <div className="sm:text-right">
            <p className="font-semibold uppercase tracking-wider text-[#777D75]">Project Scope</p>
            <p className="mt-1 text-sm font-semibold text-[#252923]">{qt.projectTitle}</p>
            <p className="text-[#777D75]">Revision #{qt.version}</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E5E8E2] text-[11px] uppercase text-[#777D75]">
                <th className="py-2.5 pr-3">Room / Item</th>
                <th className="py-2.5 px-3">Specification</th>
                <th className="py-2.5 px-3 text-right">Qty</th>
                <th className="py-2.5 px-3 text-right">Rate</th>
                <th className="py-2.5 pl-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E8E2]">
              {qt.items.map((item) => (
                <tr key={item.id}>
                  <td className="py-3 pr-3 align-top">
                    <p className="font-semibold text-[#252923]">{item.name}</p>
                    <p className="text-[#777D75]">{item.room}</p>
                  </td>
                  <td className="py-3 px-3 align-top text-[#777D75]">
                    {item.description} {item.dimensions ? `(${item.dimensions})` : ''}
                  </td>
                  <td className="py-3 px-3 align-top text-right whitespace-nowrap">{item.quantity} {item.unit}</td>
                  <td className="py-3 px-3 align-top text-right whitespace-nowrap">
                    {formatINR(item.materialRate + item.labourRate)}
                  </td>
                  <td className="py-3 pl-3 align-top text-right font-semibold whitespace-nowrap">
                    {formatINRDecimal(item.lineTotal)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-6 flex justify-end">
          <div className="w-full max-w-xs space-y-2 border-t border-[#E5E8E2] pt-4 text-xs">
            <div className="flex justify-between"><span className="text-[#777D75]">Material & Labour Subtotal</span><span>{formatINRDecimal(qt.materialTotal + qt.labourTotal)}</span></div>
            <div className="flex justify-between"><span className="text-[#777D75]">Transport & Misc</span><span>{formatINRDecimal(qt.transportation + qt.miscellaneous)}</span></div>
            {qt.discountAmount > 0 ? (
              <div className="flex justify-between text-emerald-700"><span>Discount</span><span>- {formatINRDecimal(qt.discountAmount)}</span></div>
            ) : null}
            <div className="flex justify-between font-medium"><span>Taxable Value</span><span>{formatINRDecimal(qt.taxableAmount)}</span></div>
            {qt.cgstAmount > 0 ? <div className="flex justify-between text-[#777D75]"><span>CGST</span><span>{formatINRDecimal(qt.cgstAmount)}</span></div> : null}
            {qt.sgstAmount > 0 ? <div className="flex justify-between text-[#777D75]"><span>SGST</span><span>{formatINRDecimal(qt.sgstAmount)}</span></div> : null}
            {qt.igstAmount > 0 ? <div className="flex justify-between text-[#777D75]"><span>IGST</span><span>{formatINRDecimal(qt.igstAmount)}</span></div> : null}
            <div className="flex justify-between border-t border-[#E5E8E2] pt-2 text-base font-bold text-[#252923]">
              <span>Grand Total</span>
              <span>{formatINR(qt.grandTotal)}</span>
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-6 border-t border-[#E5E8E2] pt-6 text-xs text-[#777D75] sm:grid-cols-2">
          <div>
            <p className="mb-2 font-semibold uppercase tracking-wider text-[#252923]">Payment Schedule</p>
            <ul className="list-disc space-y-1 pl-4">
              {qt.paymentSchedule.map((p) => <li key={p}>{p}</li>)}
            </ul>
          </div>
          <div>
            <p className="mb-2 font-semibold uppercase tracking-wider text-[#252923]">Terms & Conditions</p>
            <ul className="list-disc space-y-1 pl-4">
              {qt.termsAndConditions.map((t) => <li key={t}>{t}</li>)}
            </ul>
          </div>
        </div>

        <p className="mt-6 border-t border-[#E5E8E2] pt-3 text-[11px] text-[#777D75]">{qt.taxConfig.disclaimer}</p>
      </div>
    </div>
  );
}
