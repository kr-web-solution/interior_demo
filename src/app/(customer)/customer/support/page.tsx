'use client';

import React, { useState } from 'react';
import { useActiveCustomer } from '@/features/customer-portal/useActiveCustomer';
import { Button } from '@/components/ui/button';
import { Input, Label, Textarea } from '@/components/ui/input';
import { useToast } from '@/components/common/ToastProvider';

export default function CustomerSupportPage() {
  const { activeTenant, customer } = useAppStoreSupport();
  const { toast } = useToast();
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [tickets, setTickets] = useState([
    { id: 'TKT-104', subject: 'Confirm warm 3000K LED strip colour temperature', date: '2026-11-24', status: 'Resolved' },
  ]);

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="rounded-xl border border-[#E7E5DF] bg-white p-6 lg:col-span-7">
        <h1 className="font-editorial text-2xl font-semibold text-[#252923]">Contact Studio Support</h1>
        <p className="mt-1 text-xs text-[#777D75]">
          Send a direct request to your {activeTenant.branding.companyName} project manager ({activeTenant.branding.phone}).
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!subject.trim()) return;
            setTickets((prev) => [
              { id: `TKT-${105 + prev.length}`, subject: subject.trim(), date: new Date().toISOString().slice(0, 10), status: 'Open' },
              ...prev,
            ]);
            setSubject('');
            setMessage('');
            toast({ title: 'Support ticket logged', description: `Studio team notified for ${customer?.name ?? 'your account'}.` });
          }}
          className="mt-5 space-y-4"
        >
          <div>
            <Label htmlFor="cs-subj">Subject *</Label>
            <Input id="cs-subj" required value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="e.g. Site visit timing or finish question" />
          </div>
          <div>
            <Label htmlFor="cs-msg">Message *</Label>
            <Textarea id="cs-msg" required rows={4} value={message} onChange={(e) => setMessage(e.target.value)} />
          </div>
          <Button type="submit">Submit Support Request</Button>
        </form>
      </div>

      <div className="rounded-xl border border-[#E7E5DF] bg-white p-6 lg:col-span-5">
        <h2 className="text-sm font-semibold">Recent Requests</h2>
        <div className="mt-4 space-y-3">
          {tickets.map((t) => (
            <div key={t.id} className="rounded-md border border-[#E7E5DF] p-3 text-xs">
              <div className="flex justify-between font-semibold"><span>{t.id}</span><span>{t.status}</span></div>
              <p className="mt-1 text-[#252923]">{t.subject}</p>
              <p className="mt-0.5 text-[#777D75]">{t.date}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function useAppStoreSupport() {
  return useActiveCustomer();
}
