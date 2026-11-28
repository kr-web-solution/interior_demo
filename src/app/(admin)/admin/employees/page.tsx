'use client';

import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';
import { ROLE_LABELS } from '@/lib/permissions';
import { formatDate } from '@/lib/formatters';
import type { UserRole } from '@/types';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ModalDialog } from '@/components/ui/dialog';
import { Input, Label, Select } from '@/components/ui/input';
import { useToast } from '@/components/common/ToastProvider';

export default function EmployeesPage() {
  const { tenantEmployees, tenantProjects, tenantTasks, createEmployee } = useAppStore();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'designer' as UserRole,
    department: 'Design Studio',
    joiningDate: '2026-11-28',
    status: 'Active' as const,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Employees & Team"
        description="Manage studio designers, project managers, sales executives & site supervisors."
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" aria-hidden="true" /> Add Employee
          </Button>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {tenantEmployees.map((emp) => {
          const projCount = tenantProjects.filter((p) => p.projectManagerId === emp.id || p.assignedTeamIds.includes(emp.id)).length;
          const taskCount = tenantTasks.filter((t) => t.assignedEmployeeId === emp.id).length;
          return (
            <div key={emp.id} className="rounded-lg border border-[#E5E8E2] bg-white p-5 space-y-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#303831] text-xs font-semibold text-white">
                    {emp.avatarInitials}
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold">{emp.name}</h2>
                    <p className="text-xs text-[#777D75]">{emp.employeeCode} · {ROLE_LABELS[emp.role]}</p>
                  </div>
                </div>
                <Badge>{emp.status}</Badge>
              </div>
              <div className="text-xs text-[#777D75] space-y-1">
                <p>Dept: {emp.department} · Joined {formatDate(emp.joiningDate)}</p>
                <p>{emp.email} · {emp.phone}</p>
              </div>
              <div className="flex justify-between border-t border-[#E5E8E2] pt-3 text-xs">
                <span>Assigned Projects: <strong>{projCount}</strong></span>
                <span>Allocated Tasks: <strong>{taskCount}</strong></span>
              </div>
            </div>
          );
        })}
      </div>

      <ModalDialog open={open} onClose={() => setOpen(false)} title="Add Team Member">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createEmployee(form);
            setOpen(false);
            setForm({ ...form, name: '', email: '', phone: '' });
            toast({ title: 'Employee added to directory' });
          }}
          className="space-y-4"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="em-name">Full Name *</Label>
              <Input id="em-name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="em-role">Role</Label>
              <Select id="em-role" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as UserRole })}>
                <option value="sales">Sales Executive</option>
                <option value="designer">Designer</option>
                <option value="project_manager">Project Manager</option>
                <option value="accountant">Accountant</option>
                <option value="admin">Administrator</option>
              </Select>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="em-email">Email *</Label>
              <Input id="em-email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="em-phone">Phone *</Label>
              <Input id="em-phone" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="em-dept">Department</Label>
              <Input id="em-dept" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="em-date">Joining Date</Label>
              <Input id="em-date" type="date" value={form.joiningDate} onChange={(e) => setForm({ ...form, joiningDate: e.target.value })} />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Add Employee</Button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
