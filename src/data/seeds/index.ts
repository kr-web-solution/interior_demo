import type { PlatformStore } from '@/types';
import {
  SEED_ATTENDANCE,
  SEED_BOQS,
  SEED_CUSTOMERS,
  SEED_DESIGN_BRIEFS,
  SEED_DESIGN_VERSIONS,
  SEED_EMPLOYEES,
  SEED_EXPENSES,
  SEED_INVENTORY_TX,
  SEED_INVOICES,
  SEED_LEADS,
  SEED_MATERIALS,
  SEED_MEASUREMENTS,
  SEED_NOTIFICATIONS,
  SEED_PAYMENTS,
  SEED_PRODUCTS,
  SEED_PROJECTS,
  SEED_PURCHASE_ORDERS,
  SEED_QUOTATIONS,
  SEED_SITE_REPORTS,
  SEED_SITE_VISITS,
  SEED_SUPPLIERS,
  SEED_TASKS,
} from './operations';
import { SEED_PLANS, SEED_SUPER_ADMIN_LOGS, SEED_TENANTS, SEED_USERS } from './tenants';
import { SEED_WEBSITE_CONTENTS } from './website';

export const STORE_VERSION = 1;

export function createInitialStore(): PlatformStore {
  return {
    version: STORE_VERSION,
    activeTenantId: 'heaven-interiors',
    session: null,
    tenants: structuredClone(SEED_TENANTS),
    users: structuredClone(SEED_USERS),
    leads: structuredClone(SEED_LEADS),
    customers: structuredClone(SEED_CUSTOMERS),
    siteVisits: structuredClone(SEED_SITE_VISITS),
    designBriefs: structuredClone(SEED_DESIGN_BRIEFS),
    measurements: structuredClone(SEED_MEASUREMENTS),
    designVersions: structuredClone(SEED_DESIGN_VERSIONS),
    products: structuredClone(SEED_PRODUCTS),
    materials: structuredClone(SEED_MATERIALS),
    boqs: structuredClone(SEED_BOQS),
    quotations: structuredClone(SEED_QUOTATIONS),
    projects: structuredClone(SEED_PROJECTS),
    tasks: structuredClone(SEED_TASKS),
    siteReports: structuredClone(SEED_SITE_REPORTS),
    suppliers: structuredClone(SEED_SUPPLIERS),
    purchaseOrders: structuredClone(SEED_PURCHASE_ORDERS),
    inventoryTransactions: structuredClone(SEED_INVENTORY_TX),
    invoices: structuredClone(SEED_INVOICES),
    payments: structuredClone(SEED_PAYMENTS),
    expenses: structuredClone(SEED_EXPENSES),
    employees: structuredClone(SEED_EMPLOYEES),
    attendance: structuredClone(SEED_ATTENDANCE),
    websiteContents: structuredClone(SEED_WEBSITE_CONTENTS),
    notifications: structuredClone(SEED_NOTIFICATIONS),
    plans: structuredClone(SEED_PLANS),
    superAdminLogs: structuredClone(SEED_SUPER_ADMIN_LOGS),
  };
}
