'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Calculator, CalendarClock, UserCheck } from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';
import { formatDate, formatINR } from '@/lib/formatters';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ModalDialog } from '@/components/ui/dialog';
import { Input, Label, Textarea } from '@/components/ui/input';
import { useToast } from '@/components/common/ToastProvider';

const TABS = [
  'Overview',
  'Projects',
  'Quotations',
  'Invoices',
  'Payments',
  'Site visits',
  'Documents',
  'Activity history',
] as const;

export default function CustomerProfilePage() {
  const params = useParams<{ id: string }>();
  const {
    tenantCustomers,
    tenantProjects,
    tenantQuotations,
    tenantInvoices,
    tenantPayments,
    tenantSiteVisits,
    tenantLeads,
    updateCustomer,
    loginAsCustomer,
  } = useAppStore();
  const { toast } = useToast();

  const customer = tenantCustomers.find((c) => c.id === params.id) ?? tenantCustomers[0];
  const [tab, setTab] = useState<(typeof TABS)[number]>('Overview');
  const [editOpen, setEditOpen] = useState(false);
  const [notesEdit, setNotesEdit] = useState(customer?.notes ?? '');
  const [addressEdit, setAddressEdit] = useState(customer?.address ?? '');

  if (!customer) {
    return (
      <div className="rounded-lg border border-[#E5E8E2] bg-white p-8 text-center text-sm text-[#777D75]">
        Customer not found. <Link href="/admin/customers" className="text-[#465747] underline">Back to Customers</Link>
      </div>
    );
  }

  const projects = tenantProjects.filter((p) => p.customerId === customer.id);
  const quotations = tenantQuotations.filter((q) => q.customerId === customer.id);
  const invoices = tenantInvoices.filter((i) => i.customerId === customer.id);
  const payments = tenantPayments.filter((p) => p.customerId === customer.id);
  const visits = tenantSiteVisits.filter((v) => v.customerId === customer.id);
  const originLead = tenantLeads.find((l) => l.id === customer.originLeadId || l.convertedCustomerId === customer.id);
  const docs = projects.flatMap((p) => p.documents);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link href="/admin/customers" className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#777D75] hover:text-[#252923]">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Back to Customers
          </Link>
          <h1 className="text-xl font-semibold text-[#252923]">{customer.name}</h1>
          <p className="text-xs text-[#777D75]">
            {customer.customerCode} · {customer.city} · Customer since {formatDate(customer.customerSince)}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href={`/admin/site-visits?customerId=${customer.id}`}
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#E5E8E2] bg-white px-3 text-xs font-medium hover:bg-[#F5F6F3]"
          >
            <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" /> Schedule Site Visit
          </Link>
          <Link
            href={`/admin/boq?customerId=${customer.id}`}
            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#465747] px-3 text-xs font-medium text-white hover:bg-[#384739]"
          >
            <Calculator className="h-3.5 w-3.5" aria-hidden="true" /> Build BOQ
          </Link>
          <Link
            href="/customer/dashboard"
            onClick={() => loginAsCustomer(customer.id)}
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#E5E8E2] bg-white px-3 text-xs font-medium hover:bg-[#F5F6F3]"
          >
            <UserCheck className="h-3.5 w-3.5" aria-hidden="true" /> Preview Portal as Client
          </Link>
        </div>
      </div>

      {/* 8-Tab Bar */}
      <div role="tablist" aria-label="Customer profile sections" className="flex gap-1 overflow-x-auto border-b border-[#E5E8E2] pb-px">
        {TABS.map((t) => (
          <button
            key={t}
            role="tab"
            type="button"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`shrink-0 border-b-2 px-3.5 py-2.5 text-xs font-medium transition-colors ${
              tab === t
                ? 'border-[#465747] text-[#303831]'
                : 'border-transparent text-[#777D75] hover:text-[#252923]'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'Overview' ? (
        <div className="grid gap-5 md:grid-cols-2">
          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle>Client Details</CardTitle>
              <Button variant="outline" size="sm" onClick={() => { setAddressEdit(customer.address); setNotesEdit(customer.notes); setEditOpen(true); }}>
                Edit
              </Button>
            </CardHeader>
            <CardContent className="space-y-2.5 text-sm">
              <p><span className="text-[#777D75]">Phone:</span> {customer.phone}</p>
              <p><span className="text-[#777D75]">Email:</span> {customer.email}</p>
              <p><span className="text-[#777D75]">Address:</span> {customer.address}, {customer.city}</p>
              <p><span className="text-[#777D75]">Property Type:</span> {customer.propertyType}</p>
              <p><span className="text-[#777D75]">Requirements:</span> {customer.projectRequirements}</p>
              <p><span className="text-[#777D75]">Budget:</span> <strong>{formatINR(customer.budget)}</strong></p>
              <p><span className="text-[#777D75]">Notes:</span> {customer.notes || '—'}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Account Summary</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-2 gap-4 text-sm">
              <div className="rounded-md bg-[#F5F6F3] p-3">
                <p className="text-xs text-[#777D75]">Projects</p>
                <p className="mt-1 text-xl font-semibold">{projects.length}</p>
              </div>
              <div className="rounded-md bg-[#F5F6F3] p-3">
                <p className="text-xs text-[#777D75]">Quotations</p>
                <p className="mt-1 text-xl font-semibold">{quotations.length}</p>
              </div>
              <div className="rounded-md bg-[#F5F6F3] p-3">
                <p className="text-xs text-[#777D75]">Total Paid</p>
                <p className="mt-1 text-xl font-semibold text-emerald-700">{formatINR(payments.reduce((s, p) => s + p.amount, 0))}</p>
              </div>
              <div className="rounded-md bg-[#F5F6F3] p-3">
                <p className="text-xs text-[#777D75]">Site Visits</p>
                <p className="mt-1 text-xl font-semibold">{visits.length}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : null}

      {tab === 'Projects' ? (
        <div className="grid gap-4 md:grid-cols-2">
          {projects.length === 0 ? <p className="text-sm text-[#777D75]">No projects created yet.</p> : projects.map((p) => (
            <Link key={p.id} href={`/admin/projects/${p.id}`} className="rounded-lg border border-[#E5E8E2] bg-white p-5 hover:border-[#465747]">
              <div className="flex items-center justify-between">
                <p className="font-semibold">{p.name}</p>
                <Badge>{p.stage}</Badge>
              </div>
              <p className="mt-1 text-xs text-[#777D75]">{p.projectCode} · {formatINR(p.contractValue)}</p>
              <p className="mt-3 text-xs font-medium text-[#465747]">Progress: {p.progressPercentage}%</p>
            </Link>
          ))}
        </div>
      ) : null}

      {tab === 'Quotations' ? (
        <div className="space-y-3">
          {quotations.length === 0 ? <p className="text-sm text-[#777D75]">No quotations issued yet.</p> : quotations.map((q) => (
            <Link key={q.id} href={`/admin/quotations/${q.id}`} className="flex items-center justify-between rounded-lg border border-[#E5E8E2] bg-white p-4 hover:border-[#465747]">
              <div>
                <p className="font-semibold text-sm">{q.quotationNumber} · {q.projectTitle}</p>
                <p className="text-xs text-[#777D75]">Issued {formatDate(q.issueDate)}</p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-sm">{formatINR(q.grandTotal)}</p>
                <Badge>{q.status}</Badge>
              </div>
            </Link>
          ))}
        </div>
      ) : null}

      {tab === 'Invoices' ? (
        <div className="space-y-3">
          {invoices.length === 0 ? <p className="text-sm text-[#777D75]">No invoices raised yet.</p> : invoices.map((inv) => (
            <div key={inv.id} className="flex items-center justify-between rounded-lg border border-[#E5E8E2] bg-white p-4">
              <div>
                <p className="text-sm font-semibold">{inv.invoiceNumber} · {inv.description}</p>
                <p className="text-xs text-[#777D75]">Due {formatDate(inv.dueDate)}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold">{formatINR(inv.totalAmount)}</p>
                <Badge>{inv.status}</Badge>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {tab === 'Payments' ? (
        <div className="space-y-3">
          {payments.length === 0 ? <p className="text-sm text-[#777D75]">No payments recorded yet.</p> : payments.map((p) => (
            <div key={p.id} className="flex items-center justify-between rounded-lg border border-[#E5E8E2] bg-white p-4">
              <div>
                <p className="text-sm font-semibold">{p.paymentCode} · {p.method}</p>
                <p className="text-xs text-[#777D75]">{formatDate(p.paymentDate)} · Ref: {p.referenceNumber}</p>
              </div>
              <p className="text-sm font-semibold text-emerald-700">{formatINR(p.amount)}</p>
            </div>
          ))}
        </div>
      ) : null}

      {tab === 'Site visits' ? (
        <div className="space-y-3">
          {visits.length === 0 ? <p className="text-sm text-[#777D75]">No site visits logged yet.</p> : visits.map((v) => (
            <div key={v.id} className="rounded-lg border border-[#E5E8E2] bg-white p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold">{v.purpose}</p>
                <Badge>{v.status}</Badge>
              </div>
              <p className="mt-1 text-xs text-[#777D75]">{formatDate(v.visitDate)} at {v.visitTime} · {v.siteLocation}</p>
              {v.reportSummary ? <p className="mt-2 text-xs text-[#252923]">Report: {v.reportSummary}</p> : null}
            </div>
          ))}
        </div>
      ) : null}

      {tab === 'Documents' ? (
        <div className="space-y-2">
          {docs.length === 0 ? <p className="text-sm text-[#777D75]">No project documents uploaded yet.</p> : docs.map((d) => (
            <div key={d.id} className="flex items-center justify-between rounded-lg border border-[#E5E8E2] bg-white p-4 text-sm">
              <span>{d.name}</span>
              <span className="text-xs text-[#777D75]">{d.type} · {d.size}</span>
            </div>
          ))}
        </div>
      ) : null}

      {tab === 'Activity history' ? (
        <Card>
          <CardContent>
            {originLead ? (
              <ul className="space-y-3 border-l-2 border-[#E5E8E2] pl-4">
                {originLead.activities.map((a) => (
                  <li key={a.id} className="text-xs">
                    <p className="font-medium text-[#252923]">{a.action}</p>
                    <p className="text-[#777D75]">{a.actor} · {formatDate(a.date)}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-[#777D75]">Customer created directly on {formatDate(customer.customerSince)}.</p>
            )}
          </CardContent>
        </Card>
      ) : null}

      <ModalDialog open={editOpen} onClose={() => setEditOpen(false)} title={`Edit ${customer.name}`}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateCustomer(customer.id, { address: addressEdit, notes: notesEdit });
            setEditOpen(false);
            toast({ title: 'Customer profile updated' });
          }}
          className="space-y-4"
        >
          <div>
            <Label htmlFor="ec-addr">Site Address</Label>
            <Input id="ec-addr" value={addressEdit} onChange={(e) => setAddressEdit(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="ec-notes">Notes</Label>
            <Textarea id="ec-notes" value={notesEdit} onChange={(e) => setNotesEdit(e.target.value)} />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button type="submit">Save Changes</Button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
