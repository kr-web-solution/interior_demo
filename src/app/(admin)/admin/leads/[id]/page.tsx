'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, UserPlus, Phone, Mail, MapPin, Calendar } from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';
import { formatDate, formatINR } from '@/lib/formatters';
import type { LeadStatus } from '@/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label, Select, Textarea } from '@/components/ui/input';
import { useToast } from '@/components/common/ToastProvider';

const STAGES: { id: LeadStatus; label: string }[] = [
  { id: 'new_enquiry', label: 'New Enquiry' },
  { id: 'contacted', label: 'Contacted' },
  { id: 'qualified', label: 'Qualified' },
  { id: 'site_visit_scheduled', label: 'Site Visit Scheduled' },
  { id: 'design_discussion', label: 'Design Discussion' },
  { id: 'quotation_sent', label: 'Quotation Sent' },
  { id: 'negotiation', label: 'Negotiation' },
  { id: 'won', label: 'Won' },
  { id: 'lost', label: 'Lost' },
];

export default function LeadDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { tenantLeads, tenantEmployees, updateLead, convertLeadToCustomer } = useAppStore();
  const { toast } = useToast();

  const lead = tenantLeads.find((l) => l.id === params.id) ?? tenantLeads[0];
  const [noteInput, setNoteInput] = useState('');

  if (!lead) {
    return (
      <div className="rounded-lg border border-[#E5E8E2] bg-white p-8 text-center">
        <p className="text-sm text-[#777D75]">Lead record not found in this tenant.</p>
        <Link href="/admin/leads" className="mt-3 inline-block text-sm font-medium text-[#465747] hover:underline">
          ← Return to Leads
        </Link>
      </div>
    );
  }

  const handleAddActivity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    updateLead(lead.id, { notes: `${lead.notes ? `${lead.notes}\n` : ''}${noteInput}` }, noteInput.trim());
    setNoteInput('');
    toast({ title: 'Follow-up note logged' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/admin/leads" className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#777D75] hover:text-[#252923]">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Back to Leads Pipeline
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-semibold text-[#252923]">{lead.customerName}</h1>
            <Badge>{lead.status.replace(/_/g, ' ')}</Badge>
          </div>
          <p className="text-xs text-[#777D75]">{lead.leadCode} · Created {formatDate(lead.createdAt)} · Source: {lead.source}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {!lead.convertedCustomerId ? (
            <Button
              onClick={() => {
                const customer = convertLeadToCustomer(lead.id);
                if (customer) {
                  toast({ title: 'Converted to Customer!', description: `${customer.name} (${customer.customerCode}) created.` });
                  router.push(`/admin/customers/${customer.id}`);
                }
              }}
            >
              <UserPlus className="h-4 w-4" aria-hidden="true" /> Convert to Customer
            </Button>
          ) : (
            <Link
              href={`/admin/customers/${lead.convertedCustomerId}`}
              className="inline-flex h-10 items-center rounded-md bg-emerald-700 px-4 text-sm font-medium text-white"
            >
              Open Customer Profile →
            </Link>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <Card>
            <CardHeader><CardTitle>Contact & Requirement Details</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-sm">
              <p className="flex items-center gap-2 text-[#252923]"><Phone className="h-4 w-4 text-[#777D75]" /> {lead.phone}</p>
              <p className="flex items-center gap-2 text-[#252923]"><Mail className="h-4 w-4 text-[#777D75]" /> {lead.email}</p>
              <p className="flex items-center gap-2 text-[#252923]"><MapPin className="h-4 w-4 text-[#777D75]" /> {lead.location}</p>
              <p className="flex items-center gap-2 text-[#252923]"><Calendar className="h-4 w-4 text-[#777D75]" /> Follow-up: {formatDate(lead.followUpDate)}</p>
              <div className="border-t border-[#E5E8E2] pt-3 text-xs space-y-1">
                <p><span className="text-[#777D75]">Property:</span> {lead.propertyType} {lead.bedrooms ? `(${lead.bedrooms})` : ''}</p>
                <p><span className="text-[#777D75]">Scope:</span> {lead.serviceRequirement}</p>
                <p><span className="text-[#777D75]">Estimated Budget:</span> <strong>{formatINR(lead.estimatedBudget)}</strong></p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Pipeline Controls</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="ld-stage">Pipeline Stage</Label>
                <Select
                  id="ld-stage"
                  value={lead.status}
                  onChange={(e) => {
                    const next = e.target.value as LeadStatus;
                    updateLead(lead.id, { status: next }, `Status updated to ${next.replace(/_/g, ' ')}`);
                    toast({ title: 'Lead stage updated' });
                  }}
                >
                  {STAGES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                </Select>
              </div>
              <div>
                <Label htmlFor="ld-emp">Assigned Executive</Label>
                <Select
                  id="ld-emp"
                  value={lead.assignedEmployeeId}
                  onChange={(e) => {
                    updateLead(lead.id, { assignedEmployeeId: e.target.value }, 'Reassigned lead executive');
                    toast({ title: 'Executive reassigned' });
                  }}
                >
                  {tenantEmployees.map((emp) => <option key={emp.id} value={emp.id}>{emp.name}</option>)}
                </Select>
              </div>
              <div>
                <Label htmlFor="ld-follow">Next Follow-Up Date</Label>
                <Input
                  id="ld-follow"
                  type="date"
                  value={lead.followUpDate}
                  onChange={(e) => {
                    updateLead(lead.id, { followUpDate: e.target.value }, `Follow-up rescheduled to ${e.target.value}`);
                    toast({ title: 'Follow-up date updated' });
                  }}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6 lg:col-span-7">
          <Card>
            <CardHeader><CardTitle>Log Call / Note</CardTitle></CardHeader>
            <CardContent>
              <form onSubmit={handleAddActivity} className="space-y-3">
                <Textarea
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Record call summary, customer preferences, or next steps..."
                />
                <Button type="submit" size="sm">Add Activity Note</Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Activity Timeline</CardTitle></CardHeader>
            <CardContent>
              <ul className="space-y-4 border-l-2 border-[#E5E8E2] pl-4">
                {lead.activities.map((act) => (
                  <li key={act.id}>
                    <p className="text-sm font-medium text-[#252923]">{act.action}</p>
                    {act.notes ? <p className="text-xs text-[#777D75]">{act.notes}</p> : null}
                    <p className="mt-0.5 text-[11px] text-[#777D75]">{act.actor} · {formatDate(act.date)}</p>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
