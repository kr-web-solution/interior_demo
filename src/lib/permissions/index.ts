import type { UserRole } from '@/types';

export const ROLE_LABELS: Record<UserRole, string> = {
  owner: 'Company Owner',
  admin: 'Administrator',
  sales: 'Sales Executive',
  designer: 'Interior Designer',
  project_manager: 'Project Manager',
  accountant: 'Accountant',
  customer: 'Customer',
  super_admin: 'KR Super Admin',
};

export interface DemoAccountPreset {
  id: string;
  role: UserRole;
  name: string;
  email: string;
  passwordHint: string;
  description: string;
  defaultRedirect: string;
}

export const DEMO_ACCOUNTS: DemoAccountPreset[] = [
  {
    id: 'usr-owner',
    role: 'owner',
    name: 'Karthik Rajendran',
    email: 'owner@heaveninteriors.demo',
    passwordHint: 'demo1234',
    description: 'Full studio access across CRM, BOQ, projects, finance & CMS',
    defaultRedirect: '/admin/dashboard',
  },
  {
    id: 'usr-admin',
    role: 'admin',
    name: 'Meera Sundaram',
    email: 'admin@heaveninteriors.demo',
    passwordHint: 'demo1234',
    description: 'Operations, branding, user roles, website CMS & commercial approvals',
    defaultRedirect: '/admin/dashboard',
  },
  {
    id: 'usr-sales',
    role: 'sales',
    name: 'Praveen Kumar',
    email: 'sales@heaveninteriors.demo',
    passwordHint: 'demo1234',
    description: 'Lead pipeline, customer CRM, site visit scheduling & follow-ups',
    defaultRedirect: '/admin/leads',
  },
  {
    id: 'usr-designer',
    role: 'designer',
    name: 'Ananya Krishnan',
    email: 'design@heaveninteriors.demo',
    passwordHint: 'demo1234',
    description: 'Design briefs, site measurements, 3D gallery & client approvals',
    defaultRedirect: '/admin/design-approvals',
  },
  {
    id: 'usr-pm',
    role: 'project_manager',
    name: 'Senthil Nathan',
    email: 'pm@heaveninteriors.demo',
    passwordHint: 'demo1234',
    description: 'Projects, milestones, tasks, daily site reports & procurement',
    defaultRedirect: '/admin/projects',
  },
  {
    id: 'usr-accountant',
    role: 'accountant',
    name: 'Divya Bharathi',
    email: 'accounts@heaveninteriors.demo',
    passwordHint: 'demo1234',
    description: 'BOQ pricing, quotations, invoices, payments & expense tracking',
    defaultRedirect: '/admin/invoices',
  },
  {
    id: 'usr-customer',
    role: 'customer',
    name: 'Arun Kumar',
    email: 'arun.kumar@customer.demo',
    passwordHint: 'demo1234',
    description: 'Customer project portal for Coimbatore 2BHK home interior',
    defaultRedirect: '/customer/dashboard',
  },
  {
    id: 'usr-super',
    role: 'super_admin',
    name: 'KR Platform Admin',
    email: 'superadmin@krwebsolution.demo',
    passwordHint: 'demo1234',
    description: 'KR Web Solution multi-tenant SaaS administration console',
    defaultRedirect: '/super-admin',
  },
];

const ROLE_ALLOWED_PREFIXES: Record<UserRole, string[]> = {
  owner: ['/admin', '/customer', '/super-admin'],
  admin: ['/admin'],
  sales: ['/admin/dashboard', '/admin/leads', '/admin/customers', '/admin/site-visits', '/admin/quotations'],
  designer: [
    '/admin/dashboard',
    '/admin/site-visits',
    '/admin/design-briefs',
    '/admin/measurements',
    '/admin/design-approvals',
    '/admin/products',
    '/admin/materials',
    '/admin/projects',
  ],
  project_manager: [
    '/admin/dashboard',
    '/admin/projects',
    '/admin/tasks',
    '/admin/site-reports',
    '/admin/suppliers',
    '/admin/purchase-orders',
    '/admin/inventory',
    '/admin/employees',
    '/admin/attendance',
  ],
  accountant: [
    '/admin/dashboard',
    '/admin/boq',
    '/admin/quotations',
    '/admin/invoices',
    '/admin/payments',
    '/admin/expenses',
    '/admin/reports',
    '/admin/analytics',
    '/admin/customers',
  ],
  customer: ['/customer'],
  super_admin: ['/super-admin', '/admin'],
};

export function canAccessRoute(role: UserRole | undefined, pathname: string): boolean {
  if (!role) return false;
  if (role === 'owner' || role === 'admin') {
    if (pathname.startsWith('/super-admin')) return role === 'owner';
    return true;
  }
  const prefixes = ROLE_ALLOWED_PREFIXES[role] ?? [];
  return prefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}
