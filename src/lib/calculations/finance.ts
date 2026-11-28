import type {
  Expense,
  Invoice,
  Lead,
  Milestone,
  Payment,
  Project,
  Quotation,
  Task,
} from '@/types';

export function calculateProjectProgress(milestones: Milestone[], tasks: Task[]): number {
  const totalUnits = milestones.length + tasks.length;
  if (totalUnits === 0) return 0;
  const completedMilestones = milestones.filter((m) => m.status === 'Completed').length;
  const inProgressMilestones = milestones.filter((m) => m.status === 'In Progress').length * 0.4;
  const completedTasks = tasks.filter((t) => t.status === 'Completed').length;
  const score = ((completedMilestones + inProgressMilestones + completedTasks) / totalUnits) * 100;
  return Math.min(100, Math.round(score));
}

export function calculateProjectFinancials(params: {
  project: Project;
  invoices: Invoice[];
  payments: Payment[];
  expenses: Expense[];
}) {
  const projInvoices = params.invoices.filter((i) => i.projectId === params.project.id);
  const projPayments = params.payments.filter((p) => p.projectId === params.project.id);
  const projExpenses = params.expenses.filter((e) => e.projectId === params.project.id);

  const totalInvoiced = projInvoices.reduce((sum, inv) => sum + inv.totalAmount, 0);
  const totalCollected = projPayments.reduce((sum, pay) => sum + pay.amount, 0);
  const totalExpenses = projExpenses.reduce((sum, exp) => sum + exp.amount, 0);
  const outstanding = Math.max(0, params.project.contractValue - totalCollected);
  const estimatedProfit = params.project.contractValue - totalExpenses;

  return {
    contractValue: params.project.contractValue,
    totalInvoiced,
    totalCollected,
    outstanding,
    totalExpenses,
    estimatedProfit,
  };
}

export interface DashboardKPIs {
  totalEnquiries: number;
  newLeads: number;
  activeProjects: number;
  completedProjects: number;
  totalRevenue: number;
  pendingPayments: number;
  outstandingQuotations: number;
  monthlyExpenses: number;
}

export function calculateDashboardKPIs(params: {
  leads: Lead[];
  projects: Project[];
  quotations: Quotation[];
  invoices: Invoice[];
  payments: Payment[];
  expenses: Expense[];
}): DashboardKPIs {
  const totalEnquiries = params.leads.length;
  const newLeads = params.leads.filter((l) => l.status === 'new_enquiry' || l.status === 'contacted').length;
  const activeProjects = params.projects.filter((p) => p.status === 'Active').length;
  const completedProjects = params.projects.filter((p) => p.status === 'Completed').length;
  const totalRevenue = params.payments.reduce((sum, p) => sum + p.amount, 0);
  const pendingPayments = params.invoices.reduce(
    (sum, inv) => sum + Math.max(0, inv.totalAmount - inv.paidAmount),
    0
  );
  const outstandingQuotations = params.quotations
    .filter((q) => q.status === 'Sent' || q.status === 'Viewed')
    .reduce((sum, q) => sum + q.grandTotal, 0);
  const monthlyExpenses = params.expenses.reduce((sum, e) => sum + e.amount, 0);

  return {
    totalEnquiries,
    newLeads,
    activeProjects,
    completedProjects,
    totalRevenue,
    pendingPayments,
    outstandingQuotations,
    monthlyExpenses,
  };
}
