'use client';

import React from 'react';
import Link from 'next/link';
import { CheckCircle2, Clock, FileText, Palette, Receipt, ArrowRight } from 'lucide-react';
import { useActiveCustomer } from '@/features/customer-portal/useActiveCustomer';
import { formatDate, formatINR } from '@/lib/formatters';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { SmartImage } from '@/components/common/SmartImage';

export default function CustomerDashboardPage() {
  const { activeTenant, customer, projects, quotations, designs, invoices, siteVisits } = useActiveCustomer();

  if (!customer) {
    return (
      <div className="rounded-xl border border-[#E7E5DF] bg-white p-8 text-center">
        <p className="text-sm text-[#777D75]">No customer profile available in this tenant yet.</p>
        <Link href="/book-consultation" className="mt-3 inline-block text-sm font-medium text-[#303831] underline">
          Submit a Consultation Request
        </Link>
      </div>
    );
  }

  const activeProject = projects[0];
  const pendingDesigns = designs.filter((d) => d.status === 'Pending approval');
  const pendingQuotes = quotations.filter((q) => q.status === 'Sent' || q.status === 'Viewed');
  const outstandingAmount = invoices.reduce((s, i) => s + Math.max(0, i.totalAmount - i.paidAmount), 0);

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#E7E5DF] bg-white p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: activeTenant.branding.accentColor }}>
          Welcome back, {customer.name}
        </p>
        <h1 className="font-editorial mt-1.5 text-3xl font-semibold text-[#252923]">
          {activeProject ? activeProject.name : customer.projectRequirements}
        </h1>
        <p className="mt-1 text-sm text-[#777D75]">
          {customer.city} · {customer.propertyType} · Managed by {activeTenant.branding.companyName}
        </p>

        {activeProject ? (
          <div className="mt-5 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#303831]">Current Stage: {activeProject.stage}</span>
              <span className="font-semibold text-[#303831]">{activeProject.progressPercentage}% Complete</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#E6DED1]">
              <div className="h-full bg-[#303831] transition-all" style={{ width: `${activeProject.progressPercentage}%` }} />
            </div>
          </div>
        ) : (
          <p className="mt-4 rounded-md bg-[#F7F5F0] p-3 text-xs text-[#777D75]">
            Your quotation is currently being finalized or awaiting project kickoff. Review pending items below.
          </p>
        )}
      </div>

      {/* Action Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Link href="/customer/design-approvals" className="rounded-xl border border-[#E7E5DF] bg-white p-5 hover:border-[#B18C62]">
          <div className="flex items-center justify-between">
            <Palette className="h-5 w-5 text-[#B18C62]" aria-hidden="true" />
            <Badge tone={pendingDesigns.length > 0 ? 'amber' : 'green'}>{pendingDesigns.length} Pending</Badge>
          </div>
          <p className="mt-3 text-sm font-semibold">Design Approvals</p>
          <p className="text-xs text-[#777D75]">Review 3D concepts & request revisions</p>
        </Link>

        <Link href="/customer/quotations" className="rounded-xl border border-[#E7E5DF] bg-white p-5 hover:border-[#B18C62]">
          <div className="flex items-center justify-between">
            <FileText className="h-5 w-5 text-[#303831]" aria-hidden="true" />
            <Badge tone={pendingQuotes.length > 0 ? 'blue' : 'green'}>{quotations.length} Quotes</Badge>
          </div>
          <p className="mt-3 text-sm font-semibold">Quotations & BOQ</p>
          <p className="text-xs text-[#777D75]">Accept proposal or download PDF</p>
        </Link>

        <Link href="/customer/invoices" className="rounded-xl border border-[#E7E5DF] bg-white p-5 hover:border-[#B18C62]">
          <div className="flex items-center justify-between">
            <Receipt className="h-5 w-5 text-[#B18C62]" aria-hidden="true" />
            <Badge tone={outstandingAmount > 0 ? 'amber' : 'green'}>
              {outstandingAmount > 0 ? formatINR(outstandingAmount) : 'Settled'}
            </Badge>
          </div>
          <p className="mt-3 text-sm font-semibold">Invoices & Payments</p>
          <p className="text-xs text-[#777D75]">View milestone billing & receipts</p>
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>Project Milestones</CardTitle>
            {activeProject ? (
              <Link href={`/customer/projects/${activeProject.id}`} className="inline-flex items-center gap-1 text-xs font-medium text-[#303831] hover:underline">
                Full Project View <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : null}
          </CardHeader>
          <CardContent className="space-y-3">
            {activeProject ? (
              activeProject.milestones.map((m) => (
                <div key={m.id} className="flex items-center justify-between rounded-md border border-[#E7E5DF] px-3.5 py-2.5 text-xs">
                  <div className="flex items-center gap-2.5">
                    {m.status === 'Completed' ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                    ) : (
                      <Clock className="h-4 w-4 text-[#B18C62]" aria-hidden="true" />
                    )}
                    <div>
                      <p className="font-medium text-[#252923]">{m.title}</p>
                      <p className="text-[#777D75]">Target: {formatDate(m.dueDate)}</p>
                    </div>
                  </div>
                  <Badge>{m.status}</Badge>
                </div>
              ))
            ) : (
              <p className="text-sm text-[#777D75]">Milestones appear once your accepted quotation is converted into an active project.</p>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader><CardTitle>Latest Site Photos & Visits</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {activeProject && activeProject.photos.length > 0 ? (
              <div className="grid grid-cols-2 gap-2">
                {activeProject.photos.slice(0, 4).map((ph) => (
                  <div key={ph.id} className="overflow-hidden rounded border border-[#E7E5DF]">
                    <SmartImage src={ph.url} alt={ph.caption} aspectClass="aspect-[4/3]" />
                    <p className="truncate p-1.5 text-[11px] text-[#777D75]">{ph.caption}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#777D75]">Site photos will appear here as installation progresses.</p>
            )}
            <div className="border-t border-[#E7E5DF] pt-3">
              <p className="mb-2 text-xs font-semibold text-[#252923]">Upcoming Site Visits</p>
              {siteVisits.length === 0 ? (
                <p className="text-xs text-[#777D75]">No visits scheduled yet.</p>
              ) : (
                siteVisits.map((v) => (
                  <div key={v.id} className="flex items-center justify-between text-xs py-1">
                    <span>{formatDate(v.visitDate)} · {v.visitTime}</span>
                    <Badge>{v.status}</Badge>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
