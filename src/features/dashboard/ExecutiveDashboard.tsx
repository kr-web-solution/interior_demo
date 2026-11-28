'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  Users,
  Sparkles,
  Briefcase,
  CheckCircle2,
  IndianRupee,
  Clock,
  FileText,
  Wallet,
  ArrowUpRight,
} from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';
import { calculateDashboardKPIs } from '@/lib/calculations/finance';
import { formatINR, formatDate } from '@/lib/formatters';
import { PageHeader } from '@/components/common/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const PERIODS = [
  { id: 'today', label: 'Today' },
  { id: '7d', label: 'Last 7 days' },
  { id: 'month', label: 'This month' },
  { id: '30d', label: 'Last 30 days' },
  { id: 'year', label: 'This year' },
] as const;

const CHART_COLORS = ['#465747', '#B18C62', '#A0A894', '#303831', '#777D75', '#C47D4E'];

export function ExecutiveDashboard() {
  const {
    activeTenant,
    tenantLeads,
    tenantProjects,
    tenantQuotations,
    tenantInvoices,
    tenantPayments,
    tenantExpenses,
    tenantSiteVisits,
    tenantTasks,
    tenantEmployees,
  } = useAppStore();

  const [period, setPeriod] = useState<(typeof PERIODS)[number]['id']>('year');

  const kpis = useMemo(
    () =>
      calculateDashboardKPIs({
        leads: tenantLeads,
        projects: tenantProjects,
        quotations: tenantQuotations,
        invoices: tenantInvoices,
        payments: tenantPayments,
        expenses: tenantExpenses,
      }),
    [tenantExpenses, tenantInvoices, tenantLeads, tenantPayments, tenantProjects, tenantQuotations]
  );

  // Build dynamic monthly revenue & expenses seeded + live payments
  const monthlyFinanceData = useMemo(() => {
    const scale = period === 'today' ? 0.15 : period === '7d' ? 0.35 : period === 'month' ? 0.75 : 1;
    const base = [
      { month: 'Jul', revenue: 420000, expenses: 210000 },
      { month: 'Aug', revenue: 640000, expenses: 310000 },
      { month: 'Sep', revenue: 510000, expenses: 265000 },
      { month: 'Oct', revenue: 780000, expenses: 390000 },
      { month: 'Nov', revenue: Math.max(450000, kpis.totalRevenue * 0.45), expenses: Math.max(220000, kpis.monthlyExpenses) },
    ];
    return base.map((b) => ({
      month: b.month,
      revenue: Math.round(b.revenue * scale),
      expenses: Math.round(b.expenses * scale),
    }));
  }, [kpis.monthlyExpenses, kpis.totalRevenue, period]);

  const conversionData = useMemo(
    () => [
      { stage: 'Enquiries', count: tenantLeads.length },
      { stage: 'Site Visits', count: tenantSiteVisits.length },
      { stage: 'Quotations', count: tenantQuotations.length },
      { stage: 'Projects', count: tenantProjects.length },
    ],
    [tenantLeads.length, tenantProjects.length, tenantQuotations.length, tenantSiteVisits.length]
  );

  const projectStatusData = useMemo(() => {
    const active = tenantProjects.filter((p) => p.status === 'Active').length;
    const completed = tenantProjects.filter((p) => p.status === 'Completed').length;
    const hold = tenantProjects.filter((p) => p.status === 'On Hold').length;
    return [
      { name: 'Active', value: active || 1 },
      { name: 'Completed', value: completed },
      { name: 'On Hold', value: hold },
    ].filter((d) => d.value > 0);
  }, [tenantProjects]);

  const leadSourceData = useMemo(() => {
    const counts = new Map<string, number>();
    for (const l of tenantLeads) {
      counts.set(l.source, (counts.get(l.source) ?? 0) + 1);
    }
    return Array.from(counts.entries()).map(([name, value]) => ({ name, value }));
  }, [tenantLeads]);

  const profitabilityData = useMemo(() => {
    return tenantProjects.slice(0, 5).map((p) => {
      const exp = tenantExpenses.filter((e) => e.projectId === p.id).reduce((s, e) => s + e.amount, 0);
      return {
        name: p.projectCode,
        value: p.contractValue,
        profit: Math.max(0, p.contractValue - exp),
      };
    });
  }, [tenantExpenses, tenantProjects]);

  const kpiCards = [
    { label: 'Total Enquiries', value: String(kpis.totalEnquiries), icon: Users, href: '/admin/leads' },
    { label: 'New Leads', value: String(kpis.newLeads), icon: Sparkles, href: '/admin/leads' },
    { label: 'Active Projects', value: String(kpis.activeProjects), icon: Briefcase, href: '/admin/projects' },
    { label: 'Completed Projects', value: String(kpis.completedProjects), icon: CheckCircle2, href: '/admin/projects' },
    { label: 'Total Revenue', value: formatINR(kpis.totalRevenue), icon: IndianRupee, href: '/admin/payments' },
    { label: 'Pending Payments', value: formatINR(kpis.pendingPayments), icon: Clock, href: '/admin/invoices' },
    { label: 'Outstanding Quotes', value: formatINR(kpis.outstandingQuotations), icon: FileText, href: '/admin/quotations' },
    { label: 'Monthly Expenses', value: formatINR(kpis.monthlyExpenses), icon: Wallet, href: '/admin/expenses' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${activeTenant.branding.companyName} Overview`}
        description={`${activeTenant.branding.category} · Live operational metrics across CRM, projects & finance`}
        actions={
          <div className="flex flex-wrap items-center gap-1.5 rounded-md border border-[#E5E8E2] bg-white p-1">
            {PERIODS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPeriod(p.id)}
                className={`rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                  period === p.id ? 'bg-[#465747] text-white' : 'text-[#777D75] hover:text-[#252923]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        }
      />

      {/* 8 Executive KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.label} href={card.href} className="group rounded-lg border border-[#E5E8E2] bg-white p-4 transition-colors hover:border-[#465747]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#777D75]">{card.label}</span>
                <Icon className="h-4 w-4 text-[#465747]" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-semibold tracking-tight text-[#252923]">{card.value}</p>
              <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-[#777D75] group-hover:text-[#465747]">
                View module <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </span>
            </Link>
          );
        })}
      </div>

      {/* 6 Charts Grid */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>1. Monthly Revenue (INR)</CardTitle></CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyFinanceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E8E2" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(val) => formatINR(Number(val))} />
                <Bar dataKey="revenue" fill="#465747" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>2. Enquiry Conversion Funnel</CardTitle></CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={conversionData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E8E2" />
                <XAxis type="number" tick={{ fontSize: 12 }} />
                <YAxis dataKey="stage" type="category" width={90} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#B18C62" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>3. Project Status Distribution</CardTitle></CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={projectStatusData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={48} outerRadius={80} paddingAngle={3}>
                  {projectStatusData.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>4. Monthly Expenses Trend</CardTitle></CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyFinanceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E8E2" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(val) => formatINR(Number(val))} />
                <Line type="monotone" dataKey="expenses" stroke="#B18C62" strokeWidth={2.5} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>5. Lead Sources Breakdown</CardTitle></CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={leadSourceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E8E2" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="value" fill="#A0A894" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>6. Project Value vs. Estimated Profit</CardTitle></CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={profitabilityData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E8E2" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(val) => formatINR(Number(val))} />
                <Bar dataKey="value" name="Contract Value" fill="#303831" radius={[4, 4, 0, 0]} />
                <Bar dataKey="profit" name="Est. Profit" fill="#B18C62" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* 6 Operational Widgets */}
      <div className="grid gap-5 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>Recent Enquiries</CardTitle>
            <Link href="/admin/leads" className="text-xs font-medium text-[#465747] hover:underline">All Leads</Link>
          </CardHeader>
          <CardContent className="divide-y divide-[#E5E8E2] p-0">
            {tenantLeads.slice(0, 4).map((l) => (
              <Link key={l.id} href={`/admin/leads/${l.id}`} className="flex items-center justify-between px-5 py-3 hover:bg-[#F5F6F3]">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{l.customerName}</p>
                  <p className="truncate text-xs text-[#777D75]">{l.location} · {l.serviceRequirement}</p>
                </div>
                <Badge>{l.status.replace(/_/g, ' ')}</Badge>
              </Link>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>Upcoming Site Visits</CardTitle>
            <Link href="/admin/site-visits" className="text-xs font-medium text-[#465747] hover:underline">Schedule</Link>
          </CardHeader>
          <CardContent className="divide-y divide-[#E5E8E2] p-0">
            {tenantSiteVisits.slice(0, 4).map((sv) => (
              <div key={sv.id} className="flex items-center justify-between px-5 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{sv.customerName}</p>
                  <p className="truncate text-xs text-[#777D75]">{formatDate(sv.visitDate)} · {sv.visitTime}</p>
                </div>
                <Badge>{sv.status}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>Pending Follow-Ups</CardTitle>
            <Link href="/admin/leads" className="text-xs font-medium text-[#465747] hover:underline">Pipeline</Link>
          </CardHeader>
          <CardContent className="divide-y divide-[#E5E8E2] p-0">
            {tenantLeads
              .filter((l) => l.status !== 'won' && l.status !== 'lost')
              .slice(0, 4)
              .map((l) => (
                <Link key={l.id} href={`/admin/leads/${l.id}`} className="flex items-center justify-between px-5 py-3 hover:bg-[#F5F6F3]">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{l.customerName}</p>
                    <p className="text-xs text-[#777D75]">Follow up: {formatDate(l.followUpDate)}</p>
                  </div>
                  <span className="text-xs font-semibold text-[#252923]">{formatINR(l.estimatedBudget)}</span>
                </Link>
              ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>Active Projects</CardTitle>
            <Link href="/admin/projects" className="text-xs font-medium text-[#465747] hover:underline">Projects</Link>
          </CardHeader>
          <CardContent className="divide-y divide-[#E5E8E2] p-0">
            {tenantProjects.slice(0, 4).map((p) => (
              <Link key={p.id} href={`/admin/projects/${p.id}`} className="block px-5 py-3 hover:bg-[#F5F6F3]">
                <div className="flex items-center justify-between">
                  <p className="truncate text-sm font-medium">{p.name}</p>
                  <span className="text-xs font-semibold text-[#465747]">{p.progressPercentage}%</span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E5E8E2]">
                  <div className="h-full bg-[#465747]" style={{ width: `${p.progressPercentage}%` }} />
                </div>
              </Link>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>Recent Transactions</CardTitle>
            <Link href="/admin/payments" className="text-xs font-medium text-[#465747] hover:underline">Payments</Link>
          </CardHeader>
          <CardContent className="divide-y divide-[#E5E8E2] p-0">
            {tenantPayments.slice(0, 4).map((pay) => (
              <div key={pay.id} className="flex items-center justify-between px-5 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{pay.customerName}</p>
                  <p className="text-xs text-[#777D75]">{pay.method} · {formatDate(pay.paymentDate)}</p>
                </div>
                <span className="text-sm font-semibold text-emerald-700">+{formatINR(pay.amount)}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>Assigned Team Tasks</CardTitle>
            <Link href="/admin/tasks" className="text-xs font-medium text-[#465747] hover:underline">Task Board</Link>
          </CardHeader>
          <CardContent className="divide-y divide-[#E5E8E2] p-0">
            {tenantTasks.slice(0, 4).map((t) => {
              const emp = tenantEmployees.find((e) => e.id === t.assignedEmployeeId);
              return (
                <div key={t.id} className="flex items-center justify-between gap-2 px-5 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{t.title}</p>
                    <p className="truncate text-xs text-[#777D75]">{emp?.name ?? 'Studio Team'} · Due {formatDate(t.dueDate)}</p>
                  </div>
                  <Badge>{t.status}</Badge>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
