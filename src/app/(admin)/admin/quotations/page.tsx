'use client';

import React from 'react';
import Link from 'next/link';
import { type ColumnDef } from '@tanstack/react-table';
import { Plus, Eye, Copy, FolderKanban } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAppStore } from '@/hooks/useAppStore';
import { formatDate, formatINR } from '@/lib/formatters';
import type { Quotation } from '@/types';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable } from '@/components/tables/DataTable';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/common/ToastProvider';

export default function AdminQuotationsPage() {
  const router = useRouter();
  const { tenantQuotations, duplicateQuotation, convertQuotationToProject } = useAppStore();
  const { toast } = useToast();

  const columns: ColumnDef<Quotation, unknown>[] = [
    {
      accessorKey: 'quotationNumber',
      header: 'Quotation #',
      cell: ({ row }) => (
        <div>
          <Link href={`/admin/quotations/${row.original.id}`} className="font-semibold text-[#252923] hover:underline">
            {row.original.quotationNumber}
          </Link>
          <p className="text-xs text-[#777D75]">Rev {row.original.version} · {row.original.projectTitle}</p>
        </div>
      ),
    },
    { accessorKey: 'customerName', header: 'Customer' },
    { accessorKey: 'issueDate', header: 'Issued', cell: ({ row }) => formatDate(row.original.issueDate) },
    { accessorKey: 'expiryDate', header: 'Expires', cell: ({ row }) => formatDate(row.original.expiryDate) },
    {
      accessorKey: 'grandTotal',
      header: 'Grand Total',
      cell: ({ row }) => <span className="font-semibold">{formatINR(row.original.grandTotal)}</span>,
    },
    { accessorKey: 'status', header: 'Status', cell: ({ row }) => <Badge>{row.original.status}</Badge> },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <Link
            href={`/admin/quotations/${row.original.id}`}
            className="inline-flex h-8 w-8 items-center justify-center rounded hover:bg-[#E9EEE7]"
            aria-label="View quotation"
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Button
            variant="ghost"
            size="icon"
            title="Duplicate Revision"
            aria-label="Duplicate quotation"
            onClick={() => {
              const copy = duplicateQuotation(row.original.id);
              if (copy) toast({ title: `Created revision ${copy.quotationNumber}` });
            }}
          >
            <Copy className="h-4 w-4" aria-hidden="true" />
          </Button>
          {row.original.status === 'Accepted' && !row.original.projectId ? (
            <Button
              size="sm"
              onClick={() => {
                const proj = convertQuotationToProject(row.original.id);
                if (proj) {
                  toast({ title: `Project ${proj.projectCode} created!` });
                  router.push(`/admin/projects/${proj.id}`);
                }
              }}
            >
              <FolderKanban className="h-3.5 w-3.5" aria-hidden="true" /> Convert to Project
            </Button>
          ) : row.original.projectId ? (
            <Link href={`/admin/projects/${row.original.projectId}`} className="text-xs font-medium text-[#465747] hover:underline">
              Open Project →
            </Link>
          ) : null}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Quotations"
        description="Manage branded proposals, revisions, customer acceptances & project conversions."
        actions={
          <Link
            href="/admin/boq"
            className="inline-flex h-10 items-center gap-1.5 rounded-md bg-[#465747] px-4 text-sm font-medium text-white hover:bg-[#384739]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" /> Create from BOQ
          </Link>
        }
      />

      <DataTable data={tenantQuotations} columns={columns} searchPlaceholder="Search quotation #, customer..." caption="Quotations List" />
    </div>
  );
}
