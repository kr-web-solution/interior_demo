'use client';

import React, { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Calendar, List, Plus, CheckCircle2 } from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';
import { formatDate } from '@/lib/formatters';
import type { SiteVisit, SiteVisitStatus } from '@/types';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ModalDialog, SlideDrawer } from '@/components/ui/dialog';
import { Input, Label, Select, Textarea } from '@/components/ui/input';
import { SmartImage } from '@/components/common/SmartImage';
import { useToast } from '@/components/common/ToastProvider';

function SiteVisitsInner() {
  const searchParams = useSearchParams();
  const preselectedCustomerId = searchParams.get('customerId') || '';

  const {
    tenantSiteVisits,
    tenantCustomers,
    tenantEmployees,
    createSiteVisit,
    updateSiteVisit,
    completeSiteVisit,
  } = useAppStore();
  const { toast } = useToast();

  const [view, setView] = useState<'list' | 'calendar'>('list');
  const [addOpen, setAddOpen] = useState(Boolean(preselectedCustomerId));
  const [activeVisit, setActiveVisit] = useState<SiteVisit | null>(null);
  const [reportText, setReportText] = useState('');
  const [measNotes, setMeasNotes] = useState('');

  const [form, setForm] = useState({
    customerId: preselectedCustomerId || tenantCustomers[0]?.id || '',
    assignedDesignerId: tenantEmployees.find((e) => e.role === 'designer')?.id || tenantEmployees[0]?.id || '',
    visitDate: '2026-12-03',
    visitTime: '11:00 AM',
    siteLocation: tenantCustomers.find((c) => c.id === preselectedCustomerId)?.address || '',
    purpose: 'Laser Site Measurement & Material Review',
    measurementNotes: '',
    followUpNotes: '',
  });

  const handleSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    const cust = tenantCustomers.find((c) => c.id === form.customerId);
    const created = createSiteVisit({
      customerId: form.customerId,
      customerName: cust?.name || 'Customer',
      assignedDesignerId: form.assignedDesignerId,
      visitDate: form.visitDate,
      visitTime: form.visitTime,
      siteLocation: form.siteLocation || cust?.address || cust?.city || 'Site Location',
      status: 'Scheduled',
      purpose: form.purpose,
      measurementNotes: form.measurementNotes,
      followUpNotes: form.followUpNotes,
      photos: ['/images/site-before.jpg'],
    });
    setAddOpen(false);
    toast({ title: `Site visit scheduled for ${created.customerName}` });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Site Visit Management"
        description="Schedule designer & engineer site visits, capture measurement notes, and log completion reports."
        actions={
          <>
            <div className="flex rounded-md border border-[#E5E8E2] bg-white p-0.5">
              <button
                type="button"
                onClick={() => setView('list')}
                className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium ${view === 'list' ? 'bg-[#E9EEE7] text-[#303831]' : 'text-[#777D75]'}`}
              >
                <List className="h-3.5 w-3.5" aria-hidden="true" /> List
              </button>
              <button
                type="button"
                onClick={() => setView('calendar')}
                className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium ${view === 'calendar' ? 'bg-[#E9EEE7] text-[#303831]' : 'text-[#777D75]'}`}
              >
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" /> Calendar Agenda
              </button>
            </div>
            <Button onClick={() => setAddOpen(true)}>
              <Plus className="h-4 w-4" aria-hidden="true" /> Schedule Site Visit
            </Button>
          </>
        }
      />

      {view === 'list' ? (
        <div className="grid gap-4 md:grid-cols-2">
          {tenantSiteVisits.map((sv) => {
            const designer = tenantEmployees.find((e) => e.id === sv.assignedDesignerId);
            return (
              <div key={sv.id} className="rounded-lg border border-[#E5E8E2] bg-white p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-semibold text-[#252923]">{sv.customerName}</h2>
                    <p className="text-xs text-[#777D75]">{sv.purpose}</p>
                  </div>
                  <Badge>{sv.status}</Badge>
                </div>
                <div className="text-xs text-[#777D75] space-y-1">
                  <p><strong className="text-[#252923]">When:</strong> {formatDate(sv.visitDate)} · {sv.visitTime}</p>
                  <p><strong className="text-[#252923]">Where:</strong> {sv.siteLocation}</p>
                  <p><strong className="text-[#252923]">Designer:</strong> {designer?.name ?? 'Assigned Designer'}</p>
                </div>
                {sv.reportSummary ? (
                  <p className="rounded bg-[#F5F6F3] p-2.5 text-xs text-[#252923]">
                    <strong>Visit Report:</strong> {sv.reportSummary}
                  </p>
                ) : null}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E8E2] pt-3">
                  <Select
                    aria-label={`Status for ${sv.customerName}`}
                    value={sv.status}
                    onChange={(e) => {
                      updateSiteVisit(sv.id, { status: e.target.value as SiteVisitStatus });
                      toast({ title: 'Visit status updated' });
                    }}
                    className="h-8 w-36 text-xs"
                  >
                    <option value="Scheduled">Scheduled</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Completed">Completed</option>
                    <option value="Rescheduled">Rescheduled</option>
                    <option value="Cancelled">Cancelled</option>
                  </Select>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setActiveVisit(sv);
                      setReportText(sv.reportSummary || '');
                      setMeasNotes(sv.measurementNotes || '');
                    }}
                  >
                    Open Report Drawer
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-lg border border-[#E5E8E2] bg-white p-5 space-y-4">
          <h2 className="text-sm font-semibold">Upcoming Site Visit Schedule</h2>
          <div className="divide-y divide-[#E5E8E2]">
            {[...tenantSiteVisits]
              .sort((a, b) => a.visitDate.localeCompare(b.visitDate))
              .map((sv) => (
                <div key={sv.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div className="flex items-center gap-4">
                    <div className="w-24 rounded bg-[#E9EEE7] px-2.5 py-1.5 text-center">
                      <p className="text-xs font-semibold text-[#303831]">{formatDate(sv.visitDate)}</p>
                      <p className="text-[11px] text-[#777D75]">{sv.visitTime}</p>
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{sv.customerName}</p>
                      <p className="text-xs text-[#777D75]">{sv.purpose} · {sv.siteLocation}</p>
                    </div>
                  </div>
                  <Badge>{sv.status}</Badge>
                </div>
              ))}
          </div>
        </div>
      )}

      <ModalDialog open={addOpen} onClose={() => setAddOpen(false)} title="Schedule Site Visit">
        <form onSubmit={handleSchedule} className="space-y-4">
          <div>
            <Label htmlFor="sv-cust">Select Customer *</Label>
            <Select
              id="sv-cust"
              value={form.customerId}
              onChange={(e) => {
                const c = tenantCustomers.find((x) => x.id === e.target.value);
                setForm({ ...form, customerId: e.target.value, siteLocation: c?.address || c?.city || '' });
              }}
            >
              {tenantCustomers.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.city})</option>)}
            </Select>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="sv-date">Date *</Label>
              <Input id="sv-date" type="date" required value={form.visitDate} onChange={(e) => setForm({ ...form, visitDate: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="sv-time">Time *</Label>
              <Input id="sv-time" required value={form.visitTime} onChange={(e) => setForm({ ...form, visitTime: e.target.value })} />
            </div>
          </div>
          <div>
            <Label htmlFor="sv-des">Assign Designer / Engineer</Label>
            <Select id="sv-des" value={form.assignedDesignerId} onChange={(e) => setForm({ ...form, assignedDesignerId: e.target.value })}>
              {tenantEmployees.map((emp) => <option key={emp.id} value={emp.id}>{emp.name}</option>)}
            </Select>
          </div>
          <div>
            <Label htmlFor="sv-loc">Site Location *</Label>
            <Input id="sv-loc" required value={form.siteLocation} onChange={(e) => setForm({ ...form, siteLocation: e.target.value })} />
          </div>
          <div>
            <Label htmlFor="sv-purp">Visit Purpose *</Label>
            <Input id="sv-purp" required value={form.purpose} onChange={(e) => setForm({ ...form, purpose: e.target.value })} />
          </div>
          <div>
            <Label htmlFor="sv-notes">Measurement / Follow-Up Notes</Label>
            <Textarea id="sv-notes" value={form.measurementNotes} onChange={(e) => setForm({ ...form, measurementNotes: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button type="submit">Create Appointment</Button>
          </div>
        </form>
      </ModalDialog>

      <SlideDrawer
        open={Boolean(activeVisit)}
        onClose={() => setActiveVisit(null)}
        title={activeVisit?.customerName ?? ''}
        subtitle={activeVisit ? `${formatDate(activeVisit.visitDate)} · ${activeVisit.siteLocation}` : undefined}
      >
        {activeVisit ? (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-2">
              {activeVisit.photos.map((img, i) => (
                <SmartImage key={i} src={img} alt="Site survey photo" aspectClass="aspect-[4/3]" className="rounded" />
              ))}
            </div>
            <div>
              <Label htmlFor="sv-meas-edit">Measurement Notes</Label>
              <Textarea id="sv-meas-edit" value={measNotes} onChange={(e) => setMeasNotes(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="sv-report-edit">Site Visit Completion Report</Label>
              <Textarea
                id="sv-report-edit"
                rows={4}
                value={reportText}
                onChange={(e) => setReportText(e.target.value)}
                placeholder="Summarize site readiness, civil constraints, and client feedback..."
              />
            </div>
            <Button
              className="w-full"
              onClick={() => {
                completeSiteVisit(activeVisit.id, reportText || 'Site measurement and inspection completed.', measNotes);
                setActiveVisit(null);
                toast({ title: 'Site visit marked Completed' });
              }}
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Mark Visit Completed & Save Report
            </Button>
          </div>
        ) : null}
      </SlideDrawer>
    </div>
  );
}

export default function AdminSiteVisitsPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-[#777D75]">Loading site visits...</div>}>
      <SiteVisitsInner />
    </Suspense>
  );
}
