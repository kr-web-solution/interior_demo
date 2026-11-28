'use client';

import React from 'react';
import { Printer } from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';
import { formatINR } from '@/lib/formatters';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function ReportsPage() {
  const { activeTenant, tenantLeads, tenantProjects, tenantInvoices, tenantPayments, tenantExpenses } = useAppStore();

  const totalContract = tenantProjects.reduce((s, p) => s + p.contractValue, 0);
  const totalInvoiced = tenantInvoices.reduce((s, i) => s + i.totalAmount, 0);
  const totalCollected = tenantPayments.reduce((s, p) => s + p.amount, 0);
  const totalExpenses = tenantExpenses.reduce((s, e) => s + e.amount, 0);
  const outstanding = Math.max(0, totalInvoiced - totalCollected);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Business & Financial Reports"
        description={`Consolidated commercial summary for ${activeTenant.branding.companyName}`}
        actions={
          <Button variant="outline" onClick={() => window.print()}>
            <Printer className="h-4 w-4" aria-hidden="true" /> Print Executive Summary
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-lg border border-[#E5E8E2] bg-white p-4">
          <p className="text-xs text-[#777D75]">Total Project Value</p>
          <p className="mt-1 text-lg font-semibold">{formatINR(totalContract)}</p>
        </div>
        <div className="rounded-lg border border-[#E5E8E2] bg-white p-4">
          <p className="text-xs text-[#777D75]">Total Invoiced</p>
          <p className="mt-1 text-lg font-semibold">{formatINR(totalInvoiced)}</p>
        </div>
        <div className="rounded-lg border border-[#E5E8E2] bg-white p-4">
          <p className="text-xs text-[#777D75]">Amount Collected</p>
          <p className="mt-1 text-lg font-semibold text-emerald-700">{formatINR(totalCollected)}</p>
        </div>
        <div className="rounded-lg border border-[#E5E8E2] bg-white p-4">
          <p className="text-xs text-[#777D75]">Outstanding</p>
          <p className="mt-1 text-lg font-semibold text-amber-700">{formatINR(outstanding)}</p>
        </div>
        <div className="rounded-lg border border-[#E5E8E2] bg-white p-4">
          <p className="text-xs text-[#777D75]">Est. Gross Profit</p>
          <p className="mt-1 text-lg font-semibold text-[#303831]">{formatINR(totalContract - totalExpenses)}</p>
        </div>
      </div>

      <Card>
        <CardHeader><CardTitle>Project Profitability Ledger</CardTitle></CardHeader>
        <CardContent className="p-0">
          <div className="table-wrapper">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F8F9F6] text-xs uppercase text-[#777D75]">
                <tr>
                  <th className="border-b border-[#E5E8E2] px-4 py-3">Project</th>
                  <th className="border-b border-[#E5E8E2] px-4 py-3">Contract Value</th>
                  <th className="border-b border-[#E5E8E2] px-4 py-3">Collected</th>
                  <th className="border-b border-[#E5E8E2] px-4 py-3">Expenses</th>
                  <th className="border-b border-[#E5E8E2] px-4 py-3">Est. Margin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E8E2]">
                {tenantProjects.map((p) => {
                  const col = tenantPayments.filter((pay) => pay.projectId === p.id).reduce((s, x) => s + x.amount, 0);
                  const exp = tenantExpenses.filter((e) => e.projectId === p.id).reduce((s, x) => s + x.amount, 0);
                  return (
                    <tr key={p.id}>
                      <td className="px-4 py-3 font-medium">{p.name}</td>
                      <td className="px-4 py-3">{formatINR(p.contractValue)}</td>
                      <td className="px-4 py-3 text-emerald-700">{formatINR(col)}</td>
                      <td className="px-4 py-3 text-[#777D75]">{formatINR(exp)}</td>
                      <td className="px-4 py-3 font-semibold">{formatINR(p.contractValue - exp)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Lead Conversion Summary</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-3 gap-4 text-sm">
          <div><p className="text-xs text-[#777D75]">Total Leads</p><p className="text-xl font-semibold">{tenantLeads.length}</p></div>
          <div><p className="text-xs text-[#777D75]">Won / Converted</p><p className="text-xl font-semibold text-emerald-700">{tenantLeads.filter((l) => l.status === 'won' || l.convertedCustomerId).length}</p></div>
          <div><p className="text-xs text-[#777D75]">Pipeline Value</p><p className="text-xl font-semibold">{formatINR(tenantLeads.reduce((s, l) => s + l.estimatedBudget, 0))}</p></div>
        </CardContent>
      </Card>
    </div>
  );
}
