'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useSyncExternalStore } from 'react';
import { createInitialStore } from '@/data/seeds';
import { calculateBOQTotals } from '@/lib/calculations/boq';
import { calculateProjectProgress } from '@/lib/calculations/finance';
import { getInitials, slugify } from '@/lib/formatters';
import { DEMO_ACCOUNTS } from '@/lib/permissions';
import { generateId } from '@/lib/utils';
import { loadStore, resetStore, saveStore } from '@/services/mock/storage';
import type {
  AuthSession,
  BOQ,
  Customer,
  DesignApprovalStatus,
  DesignBrief,
  DesignVersion,
  Employee,
  Expense,
  Invoice,
  Lead,
  LeadSource,
  LeadStatus,
  Material,
  Measurement,
  Payment,
  PlatformStore,
  Product,
  Project,
  ProjectStage,
  PurchaseOrder,
  Quotation,
  SiteReport,
  SiteVisit,
  SiteVisitStatus,
  Supplier,
  Task,
  Tenant,
  TenantBranding,
  TenantFeatureFlags,
  TenantId,
  UserRole,
  WebsiteContent,
} from '@/types';

interface AppStoreContextValue {
  store: PlatformStore;
  hydrated: boolean;
  activeTenant: Tenant;
  activeWebsite: WebsiteContent;
  // Tenant-scoped collections
  tenantLeads: Lead[];
  tenantCustomers: Customer[];
  tenantSiteVisits: SiteVisit[];
  tenantDesignBriefs: DesignBrief[];
  tenantMeasurements: Measurement[];
  tenantDesignVersions: DesignVersion[];
  tenantProducts: Product[];
  tenantMaterials: Material[];
  tenantBOQs: BOQ[];
  tenantQuotations: Quotation[];
  tenantProjects: Project[];
  tenantTasks: Task[];
  tenantSiteReports: SiteReport[];
  tenantSuppliers: Supplier[];
  tenantPurchaseOrders: PurchaseOrder[];
  tenantInventoryTx: PlatformStore['inventoryTransactions'];
  tenantInvoices: Invoice[];
  tenantPayments: Payment[];
  tenantExpenses: Expense[];
  tenantEmployees: Employee[];
  tenantAttendance: PlatformStore['attendance'];
  tenantNotifications: PlatformStore['notifications'];
  // Global actions
  switchTenant: (tenantId: TenantId) => void;
  resetDemoData: () => void;
  loginAsRole: (role: UserRole, customEmail?: string, customName?: string) => AuthSession;
  loginAsCustomer: (customerId: string) => AuthSession | null;
  logout: () => void;
  // Lead & CRM
  createLead: (input: {
    customerName: string;
    phone: string;
    email: string;
    location: string;
    propertyType: string;
    serviceRequirement: string;
    bedrooms?: string;
    estimatedBudget: number;
    source: LeadSource;
    assignedEmployeeId?: string;
    followUpDate?: string;
    notes?: string;
  }) => Lead;
  updateLead: (leadId: string, patch: Partial<Lead>, activityNote?: string) => void;
  deleteLead: (leadId: string) => void;
  convertLeadToCustomer: (leadId: string) => Customer | null;
  // Customers
  createCustomer: (input: Omit<Customer, 'id' | 'tenantId' | 'customerCode' | 'customerSince'>) => Customer;
  updateCustomer: (customerId: string, patch: Partial<Customer>) => void;
  deleteCustomer: (customerId: string) => void;
  // Site Visits
  createSiteVisit: (input: Omit<SiteVisit, 'id' | 'tenantId'>) => SiteVisit;
  updateSiteVisit: (visitId: string, patch: Partial<SiteVisit>) => void;
  completeSiteVisit: (visitId: string, reportSummary: string, measurementNotes?: string) => void;
  // Design
  createDesignBrief: (input: Omit<DesignBrief, 'id' | 'tenantId' | 'createdAt'>) => DesignBrief;
  createMeasurement: (input: Omit<Measurement, 'id' | 'tenantId' | 'recordedAt'>) => Measurement;
  createDesignVersion: (input: Omit<DesignVersion, 'id' | 'tenantId' | 'submittedAt' | 'status'>) => DesignVersion;
  updateDesignApproval: (versionId: string, status: DesignApprovalStatus, customerComments?: string) => void;
  // Products & Materials
  createProduct: (input: Omit<Product, 'id' | 'tenantId' | 'slug'>) => Product;
  updateProduct: (productId: string, patch: Partial<Product>) => void;
  deleteProduct: (productId: string) => void;
  createMaterial: (input: Omit<Material, 'id' | 'tenantId'>) => Material;
  updateMaterial: (materialId: string, patch: Partial<Material>) => void;
  deleteMaterial: (materialId: string) => void;
  // BOQ & Quotations
  saveBOQ: (boq: Omit<BOQ, 'id' | 'tenantId' | 'boqNumber' | 'createdAt' | 'updatedAt'> & { id?: string }) => BOQ;
  generateQuotationFromBOQ: (boqId: string, opts?: { issueDate?: string; expiryDate?: string }) => Quotation | null;
  updateQuotationStatus: (quotationId: string, status: Quotation['status'], feedback?: string) => void;
  acceptQuotation: (quotationId: string) => void;
  rejectQuotation: (quotationId: string, feedback?: string) => void;
  duplicateQuotation: (quotationId: string) => Quotation | null;
  convertQuotationToProject: (quotationId: string) => Project | null;
  // Projects, Tasks, Site Reports
  createProject: (input: Omit<Project, 'id' | 'tenantId' | 'projectCode'>) => Project;
  updateProject: (projectId: string, patch: Partial<Project>) => void;
  updateMilestoneStatus: (projectId: string, milestoneId: string, status: 'Completed' | 'In Progress' | 'Pending') => void;
  addProjectPhoto: (projectId: string, url: string, caption: string) => void;
  createTask: (input: Omit<Task, 'id' | 'tenantId'>) => Task;
  updateTask: (taskId: string, patch: Partial<Task>) => void;
  deleteTask: (taskId: string) => void;
  createSiteReport: (input: Omit<SiteReport, 'id' | 'tenantId'>) => SiteReport;
  // Procurement & Inventory
  createSupplier: (input: Omit<Supplier, 'id' | 'tenantId'>) => Supplier;
  createPurchaseOrder: (input: Omit<PurchaseOrder, 'id' | 'tenantId' | 'poNumber' | 'createdAt'>) => PurchaseOrder;
  updatePurchaseOrderStatus: (poId: string, status: PurchaseOrder['status']) => void;
  recordInventoryTransaction: (input: {
    materialId: string;
    type: 'stock_in' | 'stock_out';
    quantity: number;
    projectId?: string;
    reference: string;
  }) => void;
  // Finance
  createInvoice: (input: Omit<Invoice, 'id' | 'tenantId' | 'invoiceNumber' | 'paidAmount' | 'status'>) => Invoice;
  createPayment: (input: Omit<Payment, 'id' | 'tenantId' | 'paymentCode'>) => Payment;
  createExpense: (input: Omit<Expense, 'id' | 'tenantId'>) => Expense;
  // Employees
  createEmployee: (input: Omit<Employee, 'id' | 'tenantId' | 'employeeCode' | 'avatarInitials'>) => Employee;
  updateEmployee: (employeeId: string, patch: Partial<Employee>) => void;
  // Website CMS & Branding
  updateWebsiteContent: (patch: Partial<WebsiteContent>) => void;
  updateTenantBranding: (patch: Partial<TenantBranding>) => void;
  // Notifications
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  // Super Admin
  toggleTenantFeature: (tenantId: TenantId, feature: keyof TenantFeatureFlags) => void;
  updateTenantStatus: (tenantId: TenantId, status: Tenant['status'], planId?: Tenant['planId']) => void;
  createDemoTenant: (input: {
    companyName: string;
    category: string;
    location: string;
    themeLabel: string;
    primaryColor: string;
    accentColor: string;
    planId: Tenant['planId'];
  }) => void;
}

const AppStoreContext = createContext<AppStoreContextValue | null>(null);

const DEFAULT_MILESTONE_STAGES: { title: string; stage: ProjectStage; offsetDays: number }[] = [
  { title: 'Project Confirmation & Advance', stage: 'Project Confirmation', offsetDays: 2 },
  { title: 'Laser Site Measurement', stage: 'Site Measurement', offsetDays: 6 },
  { title: '2D/3D Design Planning', stage: 'Design Planning', offsetDays: 14 },
  { title: 'Client Design Approval', stage: 'Design Approval', offsetDays: 20 },
  { title: 'Material Procurement', stage: 'Material Procurement', offsetDays: 28 },
  { title: 'Factory Manufacturing', stage: 'Manufacturing', offsetDays: 42 },
  { title: 'On-Site Installation', stage: 'Installation', offsetDays: 56 },
  { title: 'Quality Inspection', stage: 'Quality Inspection', offsetDays: 62 },
  { title: 'Final Project Handover', stage: 'Project Handover', offsetDays: 65 },
];

const SERVER_SNAPSHOT: PlatformStore = createInitialStore();
let clientCache: PlatformStore | null = null;
const storeListeners = new Set<() => void>();

function getClientSnapshot(): PlatformStore {
  if (typeof window === 'undefined') return SERVER_SNAPSHOT;
  if (!clientCache) {
    clientCache = loadStore();
  }
  return clientCache;
}

function getServerSnapshot(): PlatformStore {
  return SERVER_SNAPSHOT;
}

function subscribeStore(listener: () => void): () => void {
  storeListeners.add(listener);
  return () => storeListeners.delete(listener);
}

function emitStoreChange() {
  for (const listener of storeListeners) listener();
}

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  const store = useSyncExternalStore(subscribeStore, getClientSnapshot, getServerSnapshot);
  const hydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const commit = useCallback((updater: (prev: PlatformStore) => PlatformStore) => {
    const prev = getClientSnapshot();
    const next = updater(prev);
    clientCache = next;
    saveStore(next);
    emitStoreChange();
  }, []);

  const activeTenant = useMemo(
    () => store.tenants.find((t) => t.id === store.activeTenantId) ?? store.tenants[0],
    [store.tenants, store.activeTenantId]
  );

  // Sync CSS variables to document root for tenant branding
  useEffect(() => {
    if (typeof document === 'undefined' || !activeTenant) return;
    const b = activeTenant.branding;
    const root = document.documentElement;
    root.style.setProperty('--brand-primary', b.primaryColor);
    root.style.setProperty('--brand-secondary', b.secondaryColor);
    root.style.setProperty('--brand-accent', b.accentColor);
    root.style.setProperty('--brand-bg', b.backgroundColor);
    root.style.setProperty('--brand-surface', b.surfaceColor);
    root.style.setProperty('--brand-text', b.textColor);
    root.style.setProperty('--brand-muted', b.mutedTextColor);
    root.style.setProperty('--brand-border', b.borderColor);
    const headingVar =
      b.headingFont === 'Cormorant Garamond'
        ? 'var(--font-cormorant), serif'
        : b.headingFont === 'Plus Jakarta Sans'
        ? 'var(--font-jakarta), sans-serif'
        : 'var(--font-playfair), Georgia, serif';
    const bodyVar =
      b.bodyFont === 'Inter' ? 'var(--font-inter), sans-serif' : 'var(--font-dm-sans), sans-serif';
    root.style.setProperty('--font-heading', headingVar);
    root.style.setProperty('--font-body', bodyVar);
  }, [activeTenant]);

  const activeWebsite = useMemo(
    () => store.websiteContents[activeTenant.id] ?? store.websiteContents['heaven-interiors'],
    [store.websiteContents, activeTenant.id]
  );

  const tid = activeTenant.id;
  const tenantLeads = useMemo(() => store.leads.filter((x) => x.tenantId === tid), [store.leads, tid]);
  const tenantCustomers = useMemo(() => store.customers.filter((x) => x.tenantId === tid && !x.archived), [store.customers, tid]);
  const tenantSiteVisits = useMemo(() => store.siteVisits.filter((x) => x.tenantId === tid), [store.siteVisits, tid]);
  const tenantDesignBriefs = useMemo(() => store.designBriefs.filter((x) => x.tenantId === tid), [store.designBriefs, tid]);
  const tenantMeasurements = useMemo(() => store.measurements.filter((x) => x.tenantId === tid), [store.measurements, tid]);
  const tenantDesignVersions = useMemo(() => store.designVersions.filter((x) => x.tenantId === tid), [store.designVersions, tid]);
  const tenantProducts = useMemo(() => store.products.filter((x) => x.tenantId === tid), [store.products, tid]);
  const tenantMaterials = useMemo(() => store.materials.filter((x) => x.tenantId === tid), [store.materials, tid]);
  const tenantBOQs = useMemo(() => store.boqs.filter((x) => x.tenantId === tid), [store.boqs, tid]);
  const tenantQuotations = useMemo(() => store.quotations.filter((x) => x.tenantId === tid), [store.quotations, tid]);
  const tenantProjects = useMemo(() => store.projects.filter((x) => x.tenantId === tid), [store.projects, tid]);
  const tenantTasks = useMemo(() => store.tasks.filter((x) => x.tenantId === tid), [store.tasks, tid]);
  const tenantSiteReports = useMemo(() => store.siteReports.filter((x) => x.tenantId === tid), [store.siteReports, tid]);
  const tenantSuppliers = useMemo(() => store.suppliers.filter((x) => x.tenantId === tid), [store.suppliers, tid]);
  const tenantPurchaseOrders = useMemo(() => store.purchaseOrders.filter((x) => x.tenantId === tid), [store.purchaseOrders, tid]);
  const tenantInventoryTx = useMemo(() => store.inventoryTransactions.filter((x) => x.tenantId === tid), [store.inventoryTransactions, tid]);
  const tenantInvoices = useMemo(() => store.invoices.filter((x) => x.tenantId === tid), [store.invoices, tid]);
  const tenantPayments = useMemo(() => store.payments.filter((x) => x.tenantId === tid), [store.payments, tid]);
  const tenantExpenses = useMemo(() => store.expenses.filter((x) => x.tenantId === tid), [store.expenses, tid]);
  const tenantEmployees = useMemo(() => store.employees.filter((x) => x.tenantId === tid), [store.employees, tid]);
  const tenantAttendance = useMemo(() => store.attendance.filter((x) => x.tenantId === tid), [store.attendance, tid]);
  const tenantNotifications = useMemo(() => store.notifications.filter((x) => x.tenantId === tid), [store.notifications, tid]);

  const switchTenant = useCallback(
    (tenantId: TenantId) => {
      commit((prev) => ({
        ...prev,
        activeTenantId: tenantId,
        session: prev.session ? { ...prev.session, tenantId } : null,
      }));
    },
    [commit]
  );

  const resetDemoData = useCallback(() => {
    const fresh = resetStore();
    clientCache = fresh;
    emitStoreChange();
  }, []);

  const loginAsRole = useCallback(
    (role: UserRole, customEmail?: string, customName?: string): AuthSession => {
      const preset = DEMO_ACCOUNTS.find((a) => a.role === role) ?? DEMO_ACCOUNTS[0];
      const matchedCustomer =
        role === 'customer'
          ? store.customers.find(
              (c) =>
                c.tenantId === store.activeTenantId &&
                (customEmail ? c.email.toLowerCase() === customEmail.toLowerCase() : c.name.toLowerCase().includes('arun'))
            ) ?? store.customers.find((c) => c.tenantId === store.activeTenantId)
          : undefined;
      const session: AuthSession = {
        userId: preset.id,
        role,
        tenantId: store.activeTenantId,
        name: customName || matchedCustomer?.name || preset.name,
        email: customEmail || matchedCustomer?.email || preset.email,
        customerId: matchedCustomer?.id,
        loggedInAt: new Date().toISOString(),
      };
      commit((prev) => ({ ...prev, session }));
      return session;
    },
    [commit, store.activeTenantId, store.customers]
  );

  const loginAsCustomer = useCallback(
    (customerId: string): AuthSession | null => {
      const customer = store.customers.find((c) => c.id === customerId);
      if (!customer) return null;
      const session: AuthSession = {
        userId: `cust-usr-${customer.id}`,
        role: 'customer',
        tenantId: customer.tenantId,
        name: customer.name,
        email: customer.email,
        customerId: customer.id,
        loggedInAt: new Date().toISOString(),
      };
      commit((prev) => ({ ...prev, activeTenantId: customer.tenantId, session }));
      return session;
    },
    [commit, store.customers]
  );

  const logout = useCallback(() => {
    commit((prev) => ({ ...prev, session: null }));
  }, [commit]);

  const createLead: AppStoreContextValue['createLead'] = useCallback(
    (input) => {
      const defaultEmp = store.employees.find((e) => e.tenantId === tid && e.role === 'sales') ?? store.employees.find((e) => e.tenantId === tid);
      const lead: Lead = {
        id: generateId('lead'),
        tenantId: tid,
        leadCode: `LD-${new Date().getFullYear()}-${String(store.leads.length + 105)}`,
        customerName: input.customerName,
        phone: input.phone,
        email: input.email,
        location: input.location,
        propertyType: input.propertyType,
        serviceRequirement: input.serviceRequirement,
        bedrooms: input.bedrooms,
        estimatedBudget: Number(input.estimatedBudget) || 0,
        source: input.source,
        assignedEmployeeId: input.assignedEmployeeId || defaultEmp?.id || 'emp-hi-2',
        createdAt: new Date().toISOString().slice(0, 10),
        followUpDate: input.followUpDate || new Date(Date.now() + 86400000).toISOString().slice(0, 10),
        status: 'new_enquiry',
        notes: input.notes || '',
        activities: [
          {
            id: generateId('act'),
            date: new Date().toISOString().slice(0, 10),
            actor: input.source === 'Website' ? 'Public Website' : store.session?.name || 'Admin',
            action: `New enquiry logged from ${input.source}`,
            notes: input.serviceRequirement,
          },
        ],
      };

      const notif = {
        id: generateId('ntf'),
        tenantId: tid,
        title: 'New Interior Enquiry',
        message: `${lead.customerName} (${lead.location}) requested ${lead.serviceRequirement}.`,
        category: 'enquiry' as const,
        href: `/admin/leads/${lead.id}`,
        createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
        read: false,
      };

      commit((prev) => ({
        ...prev,
        leads: [lead, ...prev.leads],
        notifications: [notif, ...prev.notifications],
      }));
      return lead;
    },
    [commit, store.employees, store.leads.length, store.session?.name, tid]
  );

  const updateLead = useCallback(
    (leadId: string, patch: Partial<Lead>, activityNote?: string) => {
      commit((prev) => ({
        ...prev,
        leads: prev.leads.map((lead) => {
          if (lead.id !== leadId) return lead;
          const nextActivities = activityNote
            ? [
                {
                  id: generateId('act'),
                  date: new Date().toISOString().slice(0, 10),
                  actor: prev.session?.name || 'Sales Executive',
                  action: activityNote,
                },
                ...lead.activities,
              ]
            : lead.activities;
          return { ...lead, ...patch, activities: nextActivities };
        }),
      }));
    },
    [commit]
  );

  const deleteLead = useCallback(
    (leadId: string) => {
      commit((prev) => ({
        ...prev,
        leads: prev.leads.filter((l) => l.id !== leadId),
      }));
    },
    [commit]
  );

  const convertLeadToCustomer = useCallback(
    (leadId: string): Customer | null => {
      const lead = store.leads.find((l) => l.id === leadId);
      if (!lead) return null;
      if (lead.convertedCustomerId) {
        return store.customers.find((c) => c.id === lead.convertedCustomerId) ?? null;
      }
      const customer: Customer = {
        id: generateId('cust'),
        tenantId: lead.tenantId,
        customerCode: `CUST-${String(store.customers.length + 101)}`,
        name: lead.customerName,
        phone: lead.phone,
        email: lead.email,
        address: lead.location,
        city: lead.location.split(',').pop()?.trim() || lead.location,
        propertyType: lead.propertyType,
        projectRequirements: `${lead.bedrooms ? `${lead.bedrooms} ` : ''}${lead.serviceRequirement}`,
        budget: lead.estimatedBudget,
        source: lead.source,
        assignedEmployeeId: lead.assignedEmployeeId,
        customerSince: new Date().toISOString().slice(0, 10),
        notes: lead.notes,
        originLeadId: lead.id,
      };
      commit((prev) => ({
        ...prev,
        customers: [customer, ...prev.customers],
        leads: prev.leads.map((l) =>
          l.id === leadId
            ? {
                ...l,
                status: 'won' as LeadStatus,
                convertedCustomerId: customer.id,
                activities: [
                  {
                    id: generateId('act'),
                    date: new Date().toISOString().slice(0, 10),
                    actor: prev.session?.name || 'CRM System',
                    action: `Converted lead to Customer (${customer.customerCode})`,
                  },
                  ...l.activities,
                ],
              }
            : l
        ),
      }));
      return customer;
    },
    [commit, store.customers, store.leads]
  );

  const createCustomer: AppStoreContextValue['createCustomer'] = useCallback(
    (input) => {
      const customer: Customer = {
        ...input,
        id: generateId('cust'),
        tenantId: tid,
        customerCode: `CUST-${String(store.customers.length + 101)}`,
        customerSince: new Date().toISOString().slice(0, 10),
      };
      commit((prev) => ({ ...prev, customers: [customer, ...prev.customers] }));
      return customer;
    },
    [commit, store.customers.length, tid]
  );

  const updateCustomer = useCallback(
    (customerId: string, patch: Partial<Customer>) => {
      commit((prev) => ({
        ...prev,
        customers: prev.customers.map((c) => (c.id === customerId ? { ...c, ...patch } : c)),
      }));
    },
    [commit]
  );

  const deleteCustomer = useCallback(
    (customerId: string) => {
      commit((prev) => ({
        ...prev,
        customers: prev.customers.map((c) => (c.id === customerId ? { ...c, archived: true } : c)),
      }));
    },
    [commit]
  );

  const createSiteVisit: AppStoreContextValue['createSiteVisit'] = useCallback(
    (input) => {
      const visit: SiteVisit = { ...input, id: generateId('sv'), tenantId: tid };
      commit((prev) => ({
        ...prev,
        siteVisits: [visit, ...prev.siteVisits],
        notifications: [
          {
            id: generateId('ntf'),
            tenantId: tid,
            title: 'Site Visit Scheduled',
            message: `${visit.customerName} on ${visit.visitDate} at ${visit.visitTime}`,
            category: 'site_visit',
            href: '/admin/site-visits',
            createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
            read: false,
          },
          ...prev.notifications,
        ],
      }));
      return visit;
    },
    [commit, tid]
  );

  const updateSiteVisit = useCallback(
    (visitId: string, patch: Partial<SiteVisit>) => {
      commit((prev) => ({
        ...prev,
        siteVisits: prev.siteVisits.map((v) => (v.id === visitId ? { ...v, ...patch } : v)),
      }));
    },
    [commit]
  );

  const completeSiteVisit = useCallback(
    (visitId: string, reportSummary: string, measurementNotes?: string) => {
      commit((prev) => ({
        ...prev,
        siteVisits: prev.siteVisits.map((v) =>
          v.id === visitId
            ? {
                ...v,
                status: 'Completed' as SiteVisitStatus,
                reportSummary,
                measurementNotes: measurementNotes ?? v.measurementNotes,
              }
            : v
        ),
      }));
    },
    [commit]
  );

  const createDesignBrief: AppStoreContextValue['createDesignBrief'] = useCallback(
    (input) => {
      const brief: DesignBrief = {
        ...input,
        id: generateId('db'),
        tenantId: tid,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      commit((prev) => ({ ...prev, designBriefs: [brief, ...prev.designBriefs] }));
      return brief;
    },
    [commit, tid]
  );

  const createMeasurement: AppStoreContextValue['createMeasurement'] = useCallback(
    (input) => {
      const measurement: Measurement = {
        ...input,
        id: generateId('meas'),
        tenantId: tid,
        recordedAt: new Date().toISOString().slice(0, 10),
      };
      commit((prev) => ({ ...prev, measurements: [measurement, ...prev.measurements] }));
      return measurement;
    },
    [commit, tid]
  );

  const createDesignVersion: AppStoreContextValue['createDesignVersion'] = useCallback(
    (input) => {
      const version: DesignVersion = {
        ...input,
        id: generateId('dv'),
        tenantId: tid,
        status: 'Pending approval',
        submittedAt: new Date().toISOString().slice(0, 10),
      };
      commit((prev) => ({
        ...prev,
        designVersions: [version, ...prev.designVersions],
        notifications: [
          {
            id: generateId('ntf'),
            tenantId: tid,
            title: 'New Design Submitted',
            message: `${version.title} (v${version.versionNumber}) awaiting customer approval.`,
            category: 'design',
            href: '/admin/design-approvals',
            createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
            read: false,
          },
          ...prev.notifications,
        ],
      }));
      return version;
    },
    [commit, tid]
  );

  const updateDesignApproval = useCallback(
    (versionId: string, status: DesignApprovalStatus, customerComments?: string) => {
      commit((prev) => ({
        ...prev,
        designVersions: prev.designVersions.map((dv) =>
          dv.id === versionId
            ? {
                ...dv,
                status,
                customerComments: customerComments ?? dv.customerComments,
                reviewedAt: new Date().toISOString().slice(0, 10),
              }
            : dv
        ),
      }));
    },
    [commit]
  );

  const createProduct: AppStoreContextValue['createProduct'] = useCallback(
    (input) => {
      const product: Product = {
        ...input,
        id: generateId('prod'),
        tenantId: tid,
        slug: `${slugify(input.name)}-${Math.random().toString(36).slice(2, 5)}`,
      };
      commit((prev) => ({ ...prev, products: [product, ...prev.products] }));
      return product;
    },
    [commit, tid]
  );

  const updateProduct = useCallback(
    (productId: string, patch: Partial<Product>) => {
      commit((prev) => ({
        ...prev,
        products: prev.products.map((p) => (p.id === productId ? { ...p, ...patch } : p)),
      }));
    },
    [commit]
  );

  const deleteProduct = useCallback(
    (productId: string) => {
      commit((prev) => ({ ...prev, products: prev.products.filter((p) => p.id !== productId) }));
    },
    [commit]
  );

  const createMaterial: AppStoreContextValue['createMaterial'] = useCallback(
    (input) => {
      const mat: Material = { ...input, id: generateId('mat'), tenantId: tid };
      commit((prev) => ({ ...prev, materials: [mat, ...prev.materials] }));
      return mat;
    },
    [commit, tid]
  );

  const updateMaterial = useCallback(
    (materialId: string, patch: Partial<Material>) => {
      commit((prev) => ({
        ...prev,
        materials: prev.materials.map((m) => (m.id === materialId ? { ...m, ...patch } : m)),
      }));
    },
    [commit]
  );

  const deleteMaterial = useCallback(
    (materialId: string) => {
      commit((prev) => ({ ...prev, materials: prev.materials.filter((m) => m.id !== materialId) }));
    },
    [commit]
  );

  const saveBOQ: AppStoreContextValue['saveBOQ'] = useCallback(
    (input) => {
      const now = new Date().toISOString().slice(0, 10);
      if (input.id) {
        const updated: BOQ = {
          ...(store.boqs.find((b) => b.id === input.id) as BOQ),
          ...input,
          id: input.id,
          tenantId: tid,
          updatedAt: now,
        };
        commit((prev) => ({
          ...prev,
          boqs: prev.boqs.map((b) => (b.id === input.id ? updated : b)),
        }));
        return updated;
      }
      const created: BOQ = {
        ...input,
        id: generateId('boq'),
        tenantId: tid,
        boqNumber: `BOQ-${activeTenant.branding.initials}-${new Date().getFullYear()}-${String(store.boqs.length + 20)}`,
        createdAt: now,
        updatedAt: now,
      };
      commit((prev) => ({ ...prev, boqs: [created, ...prev.boqs] }));
      return created;
    },
    [activeTenant.branding.initials, commit, store.boqs, tid]
  );

  const generateQuotationFromBOQ: AppStoreContextValue['generateQuotationFromBOQ'] = useCallback(
    (boqId, opts) => {
      const boq = store.boqs.find((b) => b.id === boqId);
      if (!boq) return null;
      const customer = store.customers.find((c) => c.id === boq.customerId);
      const totals = calculateBOQTotals({
        items: boq.items,
        transportation: boq.transportation,
        miscellaneous: boq.miscellaneous,
        discountType: boq.discountType,
        discountValue: boq.discountValue,
        taxConfig: boq.taxConfig,
      });
      const issueDate = opts?.issueDate || new Date().toISOString().slice(0, 10);
      const expiryDate = opts?.expiryDate || new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);

      const quotation: Quotation = {
        id: generateId('qt'),
        tenantId: boq.tenantId,
        quotationNumber: `QT-${activeTenant.branding.initials}-${new Date().getFullYear()}-${String(store.quotations.length + 55)}`,
        boqId: boq.id,
        customerId: boq.customerId,
        customerName: customer?.name || boq.customerName,
        customerPhone: customer?.phone || '',
        customerEmail: customer?.email || '',
        customerAddress: customer?.address || '',
        projectTitle: boq.title,
        issueDate,
        expiryDate,
        status: 'Sent',
        version: 1,
        items: boq.items,
        materialTotal: totals.materialTotal,
        labourTotal: totals.labourTotal,
        transportation: totals.transportation,
        miscellaneous: totals.miscellaneous,
        discountAmount: totals.discountAmount,
        taxableAmount: totals.taxableAmount,
        cgstAmount: totals.cgstAmount,
        sgstAmount: totals.sgstAmount,
        igstAmount: totals.igstAmount,
        grandTotal: totals.grandTotal,
        taxConfig: boq.taxConfig,
        paymentSchedule: [
          '40% Booking & Procurement Advance',
          '30% On Carcass & False Ceiling Completion',
          '20% On Shutter & Hardware Installation',
          '10% On Final Handover & Snag Closure',
        ],
        termsAndConditions: [
          'Quotation valid for 30 days from date of issue.',
          'All timber & BWP plywood sourced from certified mills.',
          'Any scope additions outside this BOQ will be billed via variation order.',
        ],
      };

      commit((prev) => ({
        ...prev,
        quotations: [quotation, ...prev.quotations],
        boqs: prev.boqs.map((b) => (b.id === boq.id ? { ...b, status: 'Converted', quotationId: quotation.id } : b)),
      }));
      return quotation;
    },
    [activeTenant.branding.initials, commit, store.boqs, store.customers, store.quotations.length]
  );

  const updateQuotationStatus = useCallback(
    (quotationId: string, status: Quotation['status'], feedback?: string) => {
      commit((prev) => ({
        ...prev,
        quotations: prev.quotations.map((q) =>
          q.id === quotationId ? { ...q, status, customerFeedback: feedback ?? q.customerFeedback } : q
        ),
      }));
    },
    [commit]
  );

  const acceptQuotation = useCallback(
    (quotationId: string) => {
      commit((prev) => {
        const qt = prev.quotations.find((q) => q.id === quotationId);
        return {
          ...prev,
          quotations: prev.quotations.map((q) => (q.id === quotationId ? { ...q, status: 'Accepted' } : q)),
          notifications: qt
            ? [
                {
                  id: generateId('ntf'),
                  tenantId: qt.tenantId,
                  title: 'Quotation Accepted by Customer',
                  message: `${qt.customerName} accepted ${qt.quotationNumber} — ready to convert into a project.`,
                  category: 'payment',
                  href: `/admin/quotations/${qt.id}`,
                  createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
                  read: false,
                },
                ...prev.notifications,
              ]
            : prev.notifications,
        };
      });
    },
    [commit]
  );

  const rejectQuotation = useCallback(
    (quotationId: string, feedback?: string) => {
      commit((prev) => ({
        ...prev,
        quotations: prev.quotations.map((q) =>
          q.id === quotationId ? { ...q, status: 'Rejected', customerFeedback: feedback } : q
        ),
      }));
    },
    [commit]
  );

  const duplicateQuotation = useCallback(
    (quotationId: string): Quotation | null => {
      const src = store.quotations.find((q) => q.id === quotationId);
      if (!src) return null;
      const copy: Quotation = {
        ...structuredClone(src),
        id: generateId('qt'),
        quotationNumber: `${src.quotationNumber}-R${src.version + 1}`,
        version: src.version + 1,
        status: 'Draft',
        projectId: undefined,
        issueDate: new Date().toISOString().slice(0, 10),
      };
      commit((prev) => ({ ...prev, quotations: [copy, ...prev.quotations] }));
      return copy;
    },
    [commit, store.quotations]
  );

  const convertQuotationToProject = useCallback(
    (quotationId: string): Project | null => {
      const qt = store.quotations.find((q) => q.id === quotationId);
      if (!qt) return null;
      if (qt.projectId) {
        return store.projects.find((p) => p.id === qt.projectId) ?? null;
      }
      const pm = store.employees.find((e) => e.tenantId === qt.tenantId && e.role === 'project_manager') ?? store.employees.find((e) => e.tenantId === qt.tenantId);
      const customer = store.customers.find((c) => c.id === qt.customerId);
      const startDate = new Date().toISOString().slice(0, 10);
      const milestones = DEFAULT_MILESTONE_STAGES.map((m, i) => ({
        id: generateId('ms'),
        title: m.title,
        stage: m.stage,
        dueDate: new Date(Date.now() + m.offsetDays * 86400000).toISOString().slice(0, 10),
        status: (i === 0 ? 'Completed' : i === 1 ? 'In Progress' : 'Pending') as 'Completed' | 'In Progress' | 'Pending',
        completedAt: i === 0 ? startDate : undefined,
      }));

      const project: Project = {
        id: generateId('proj'),
        tenantId: qt.tenantId,
        projectCode: `PRJ-${activeTenant.branding.initials}-${String(store.projects.length + 15)}`,
        name: qt.projectTitle,
        customerId: qt.customerId,
        customerName: qt.customerName,
        quotationId: qt.id,
        projectType: customer?.propertyType || 'Full Home Interiors',
        location: customer?.city || qt.customerAddress,
        contractValue: qt.grandTotal,
        startDate,
        expectedCompletion: new Date(Date.now() + 65 * 86400000).toISOString().slice(0, 10),
        projectManagerId: pm?.id || 'emp-hi-4',
        assignedTeamIds: [pm?.id || 'emp-hi-4'],
        stage: 'Project Confirmation',
        status: 'Active',
        progressPercentage: calculateProjectProgress(milestones, []),
        milestones,
        photos: [],
        documents: [
          {
            id: generateId('doc'),
            name: `Approved_Quotation_${qt.quotationNumber}.pdf`,
            type: 'Quotation',
            size: '1.2 MB',
            uploadedAt: startDate,
          },
        ],
        notes: `Created from accepted quotation ${qt.quotationNumber}.`,
      };

      // Also auto-generate initial 40% advance invoice so accountant/customer can act immediately
      const advanceAmount = Math.round(qt.grandTotal * 0.4);
      const advanceInvoice: Invoice = {
        id: generateId('inv'),
        tenantId: qt.tenantId,
        invoiceNumber: `INV-${activeTenant.branding.initials}-${new Date().getFullYear()}-${String(store.invoices.length + 120)}`,
        customerId: qt.customerId,
        customerName: qt.customerName,
        projectId: project.id,
        projectName: project.name,
        issueDate: startDate,
        dueDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
        subtotal: Math.round(advanceAmount / 1.18),
        taxAmount: advanceAmount - Math.round(advanceAmount / 1.18),
        totalAmount: advanceAmount,
        paidAmount: 0,
        status: 'Sent',
        description: '40% Project Booking & Procurement Advance',
      };

      commit((prev) => ({
        ...prev,
        projects: [project, ...prev.projects],
        invoices: [advanceInvoice, ...prev.invoices],
        quotations: prev.quotations.map((q) => (q.id === qt.id ? { ...q, status: 'Accepted', projectId: project.id } : q)),
      }));
      return project;
    },
    [activeTenant.branding.initials, commit, store.customers, store.employees, store.invoices.length, store.projects, store.quotations]
  );

  const createProject: AppStoreContextValue['createProject'] = useCallback(
    (input) => {
      const project: Project = {
        ...input,
        id: generateId('proj'),
        tenantId: tid,
        projectCode: `PRJ-${activeTenant.branding.initials}-${String(store.projects.length + 15)}`,
      };
      commit((prev) => ({ ...prev, projects: [project, ...prev.projects] }));
      return project;
    },
    [activeTenant.branding.initials, commit, store.projects.length, tid]
  );

  const updateProject = useCallback(
    (projectId: string, patch: Partial<Project>) => {
      commit((prev) => ({
        ...prev,
        projects: prev.projects.map((p) => (p.id === projectId ? { ...p, ...patch } : p)),
      }));
    },
    [commit]
  );

  const updateMilestoneStatus = useCallback(
    (projectId: string, milestoneId: string, status: 'Completed' | 'In Progress' | 'Pending') => {
      commit((prev) => ({
        ...prev,
        projects: prev.projects.map((p) => {
          if (p.id !== projectId) return p;
          const milestones = p.milestones.map((m) =>
            m.id === milestoneId
              ? { ...m, status, completedAt: status === 'Completed' ? new Date().toISOString().slice(0, 10) : undefined }
              : m
          );
          const projTasks = prev.tasks.filter((t) => t.projectId === projectId);
          const progressPercentage = calculateProjectProgress(milestones, projTasks);
          const allDone = milestones.length > 0 && milestones.every((m) => m.status === 'Completed');
          const latestActive = [...milestones].reverse().find((m) => m.status !== 'Pending')?.stage ?? p.stage;
          return {
            ...p,
            milestones,
            progressPercentage,
            stage: allDone ? 'Project Handover' : latestActive,
            status: allDone ? 'Completed' : p.status,
          };
        }),
      }));
    },
    [commit]
  );

  const addProjectPhoto = useCallback(
    (projectId: string, url: string, caption: string) => {
      commit((prev) => ({
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === projectId
            ? {
                ...p,
                photos: [
                  { id: generateId('ph'), url, caption, uploadedAt: new Date().toISOString().slice(0, 10) },
                  ...p.photos,
                ],
              }
            : p
        ),
      }));
    },
    [commit]
  );

  const createTask: AppStoreContextValue['createTask'] = useCallback(
    (input) => {
      const task: Task = { ...input, id: generateId('tsk'), tenantId: tid };
      commit((prev) => {
        const nextTasks = [task, ...prev.tasks];
        return {
          ...prev,
          tasks: nextTasks,
          projects: prev.projects.map((p) =>
            p.id === task.projectId
              ? {
                  ...p,
                  progressPercentage: calculateProjectProgress(
                    p.milestones,
                    nextTasks.filter((t) => t.projectId === p.id)
                  ),
                }
              : p
          ),
        };
      });
      return task;
    },
    [commit, tid]
  );

  const updateTask = useCallback(
    (taskId: string, patch: Partial<Task>) => {
      commit((prev) => {
        const nextTasks = prev.tasks.map((t) => (t.id === taskId ? { ...t, ...patch } : t));
        const target = nextTasks.find((t) => t.id === taskId);
        return {
          ...prev,
          tasks: nextTasks,
          projects: target
            ? prev.projects.map((p) =>
                p.id === target.projectId
                  ? {
                      ...p,
                      progressPercentage: calculateProjectProgress(
                        p.milestones,
                        nextTasks.filter((t) => t.projectId === p.id)
                      ),
                    }
                  : p
              )
            : prev.projects,
        };
      });
    },
    [commit]
  );

  const deleteTask = useCallback(
    (taskId: string) => {
      commit((prev) => ({ ...prev, tasks: prev.tasks.filter((t) => t.id !== taskId) }));
    },
    [commit]
  );

  const createSiteReport: AppStoreContextValue['createSiteReport'] = useCallback(
    (input) => {
      const report: SiteReport = { ...input, id: generateId('sr'), tenantId: tid };
      commit((prev) => ({
        ...prev,
        siteReports: [report, ...prev.siteReports],
        projects: prev.projects.map((p) =>
          p.id === report.projectId && report.photos.length > 0
            ? {
                ...p,
                photos: [
                  ...report.photos.map((url) => ({
                    id: generateId('ph'),
                    url,
                    caption: `Site report (${report.reportDate}): ${report.workCompleted.slice(0, 60)}`,
                    uploadedAt: report.reportDate,
                  })),
                  ...p.photos,
                ],
              }
            : p
        ),
      }));
      return report;
    },
    [commit, tid]
  );

  const createSupplier: AppStoreContextValue['createSupplier'] = useCallback(
    (input) => {
      const supplier: Supplier = { ...input, id: generateId('sup'), tenantId: tid };
      commit((prev) => ({ ...prev, suppliers: [supplier, ...prev.suppliers] }));
      return supplier;
    },
    [commit, tid]
  );

  const createPurchaseOrder: AppStoreContextValue['createPurchaseOrder'] = useCallback(
    (input) => {
      const po: PurchaseOrder = {
        ...input,
        id: generateId('po'),
        tenantId: tid,
        poNumber: `PO-${activeTenant.branding.initials}-${new Date().getFullYear()}-${String(store.purchaseOrders.length + 90)}`,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      commit((prev) => ({ ...prev, purchaseOrders: [po, ...prev.purchaseOrders] }));
      return po;
    },
    [activeTenant.branding.initials, commit, store.purchaseOrders.length, tid]
  );

  const updatePurchaseOrderStatus = useCallback(
    (poId: string, status: PurchaseOrder['status']) => {
      commit((prev) => ({
        ...prev,
        purchaseOrders: prev.purchaseOrders.map((p) => (p.id === poId ? { ...p, status } : p)),
      }));
    },
    [commit]
  );

  const recordInventoryTransaction: AppStoreContextValue['recordInventoryTransaction'] = useCallback(
    (input) => {
      const mat = store.materials.find((m) => m.id === input.materialId);
      if (!mat) return;
      const tx = {
        id: generateId('itx'),
        tenantId: tid,
        materialId: mat.id,
        materialName: mat.name,
        type: input.type,
        quantity: input.quantity,
        projectId: input.projectId,
        reference: input.reference,
        date: new Date().toISOString().slice(0, 10),
      };
      commit((prev) => ({
        ...prev,
        inventoryTransactions: [tx, ...prev.inventoryTransactions],
        materials: prev.materials.map((m) =>
          m.id === mat.id
            ? {
                ...m,
                stockQuantity:
                  input.type === 'stock_in'
                    ? m.stockQuantity + input.quantity
                    : Math.max(0, m.stockQuantity - input.quantity),
              }
            : m
        ),
      }));
    },
    [commit, store.materials, tid]
  );

  const createInvoice: AppStoreContextValue['createInvoice'] = useCallback(
    (input) => {
      const inv: Invoice = {
        ...input,
        id: generateId('inv'),
        tenantId: tid,
        invoiceNumber: `INV-${activeTenant.branding.initials}-${new Date().getFullYear()}-${String(store.invoices.length + 120)}`,
        paidAmount: 0,
        status: 'Sent',
      };
      commit((prev) => ({ ...prev, invoices: [inv, ...prev.invoices] }));
      return inv;
    },
    [activeTenant.branding.initials, commit, store.invoices.length, tid]
  );

  const createPayment: AppStoreContextValue['createPayment'] = useCallback(
    (input) => {
      const payment: Payment = {
        ...input,
        id: generateId('pay'),
        tenantId: tid,
        paymentCode: `RCPT-${activeTenant.branding.initials}-${String(store.payments.length + 430)}`,
      };
      commit((prev) => ({
        ...prev,
        payments: [payment, ...prev.payments],
        invoices: prev.invoices.map((inv) => {
          if (inv.id !== payment.invoiceId) return inv;
          const nextPaid = inv.paidAmount + payment.amount;
          const status = nextPaid >= inv.totalAmount ? 'Paid' : nextPaid > 0 ? 'Partially Paid' : inv.status;
          return { ...inv, paidAmount: nextPaid, status };
        }),
      }));
      return payment;
    },
    [activeTenant.branding.initials, commit, store.payments.length, tid]
  );

  const createExpense: AppStoreContextValue['createExpense'] = useCallback(
    (input) => {
      const expense: Expense = { ...input, id: generateId('exp'), tenantId: tid };
      commit((prev) => ({ ...prev, expenses: [expense, ...prev.expenses] }));
      return expense;
    },
    [commit, tid]
  );

  const createEmployee: AppStoreContextValue['createEmployee'] = useCallback(
    (input) => {
      const employee: Employee = {
        ...input,
        id: generateId('emp'),
        tenantId: tid,
        employeeCode: `${activeTenant.branding.initials}-EMP-${String(store.employees.length + 10)}`,
        avatarInitials: getInitials(input.name),
      };
      commit((prev) => ({ ...prev, employees: [employee, ...prev.employees] }));
      return employee;
    },
    [activeTenant.branding.initials, commit, store.employees.length, tid]
  );

  const updateEmployee = useCallback(
    (employeeId: string, patch: Partial<Employee>) => {
      commit((prev) => ({
        ...prev,
        employees: prev.employees.map((e) => (e.id === employeeId ? { ...e, ...patch } : e)),
      }));
    },
    [commit]
  );

  const updateWebsiteContent = useCallback(
    (patch: Partial<WebsiteContent>) => {
      commit((prev) => ({
        ...prev,
        websiteContents: {
          ...prev.websiteContents,
          [tid]: {
            ...(prev.websiteContents[tid] ?? prev.websiteContents['heaven-interiors']),
            ...patch,
          },
        },
      }));
    },
    [commit, tid]
  );

  const updateTenantBranding = useCallback(
    (patch: Partial<TenantBranding>) => {
      commit((prev) => ({
        ...prev,
        tenants: prev.tenants.map((t) => (t.id === tid ? { ...t, branding: { ...t.branding, ...patch } } : t)),
      }));
    },
    [commit, tid]
  );

  const markNotificationRead = useCallback(
    (id: string) => {
      commit((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
      }));
    },
    [commit]
  );

  const markAllNotificationsRead = useCallback(() => {
    commit((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.tenantId === tid ? { ...n, read: true } : n)),
    }));
  }, [commit, tid]);

  const toggleTenantFeature = useCallback(
    (tenantId: TenantId, feature: keyof TenantFeatureFlags) => {
      commit((prev) => {
        const target = prev.tenants.find((t) => t.id === tenantId);
        return {
          ...prev,
          tenants: prev.tenants.map((t) =>
            t.id === tenantId ? { ...t, features: { ...t.features, [feature]: !t.features[feature] } } : t
          ),
          superAdminLogs: [
            {
              id: generateId('log'),
              timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
              actor: prev.session?.name || 'KR Platform Admin',
              tenantName: target?.branding.companyName || tenantId,
              event: `Toggled feature flag "${feature}"`,
              severity: 'info',
            },
            ...prev.superAdminLogs,
          ],
        };
      });
    },
    [commit]
  );

  const updateTenantStatus = useCallback(
    (tenantId: TenantId, status: Tenant['status'], planId?: Tenant['planId']) => {
      commit((prev) => ({
        ...prev,
        tenants: prev.tenants.map((t) =>
          t.id === tenantId ? { ...t, status, planId: planId ?? t.planId } : t
        ),
      }));
    },
    [commit]
  );

  const createDemoTenant: AppStoreContextValue['createDemoTenant'] = useCallback(
    (input) => {
      const id = slugify(input.companyName) as TenantId;
      const newTenant: Tenant = {
        id,
        slug: id,
        status: 'active',
        planId: input.planId,
        subscriptionStatus: 'active',
        expiryDate: '2027-11-30',
        createdAt: new Date().toISOString().slice(0, 10),
        branding: {
          ...store.tenants[0].branding,
          companyName: input.companyName,
          initials: getInitials(input.companyName),
          category: input.category,
          location: input.location,
          themeLabel: input.themeLabel,
          primaryColor: input.primaryColor,
          accentColor: input.accentColor,
          email: `hello@${id}.demo`,
          website: `https://${id}.demo`,
        },
        features: { crm: true, inventory: true, customerPortal: true, advancedAnalytics: true, websiteCms: true },
        stats: { activeUsers: 4, storageUsedMb: 120, monthlyLeads: 0 },
      };
      commit((prev) => ({
        ...prev,
        tenants: [...prev.tenants, newTenant],
        websiteContents: {
          ...prev.websiteContents,
          [id]: {
            ...structuredClone(prev.websiteContents['heaven-interiors']),
            tenantId: id,
            introHeading: `${input.companyName} — ${input.themeLabel}`,
          },
        },
        superAdminLogs: [
          {
            id: generateId('log'),
            timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
            actor: prev.session?.name || 'KR Platform Admin',
            tenantName: input.companyName,
            event: `Provisioned new tenant (${input.planId} plan)`,
            severity: 'success',
          },
          ...prev.superAdminLogs,
        ],
      }));
    },
    [commit, store.tenants]
  );

  const value: AppStoreContextValue = {
    store,
    hydrated,
    activeTenant,
    activeWebsite,
    tenantLeads,
    tenantCustomers,
    tenantSiteVisits,
    tenantDesignBriefs,
    tenantMeasurements,
    tenantDesignVersions,
    tenantProducts,
    tenantMaterials,
    tenantBOQs,
    tenantQuotations,
    tenantProjects,
    tenantTasks,
    tenantSiteReports,
    tenantSuppliers,
    tenantPurchaseOrders,
    tenantInventoryTx,
    tenantInvoices,
    tenantPayments,
    tenantExpenses,
    tenantEmployees,
    tenantAttendance,
    tenantNotifications,
    switchTenant,
    resetDemoData,
    loginAsRole,
    loginAsCustomer,
    logout,
    createLead,
    updateLead,
    deleteLead,
    convertLeadToCustomer,
    createCustomer,
    updateCustomer,
    deleteCustomer,
    createSiteVisit,
    updateSiteVisit,
    completeSiteVisit,
    createDesignBrief,
    createMeasurement,
    createDesignVersion,
    updateDesignApproval,
    createProduct,
    updateProduct,
    deleteProduct,
    createMaterial,
    updateMaterial,
    deleteMaterial,
    saveBOQ,
    generateQuotationFromBOQ,
    updateQuotationStatus,
    acceptQuotation,
    rejectQuotation,
    duplicateQuotation,
    convertQuotationToProject,
    createProject,
    updateProject,
    updateMilestoneStatus,
    addProjectPhoto,
    createTask,
    updateTask,
    deleteTask,
    createSiteReport,
    createSupplier,
    createPurchaseOrder,
    updatePurchaseOrderStatus,
    recordInventoryTransaction,
    createInvoice,
    createPayment,
    createExpense,
    createEmployee,
    updateEmployee,
    updateWebsiteContent,
    updateTenantBranding,
    markNotificationRead,
    markAllNotificationsRead,
    toggleTenantFeature,
    updateTenantStatus,
    createDemoTenant,
  };

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>;
}

export function useAppStore() {
  const ctx = useContext(AppStoreContext);
  if (!ctx) {
    throw new Error('useAppStore must be used inside AppStoreProvider');
  }
  return ctx;
}
