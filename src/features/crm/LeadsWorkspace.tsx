'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { type ColumnDef } from '@tanstack/react-table';
import { Plus, Kanban, Table2, UserPlus, Trash2, Eye } from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';
import { formatDate, formatINR } from '@/lib/formatters';
import type { Lead, LeadSource, LeadStatus } from '@/types';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/tables/DataTable';
import { ConfirmDialog, ModalDialog, SlideDrawer } from '@/components/ui/dialog';
import { Input, Label, Select, Textarea } from '@/components/ui/input';
import { useToast } from '@/components/common/ToastProvider';

const PIPELINE_STAGES: { id: LeadStatus; label: string }[] = [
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

const SOURCES: LeadSource[] = ['Website', 'WhatsApp', 'Phone', 'Instagram', 'Facebook', 'Google', 'Referral', 'Walk-in'];

export function LeadsWorkspace() {
  const { tenantLeads, tenantEmployees, createLead, updateLead, deleteLead, convertLeadToCustomer } = useAppStore();
  const { toast } = useToast();

  const [view, setView] = useState<'table' | 'kanban'>('table');
  const [stageFilter, setStageFilter] = useState<string>('All');
  const [sourceFilter, setSourceFilter] = useState<string>('All');
  const [addOpen, setAddOpen] = useState(false);
  const [drawerLead, setDrawerLead] = useState<Lead | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Lead | null>(null);

  const [formState, setFormState] = useState({
    customerName: '',
    phone: '',
    email: '',
    location: '',
    propertyType: 'Apartment',
    serviceRequirement: 'Full Home Interiors',
    estimatedBudget: 500000,
    source: 'Website' as LeadSource,
    assignedEmployeeId: tenantEmployees[0]?.id ?? '',
    followUpDate: '2026-12-01',
    notes: '',
  });

  const filteredLeads = useMemo(() => {
    return tenantLeads.filter((l) => {
      const stageOk = stageFilter === 'All' || l.status === stageFilter;
      const srcOk = sourceFilter === 'All' || l.source === sourceFilter;
      return stageOk && srcOk;
    });
  }, [sourceFilter, stageFilter, tenantLeads]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const created = createLead(formState);
    setAddOpen(false);
    setFormState({ ...formState, customerName: '', phone: '', email: '', location: '', notes: '' });
    toast({ title: `Lead ${created.leadCode} created` });
  };

  const handleConvert = (lead: Lead) => {
    const customer = convertLeadToCustomer(lead.id);
    if (customer) {
      toast({
        title: `${lead.customerName} converted to Customer`,
        description: `Customer record ${customer.customerCode} created with lead history preserved.`,
      });
      setDrawerLead(null);
    }
  };

  const columns: ColumnDef<Lead, unknown>[] = [
    {
      accessorKey: 'customerName',
      header: 'Customer / Lead',
      cell: ({ row }) => (
        <div>
          <Link href={`/admin/leads/${row.original.id}`} className="font-medium text-[#252923] hover:underline">
            {row.original.customerName}
          </Link>
          <p className="text-xs text-[#777D75]">{row.original.leadCode} · {row.original.phone}</p>
        </div>
      ),
    },
    {
      accessorKey: 'location',
      header: 'Location & Scope',
      cell: ({ row }) => (
        <div>
          <p className="text-xs font-medium">{row.original.serviceRequirement}</p>
          <p className="text-xs text-[#777D75]">{row.original.location}</p>
        </div>
      ),
    },
    {
      accessorKey: 'estimatedBudget',
      header: 'Budget',
      cell: ({ row }) => <span className="font-medium">{formatINR(row.original.estimatedBudget)}</span>,
    },
    {
      accessorKey: 'source',
      header: 'Source',
      cell: ({ row }) => <Badge tone="grey">{row.original.source}</Badge>,
    },
    {
      accessorKey: 'status',
      header: 'Stage',
      cell: ({ row }) => (
        <Select
          aria-label={`Change stage for ${row.original.customerName}`}
          value={row.original.status}
          onChange={(e) => {
            const nextStatus = e.target.value as LeadStatus;
            updateLead(row.original.id, { status: nextStatus }, `Stage updated to ${nextStatus.replace(/_/g, ' ')}`);
            toast({ title: `Updated ${row.original.customerName} status` });
          }}
          className="h-8 min-w-[150px] text-xs"
        >
          {PIPELINE_STAGES.map((s) => (
            <option key={s.id} value={s.id}>{s.label}</option>
          ))}
        </Select>
      ),
    },
    {
      accessorKey: 'followUpDate',
      header: 'Follow-Up',
      cell: ({ row }) => <span className="text-xs text-[#777D75]">{formatDate(row.original.followUpDate)}</span>,
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" aria-label="Open lead drawer" onClick={() => setDrawerLead(row.original)}>
            <Eye className="h-4 w-4" aria-hidden="true" />
          </Button>
          {!row.original.convertedCustomerId ? (
            <Button variant="ghost" size="icon" title="Convert to Customer" aria-label="Convert to Customer" onClick={() => handleConvert(row.original)}>
              <UserPlus className="h-4 w-4 text-[#465747]" aria-hidden="true" />
            </Button>
          ) : (
            <Badge tone="green">Customer</Badge>
          )}
          <Button variant="ghost" size="icon" aria-label="Delete lead" onClick={() => setDeleteTarget(row.original)}>
            <Trash2 className="h-4 w-4 text-red-600" aria-hidden="true" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="CRM & Leads Pipeline"
        description="Track inbound website consultations, WhatsApp enquiries, follow-ups & customer conversions."
        actions={
          <>
            <div className="flex rounded-md border border-[#E5E8E2] bg-white p-0.5">
              <button
                type="button"
                onClick={() => setView('table')}
                className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium ${view === 'table' ? 'bg-[#E9EEE7] text-[#303831]' : 'text-[#777D75]'}`}
              >
                <Table2 className="h-3.5 w-3.5" aria-hidden="true" /> Table
              </button>
              <button
                type="button"
                onClick={() => setView('kanban')}
                className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium ${view === 'kanban' ? 'bg-[#E9EEE7] text-[#303831]' : 'text-[#777D75]'}`}
              >
                <Kanban className="h-3.5 w-3.5" aria-hidden="true" /> Pipeline
              </button>
            </div>
            <Button onClick={() => setAddOpen(true)}>
              <Plus className="h-4 w-4" aria-hidden="true" /> Add Lead
            </Button>
          </>
        }
      />

      {view === 'table' ? (
        <DataTable
          data={filteredLeads}
          columns={columns}
          searchPlaceholder="Search lead name, phone, location..."
          caption="CRM Leads Pipeline"
          toolbarExtras={
            <>
              <Select aria-label="Filter by stage" value={stageFilter} onChange={(e) => setStageFilter(e.target.value)} className="h-9 w-auto text-xs">
                <option value="All">All Stages</option>
                {PIPELINE_STAGES.map((s) => (
                  <option key={s.id} value={s.id}>{s.label}</option>
                ))}
              </Select>
              <Select aria-label="Filter by source" value={sourceFilter} onChange={(e) => setSourceFilter(e.target.value)} className="h-9 w-auto text-xs">
                <option value="All">All Sources</option>
                {SOURCES.map((src) => (
                  <option key={src} value={src}>{src}</option>
                ))}
              </Select>
            </>
          }
        />
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {PIPELINE_STAGES.map((stage) => {
            const stageLeads = filteredLeads.filter((l) => l.status === stage.id);
            return (
              <div key={stage.id} className="w-72 shrink-0 rounded-lg border border-[#E5E8E2] bg-[#FAFBF9] p-3">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#252923]">{stage.label}</span>
                  <Badge tone="grey">{stageLeads.length}</Badge>
                </div>
                <div className="space-y-2.5">
                  {stageLeads.map((lead) => (
                    <div key={lead.id} className="rounded-md border border-[#E5E8E2] bg-white p-3 shadow-2xs">
                      <div className="flex items-start justify-between gap-2">
                        <Link href={`/admin/leads/${lead.id}`} className="text-sm font-semibold text-[#252923] hover:underline">
                          {lead.customerName}
                        </Link>
                        <Badge tone="bronze">{lead.source}</Badge>
                      </div>
                      <p className="mt-1 text-xs text-[#777D75]">{lead.serviceRequirement}</p>
                      <p className="mt-1 text-xs font-semibold text-[#465747]">{formatINR(lead.estimatedBudget)}</p>
                      <div className="mt-2.5 flex items-center justify-between border-t border-[#E5E8E2] pt-2">
                        <button
                          type="button"
                          onClick={() => setDrawerLead(lead)}
                          className="text-[11px] font-medium text-[#465747] hover:underline"
                        >
                          Quick Drawer
                        </button>
                        <Select
                          aria-label={`Move ${lead.customerName}`}
                          value={lead.status}
                          onChange={(e) => {
                            const next = e.target.value as LeadStatus;
                            updateLead(lead.id, { status: next }, `Moved to ${next.replace(/_/g, ' ')}`);
                          }}
                          className="h-7 w-32 text-[11px]"
                        >
                          {PIPELINE_STAGES.map((s) => (
                            <option key={s.id} value={s.id}>{s.label}</option>
                          ))}
                        </Select>
                      </div>
                    </div>
                  ))}
                  {stageLeads.length === 0 ? (
                    <p className="py-6 text-center text-xs text-[#777D75]">No leads in stage</p>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Lead Modal */}
      <ModalDialog open={addOpen} onClose={() => setAddOpen(false)} title="Add New Lead" maxWidthClass="max-w-xl">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="nl-name">Customer Name *</Label>
              <Input id="nl-name" required value={formState.customerName} onChange={(e) => setFormState({ ...formState, customerName: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="nl-phone">Phone *</Label>
              <Input id="nl-phone" required value={formState.phone} onChange={(e) => setFormState({ ...formState, phone: e.target.value })} />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="nl-email">Email *</Label>
              <Input id="nl-email" type="email" required value={formState.email} onChange={(e) => setFormState({ ...formState, email: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="nl-loc">Location *</Label>
              <Input id="nl-loc" required value={formState.location} onChange={(e) => setFormState({ ...formState, location: e.target.value })} />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <Label htmlFor="nl-prop">Property Type</Label>
              <Input id="nl-prop" value={formState.propertyType} onChange={(e) => setFormState({ ...formState, propertyType: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="nl-src">Lead Source</Label>
              <Select id="nl-src" value={formState.source} onChange={(e) => setFormState({ ...formState, source: e.target.value as LeadSource })}>
                {SOURCES.map((s) => <option key={s} value={s}>{s}</option>)}
              </Select>
            </div>
            <div>
              <Label htmlFor="nl-budget">Est. Budget (INR)</Label>
              <Input id="nl-budget" type="number" value={formState.estimatedBudget} onChange={(e) => setFormState({ ...formState, estimatedBudget: Number(e.target.value) })} />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="nl-req">Service Requirement</Label>
              <Input id="nl-req" value={formState.serviceRequirement} onChange={(e) => setFormState({ ...formState, serviceRequirement: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="nl-follow">Follow-up Date</Label>
              <Input id="nl-follow" type="date" value={formState.followUpDate} onChange={(e) => setFormState({ ...formState, followUpDate: e.target.value })} />
            </div>
          </div>
          <div>
            <Label htmlFor="nl-notes">Notes</Label>
            <Textarea id="nl-notes" value={formState.notes} onChange={(e) => setFormState({ ...formState, notes: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button type="submit">Create Lead</Button>
          </div>
        </form>
      </ModalDialog>

      {/* Lead Detail Drawer */}
      <SlideDrawer
        open={Boolean(drawerLead)}
        onClose={() => setDrawerLead(null)}
        title={drawerLead?.customerName ?? ''}
        subtitle={drawerLead ? `${drawerLead.leadCode} · ${drawerLead.location}` : undefined}
      >
        {drawerLead ? (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3 rounded-lg border border-[#E5E8E2] bg-[#FAFBF9] p-4 text-xs">
              <div>
                <p className="text-[#777D75]">Phone</p>
                <p className="font-medium">{drawerLead.phone}</p>
              </div>
              <div>
                <p className="text-[#777D75]">Email</p>
                <p className="font-medium">{drawerLead.email}</p>
              </div>
              <div>
                <p className="text-[#777D75]">Service Scope</p>
                <p className="font-medium">{drawerLead.serviceRequirement}</p>
              </div>
              <div>
                <p className="text-[#777D75]">Budget</p>
                <p className="font-medium">{formatINR(drawerLead.estimatedBudget)}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Link
                href={`/admin/leads/${drawerLead.id}`}
                className="inline-flex h-9 items-center rounded-md border border-[#E5E8E2] px-3 text-xs font-medium hover:bg-[#F5F6F3]"
              >
                Open Full Lead Page
              </Link>
              {!drawerLead.convertedCustomerId ? (
                <Button size="sm" onClick={() => handleConvert(drawerLead)}>
                  <UserPlus className="h-3.5 w-3.5" aria-hidden="true" /> Convert to Customer
                </Button>
              ) : (
                <Link
                  href={`/admin/customers/${drawerLead.convertedCustomerId}`}
                  className="inline-flex h-9 items-center rounded-md bg-emerald-700 px-3 text-xs font-medium text-white"
                >
                  View Customer Profile →
                </Link>
              )}
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#777D75]">Activity Timeline</p>
              <ul className="space-y-2.5 border-l-2 border-[#E5E8E2] pl-4">
                {drawerLead.activities.map((act) => (
                  <li key={act.id} className="text-xs">
                    <p className="font-medium text-[#252923]">{act.action}</p>
                    <p className="text-[#777D75]">{act.actor} · {formatDate(act.date)}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : null}
      </SlideDrawer>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteLead(deleteTarget.id);
            toast({ title: `Lead ${deleteTarget.customerName} deleted` });
          }
        }}
        title="Delete Lead?"
        description={`Are you sure you want to remove ${deleteTarget?.customerName}? This action cannot be undone.`}
        confirmLabel="Delete Lead"
      />
    </div>
  );
}
