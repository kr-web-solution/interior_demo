'use client';

import React, { useState } from 'react';
import { Plus, Kanban, List, Trash2 } from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';
import { formatDate } from '@/lib/formatters';
import type { Task, TaskPriority, TaskStatus } from '@/types';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ConfirmDialog, ModalDialog } from '@/components/ui/dialog';
import { Input, Label, Select, Textarea } from '@/components/ui/input';
import { useToast } from '@/components/common/ToastProvider';

const STATUSES: TaskStatus[] = ['To Do', 'In Progress', 'Review', 'Completed', 'Overdue'];

export default function AdminTasksPage() {
  const { tenantTasks, tenantProjects, tenantEmployees, createTask, updateTask, deleteTask } = useAppStore();
  const { toast } = useToast();
  const [view, setView] = useState<'kanban' | 'list'>('kanban');
  const [open, setOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Task | null>(null);

  const [form, setForm] = useState({
    projectId: tenantProjects[0]?.id ?? '',
    title: '',
    description: '',
    assignedEmployeeId: tenantEmployees[0]?.id ?? '',
    priority: 'Medium' as TaskPriority,
    startDate: '2026-11-28',
    dueDate: '2026-12-05',
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const proj = tenantProjects.find((p) => p.id === form.projectId);
    createTask({
      ...form,
      projectName: proj?.name || 'Interior Project',
      status: 'To Do',
    });
    setOpen(false);
    setForm({ ...form, title: '', description: '' });
    toast({ title: 'Task assigned' });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Task Management"
        description="Coordinate carpenters, electricians, designers & supervisors across active sites."
        actions={
          <>
            <div className="flex rounded-md border border-[#E5E8E2] bg-white p-0.5">
              <button
                type="button"
                onClick={() => setView('kanban')}
                className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs font-medium ${view === 'kanban' ? 'bg-[#E9EEE7] text-[#303831]' : 'text-[#777D75]'}`}
              >
                <Kanban className="h-3.5 w-3.5" aria-hidden="true" /> Kanban
              </button>
              <button
                type="button"
                onClick={() => setView('list')}
                className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs font-medium ${view === 'list' ? 'bg-[#E9EEE7] text-[#303831]' : 'text-[#777D75]'}`}
              >
                <List className="h-3.5 w-3.5" aria-hidden="true" /> List
              </button>
            </div>
            <Button onClick={() => setOpen(true)}>
              <Plus className="h-4 w-4" aria-hidden="true" /> Add Task
            </Button>
          </>
        }
      />

      {view === 'kanban' ? (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {STATUSES.map((st) => {
            const list = tenantTasks.filter((t) => t.status === st);
            return (
              <div key={st} className="w-72 shrink-0 rounded-lg border border-[#E5E8E2] bg-[#FAFBF9] p-3">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-semibold">{st}</span>
                  <Badge tone="grey">{list.length}</Badge>
                </div>
                <div className="space-y-2.5">
                  {list.map((t) => {
                    const emp = tenantEmployees.find((e) => e.id === t.assignedEmployeeId);
                    return (
                      <div key={t.id} className="rounded-md border border-[#E5E8E2] bg-white p-3 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-semibold">{t.title}</p>
                          <Badge>{t.priority}</Badge>
                        </div>
                        <p className="text-xs text-[#777D75]">{t.projectName}</p>
                        <p className="text-[11px] text-[#777D75]">{emp?.name ?? 'Team'} · Due {formatDate(t.dueDate)}</p>
                        <div className="flex items-center justify-between pt-1">
                          <Select
                            aria-label={`Status for ${t.title}`}
                            value={t.status}
                            onChange={(e) => updateTask(t.id, { status: e.target.value as TaskStatus })}
                            className="h-7 w-32 text-[11px]"
                          >
                            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                          </Select>
                          <button type="button" onClick={() => setDeleteTarget(t)} aria-label="Delete task" className="p-1 text-red-600">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="table-wrapper rounded-lg border border-[#E5E8E2] bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F8F9F6] text-xs uppercase text-[#777D75]">
              <tr>
                <th className="border-b border-[#E5E8E2] px-4 py-3">Task</th>
                <th className="border-b border-[#E5E8E2] px-4 py-3">Project</th>
                <th className="border-b border-[#E5E8E2] px-4 py-3">Assignee</th>
                <th className="border-b border-[#E5E8E2] px-4 py-3">Priority</th>
                <th className="border-b border-[#E5E8E2] px-4 py-3">Due</th>
                <th className="border-b border-[#E5E8E2] px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E8E2]">
              {tenantTasks.map((t) => (
                <tr key={t.id}>
                  <td className="px-4 py-3 font-medium">{t.title}</td>
                  <td className="px-4 py-3 text-xs text-[#777D75]">{t.projectName}</td>
                  <td className="px-4 py-3 text-xs">{tenantEmployees.find((e) => e.id === t.assignedEmployeeId)?.name ?? 'Team'}</td>
                  <td className="px-4 py-3"><Badge>{t.priority}</Badge></td>
                  <td className="px-4 py-3 text-xs text-[#777D75]">{formatDate(t.dueDate)}</td>
                  <td className="px-4 py-3"><Badge>{t.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ModalDialog open={open} onClose={() => setOpen(false)} title="Assign New Task">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <Label htmlFor="tk-title">Task Title *</Label>
            <Input id="tk-title" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="tk-proj">Project</Label>
              <Select id="tk-proj" value={form.projectId} onChange={(e) => setForm({ ...form, projectId: e.target.value })}>
                {tenantProjects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </Select>
            </div>
            <div>
              <Label htmlFor="tk-emp">Assign Employee</Label>
              <Select id="tk-emp" value={form.assignedEmployeeId} onChange={(e) => setForm({ ...form, assignedEmployeeId: e.target.value })}>
                {tenantEmployees.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
              </Select>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <Label htmlFor="tk-prio">Priority</Label>
              <Select id="tk-prio" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as TaskPriority })}>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="tk-start">Start Date</Label>
              <Input id="tk-start" type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="tk-due">Due Date</Label>
              <Input id="tk-due" type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
            </div>
          </div>
          <div>
            <Label htmlFor="tk-desc">Description</Label>
            <Textarea id="tk-desc" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Create Task</Button>
          </div>
        </form>
      </ModalDialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteTask(deleteTarget.id);
            toast({ title: 'Task removed' });
          }
        }}
        title="Delete Task?"
        description={`Delete "${deleteTarget?.title}"?`}
        confirmLabel="Delete"
      />
    </div>
  );
}
