export type TenantId = 'heaven-interiors' | 'urban-modular' | 'apex-commercial';

export type UserRole =
  | 'owner'
  | 'admin'
  | 'sales'
  | 'designer'
  | 'project_manager'
  | 'accountant'
  | 'customer'
  | 'super_admin';

export interface TenantBranding {
  companyName: string;
  tagline: string;
  initials: string;
  category: string;
  location: string;
  themeLabel: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  surfaceColor: string;
  textColor: string;
  mutedTextColor: string;
  borderColor: string;
  headingFont: 'Playfair Display' | 'Cormorant Garamond' | 'Plus Jakarta Sans';
  bodyFont: 'DM Sans' | 'Inter';
  address: string;
  phone: string;
  whatsapp: string;
  email: string;
  website: string;
  businessHours: string;
  gstNumber: string;
  socialLinks: {
    instagram: string;
    facebook: string;
    linkedin: string;
    youtube: string;
  };
}

export interface TenantFeatureFlags {
  crm: boolean;
  inventory: boolean;
  customerPortal: boolean;
  advancedAnalytics: boolean;
  websiteCms: boolean;
}

export interface Tenant {
  id: TenantId;
  slug: string;
  status: 'active' | 'inactive' | 'trial';
  planId: 'starter' | 'growth' | 'enterprise';
  subscriptionStatus: 'active' | 'trial' | 'past_due';
  expiryDate: string;
  createdAt: string;
  branding: TenantBranding;
  features: TenantFeatureFlags;
  stats: {
    activeUsers: number;
    storageUsedMb: number;
    monthlyLeads: number;
  };
}

export interface DemoUser {
  id: string;
  tenantId: TenantId | 'platform';
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  department: string;
  avatarInitials: string;
  status: 'active' | 'inactive';
  customerId?: string;
}

export interface AuthSession {
  userId: string;
  role: UserRole;
  tenantId: TenantId;
  name: string;
  email: string;
  customerId?: string;
  loggedInAt: string;
}

export type LeadSource =
  | 'Website'
  | 'WhatsApp'
  | 'Phone'
  | 'Instagram'
  | 'Facebook'
  | 'Google'
  | 'Referral'
  | 'Walk-in';

export type LeadStatus =
  | 'new_enquiry'
  | 'contacted'
  | 'qualified'
  | 'site_visit_scheduled'
  | 'design_discussion'
  | 'quotation_sent'
  | 'negotiation'
  | 'won'
  | 'lost';

export interface LeadActivity {
  id: string;
  date: string;
  actor: string;
  action: string;
  notes?: string;
}

export interface Lead {
  id: string;
  tenantId: TenantId;
  leadCode: string;
  customerName: string;
  phone: string;
  email: string;
  location: string;
  propertyType: string;
  serviceRequirement: string;
  bedrooms?: string;
  estimatedBudget: number;
  source: LeadSource;
  assignedEmployeeId: string;
  createdAt: string;
  followUpDate: string;
  status: LeadStatus;
  notes: string;
  convertedCustomerId?: string;
  activities: LeadActivity[];
}

export interface Customer {
  id: string;
  tenantId: TenantId;
  customerCode: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  propertyType: string;
  projectRequirements: string;
  budget: number;
  source: LeadSource;
  assignedEmployeeId: string;
  customerSince: string;
  notes: string;
  archived?: boolean;
  originLeadId?: string;
}

export type SiteVisitStatus =
  | 'Scheduled'
  | 'Confirmed'
  | 'Completed'
  | 'Rescheduled'
  | 'Cancelled';

export interface SiteVisit {
  id: string;
  tenantId: TenantId;
  customerId: string;
  customerName: string;
  assignedDesignerId: string;
  visitDate: string;
  visitTime: string;
  siteLocation: string;
  status: SiteVisitStatus;
  purpose: string;
  measurementNotes: string;
  followUpNotes: string;
  reportSummary?: string;
  photos: string[];
}

export interface DesignBrief {
  id: string;
  tenantId: TenantId;
  customerId: string;
  projectName: string;
  roomDetails: string;
  stylePreference: string;
  budget: number;
  colourPreference: string;
  materialPreference: string;
  requirements: string;
  createdAt: string;
}

export interface Measurement {
  id: string;
  tenantId: TenantId;
  customerId: string;
  projectId?: string;
  roomName: string;
  length: number;
  width: number;
  height: number;
  unit: 'ft' | 'mm' | 'm';
  notes: string;
  referencePhotos: string[];
  recordedBy: string;
  recordedAt: string;
}

export type DesignApprovalStatus =
  | 'Pending approval'
  | 'Approved'
  | 'Revision requested'
  | 'Rejected';

export interface DesignVersion {
  id: string;
  tenantId: TenantId;
  customerId: string;
  projectId?: string;
  projectTitle: string;
  title: string;
  description: string;
  versionNumber: number;
  imageUrl: string;
  status: DesignApprovalStatus;
  customerComments?: string;
  submittedBy: string;
  submittedAt: string;
  reviewedAt?: string;
}

export type ProductCategory =
  | 'Modular Kitchen'
  | 'Wardrobes'
  | 'Furniture'
  | 'UPVC Products'
  | 'PVC Panels'
  | 'Ceiling Materials'
  | 'Wall Panels'
  | 'Hardware'
  | 'Decorative Finishes';

export interface Product {
  id: string;
  tenantId: TenantId;
  slug: string;
  name: string;
  sku: string;
  category: ProductCategory;
  description: string;
  images: string[];
  material: string;
  finish: string;
  availableFinishes: string[];
  dimensions: string;
  unit: string;
  costPrice: number;
  sellingPrice: number;
  availability: 'In Stock' | 'Made to Order' | 'Limited Stock';
  status: 'Active' | 'Draft';
  featured?: boolean;
}

export interface Material {
  id: string;
  tenantId: TenantId;
  sku: string;
  name: string;
  category: ProductCategory;
  supplierId: string;
  unit: string;
  purchaseCost: number;
  stockQuantity: number;
  reservedQuantity: number;
  minimumStock: number;
  description: string;
}

export interface BOQItem {
  id: string;
  room: string;
  name: string;
  category: string;
  description: string;
  unit: string;
  quantity: number;
  dimensions?: string;
  materialRate: number;
  labourRate: number;
  lineTotal: number;
}

export interface TaxConfig {
  mode: 'cgst_sgst' | 'igst' | 'exempt';
  ratePercent: number;
  disclaimer: string;
}

export interface BOQ {
  id: string;
  tenantId: TenantId;
  boqNumber: string;
  customerId: string;
  customerName: string;
  projectType: string;
  title: string;
  rooms: string[];
  items: BOQItem[];
  transportation: number;
  miscellaneous: number;
  discountType: 'fixed' | 'percent';
  discountValue: number;
  taxConfig: TaxConfig;
  status: 'Draft' | 'Finalized' | 'Converted';
  quotationId?: string;
  createdAt: string;
  updatedAt: string;
}

export type QuotationStatus =
  | 'Draft'
  | 'Sent'
  | 'Viewed'
  | 'Accepted'
  | 'Rejected'
  | 'Expired';

export interface Quotation {
  id: string;
  tenantId: TenantId;
  quotationNumber: string;
  boqId: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  customerAddress: string;
  projectTitle: string;
  issueDate: string;
  expiryDate: string;
  status: QuotationStatus;
  version: number;
  items: BOQItem[];
  materialTotal: number;
  labourTotal: number;
  transportation: number;
  miscellaneous: number;
  discountAmount: number;
  taxableAmount: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  grandTotal: number;
  taxConfig: TaxConfig;
  paymentSchedule: string[];
  termsAndConditions: string[];
  customerFeedback?: string;
  projectId?: string;
}

export type ProjectStage =
  | 'Project Confirmation'
  | 'Site Measurement'
  | 'Design Planning'
  | 'Design Approval'
  | 'Material Procurement'
  | 'Manufacturing'
  | 'Installation'
  | 'Quality Inspection'
  | 'Project Handover';

export interface Milestone {
  id: string;
  title: string;
  stage: ProjectStage;
  dueDate: string;
  status: 'Completed' | 'In Progress' | 'Pending';
  completedAt?: string;
}

export interface Project {
  id: string;
  tenantId: TenantId;
  projectCode: string;
  name: string;
  customerId: string;
  customerName: string;
  quotationId?: string;
  projectType: string;
  location: string;
  contractValue: number;
  startDate: string;
  expectedCompletion: string;
  projectManagerId: string;
  assignedTeamIds: string[];
  stage: ProjectStage;
  status: 'Active' | 'On Hold' | 'Completed';
  progressPercentage: number;
  milestones: Milestone[];
  photos: { id: string; url: string; caption: string; uploadedAt: string }[];
  documents: { id: string; name: string; type: string; size: string; uploadedAt: string }[];
  notes: string;
}

export type TaskStatus = 'To Do' | 'In Progress' | 'Review' | 'Completed' | 'Overdue';
export type TaskPriority = 'Low' | 'Medium' | 'High' | 'Urgent';

export interface Task {
  id: string;
  tenantId: TenantId;
  projectId: string;
  projectName: string;
  title: string;
  description: string;
  assignedEmployeeId: string;
  priority: TaskPriority;
  startDate: string;
  dueDate: string;
  status: TaskStatus;
}

export interface SiteReport {
  id: string;
  tenantId: TenantId;
  projectId: string;
  projectName: string;
  reportDate: string;
  supervisorId: string;
  supervisorName: string;
  workCompleted: string;
  workPending: string;
  materialsUsed: string;
  issuesIdentified: string;
  nextDayPlan: string;
  photos: string[];
}

export interface Supplier {
  id: string;
  tenantId: TenantId;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  category: string;
  paymentTerms: string;
}

export type PurchaseOrderStatus =
  | 'Draft'
  | 'Sent'
  | 'Confirmed'
  | 'Partially Received'
  | 'Received'
  | 'Cancelled';

export interface PurchaseOrderItem {
  materialId: string;
  materialName: string;
  unit: string;
  quantity: number;
  rate: number;
  total: number;
}

export interface PurchaseOrder {
  id: string;
  tenantId: TenantId;
  poNumber: string;
  supplierId: string;
  supplierName: string;
  projectId: string;
  projectName: string;
  items: PurchaseOrderItem[];
  totalAmount: number;
  expectedDelivery: string;
  status: PurchaseOrderStatus;
  createdAt: string;
}

export interface InventoryTransaction {
  id: string;
  tenantId: TenantId;
  materialId: string;
  materialName: string;
  type: 'stock_in' | 'stock_out';
  quantity: number;
  projectId?: string;
  reference: string;
  date: string;
}

export type InvoiceStatus = 'Draft' | 'Sent' | 'Partially Paid' | 'Paid' | 'Overdue';

export interface Invoice {
  id: string;
  tenantId: TenantId;
  invoiceNumber: string;
  customerId: string;
  customerName: string;
  projectId: string;
  projectName: string;
  issueDate: string;
  dueDate: string;
  subtotal: number;
  taxAmount: number;
  totalAmount: number;
  paidAmount: number;
  status: InvoiceStatus;
  description: string;
}

export type PaymentMethod = 'Cash' | 'Bank Transfer' | 'UPI' | 'Card' | 'Other';

export interface Payment {
  id: string;
  tenantId: TenantId;
  paymentCode: string;
  customerId: string;
  customerName: string;
  projectId: string;
  projectName: string;
  invoiceId: string;
  invoiceNumber: string;
  amount: number;
  paymentDate: string;
  method: PaymentMethod;
  referenceNumber: string;
  notes?: string;
}

export interface Expense {
  id: string;
  tenantId: TenantId;
  category: 'Materials' | 'Subcontractor Labour' | 'Logistics' | 'Site Misc' | 'Studio Overhead';
  projectId?: string;
  projectName?: string;
  vendor: string;
  amount: number;
  date: string;
  description: string;
  receiptLabel?: string;
}

export interface Employee {
  id: string;
  tenantId: TenantId;
  employeeCode: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  department: string;
  joiningDate: string;
  status: 'Active' | 'On Leave' | 'Inactive';
  avatarInitials: string;
  monthlyTarget?: number;
}

export interface AttendanceRecord {
  id: string;
  tenantId: TenantId;
  employeeId: string;
  date: string;
  status: 'Present' | 'Site Visit' | 'Half Day' | 'Leave';
  checkIn?: string;
  checkOut?: string;
}

export interface ServiceItem {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  description: string;
  image: string;
  gallery: string[];
  benefits: string[];
  startingPrice: string;
  published: boolean;
}

export interface PortfolioProject {
  id: string;
  slug: string;
  title: string;
  category: 'Residential' | 'Commercial' | 'Modular Kitchen' | 'UPVC & Renovation';
  location: string;
  completionDate: string;
  areaSqFt: string;
  budgetRange: string;
  description: string;
  coverImage: string;
  gallery: string[];
  beforeImage: string;
  afterImage: string;
  highlights: string[];
  published: boolean;
  featured: boolean;
}

export interface TestimonialItem {
  id: string;
  customerName: string;
  location: string;
  projectType: string;
  rating: number;
  quote: string;
  published: boolean;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  content: string[];
  coverImage: string;
  author: string;
  publishedAt: string;
  readTime: string;
  published: boolean;
}

export interface WebsiteContent {
  tenantId: TenantId;
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
  introHeading: string;
  introBody: string;
  aboutOverview: string;
  mission: string;
  vision: string;
  designPhilosophy: string;
  yearsExperience: string;
  projectsDelivered: string;
  clientSatisfaction: string;
  citiesServed: string;
  services: ServiceItem[];
  portfolioProjects: PortfolioProject[];
  testimonials: TestimonialItem[];
  blogPosts: BlogPost[];
}

export interface NotificationItem {
  id: string;
  tenantId: TenantId;
  title: string;
  message: string;
  category: 'enquiry' | 'site_visit' | 'design' | 'task' | 'payment' | 'project';
  href: string;
  createdAt: string;
  read: boolean;
}

export interface SubscriptionPlan {
  id: 'starter' | 'growth' | 'enterprise';
  name: string;
  monthlyPriceInr: number;
  maxUsers: number;
  storageLimitGb: number;
  highlights: string[];
}

export interface SuperAdminLog {
  id: string;
  timestamp: string;
  actor: string;
  tenantName: string;
  event: string;
  severity: 'info' | 'warning' | 'success';
}

export interface PlatformStore {
  version: number;
  activeTenantId: TenantId;
  session: AuthSession | null;
  tenants: Tenant[];
  users: DemoUser[];
  leads: Lead[];
  customers: Customer[];
  siteVisits: SiteVisit[];
  designBriefs: DesignBrief[];
  measurements: Measurement[];
  designVersions: DesignVersion[];
  products: Product[];
  materials: Material[];
  boqs: BOQ[];
  quotations: Quotation[];
  projects: Project[];
  tasks: Task[];
  siteReports: SiteReport[];
  suppliers: Supplier[];
  purchaseOrders: PurchaseOrder[];
  inventoryTransactions: InventoryTransaction[];
  invoices: Invoice[];
  payments: Payment[];
  expenses: Expense[];
  employees: Employee[];
  attendance: AttendanceRecord[];
  websiteContents: Record<TenantId, WebsiteContent>;
  notifications: NotificationItem[];
  plans: SubscriptionPlan[];
  superAdminLogs: SuperAdminLog[];
}
