'use client';

import React from 'react';
import { useAppStore } from '@/hooks/useAppStore';
import { formatDate } from '@/lib/formatters';
import { ROLE_LABELS } from '@/lib/permissions';
import { PageHeader } from '@/components/common/PageHeader';
import { Badge } from '@/components/ui/badge';

export default function AttendancePage() {
  const { tenantEmployees, tenantAttendance } = useAppStore();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Team Attendance Overview"
        description="Daily studio & on-site presence log (seeded demonstration attendance records)."
      />

      <div className="table-wrapper rounded-lg border border-[#E5E8E2] bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F8F9F6] text-xs uppercase text-[#777D75]">
            <tr>
              <th className="border-b border-[#E5E8E2] px-4 py-3">Employee</th>
              <th className="border-b border-[#E5E8E2] px-4 py-3">Role</th>
              <th className="border-b border-[#E5E8E2] px-4 py-3">Date</th>
              <th className="border-b border-[#E5E8E2] px-4 py-3">Check-In</th>
              <th className="border-b border-[#E5E8E2] px-4 py-3">Check-Out</th>
              <th className="border-b border-[#E5E8E2] px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E8E2]">
            {tenantEmployees.map((emp) => {
              const rec = tenantAttendance.find((a) => a.employeeId === emp.id);
              return (
                <tr key={emp.id}>
                  <td className="px-4 py-3 font-medium">{emp.name}</td>
                  <td className="px-4 py-3 text-xs text-[#777D75]">{ROLE_LABELS[emp.role]}</td>
                  <td className="px-4 py-3 text-xs">{formatDate(rec?.date || '2026-11-28')}</td>
                  <td className="px-4 py-3 text-xs">{rec?.checkIn || '09:30 AM'}</td>
                  <td className="px-4 py-3 text-xs">{rec?.checkOut || 'Active'}</td>
                  <td className="px-4 py-3"><Badge>{rec?.status || 'Present'}</Badge></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
