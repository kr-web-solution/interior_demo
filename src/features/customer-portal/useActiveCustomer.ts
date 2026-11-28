'use client';

import { useAppStore } from '@/hooks/useAppStore';

export function useActiveCustomer() {
  const ctx = useAppStore();
  const customer =
    ctx.tenantCustomers.find((c) => c.id === ctx.store.session?.customerId) ??
    ctx.tenantCustomers.find((c) => c.name.toLowerCase().includes('arun')) ??
    ctx.tenantCustomers[0];

  const projects = customer ? ctx.tenantProjects.filter((p) => p.customerId === customer.id) : [];
  const quotations = customer ? ctx.tenantQuotations.filter((q) => q.customerId === customer.id) : [];
  const designs = customer ? ctx.tenantDesignVersions.filter((d) => d.customerId === customer.id) : [];
  const invoices = customer ? ctx.tenantInvoices.filter((i) => i.customerId === customer.id) : [];
  const payments = customer ? ctx.tenantPayments.filter((p) => p.customerId === customer.id) : [];
  const siteVisits = customer ? ctx.tenantSiteVisits.filter((v) => v.customerId === customer.id) : [];

  return {
    ...ctx,
    customer,
    projects,
    quotations,
    designs,
    invoices,
    payments,
    siteVisits,
  };
}
