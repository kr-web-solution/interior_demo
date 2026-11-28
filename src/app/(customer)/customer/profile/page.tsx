'use client';

import React, { useState } from 'react';
import { useActiveCustomer } from '@/features/customer-portal/useActiveCustomer';
import { formatINR } from '@/lib/formatters';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';
import { useToast } from '@/components/common/ToastProvider';

export default function CustomerProfilePage() {
  const { customer, updateCustomer } = useActiveCustomer();
  const { toast } = useToast();
  const [phone, setPhone] = useState(customer?.phone ?? '');
  const [address, setAddress] = useState(customer?.address ?? '');

  if (!customer) return null;

  return (
    <div className="max-w-2xl rounded-xl border border-[#E7E5DF] bg-white p-6 space-y-5">
      <div>
        <h1 className="font-editorial text-2xl font-semibold text-[#252923]">My Profile</h1>
        <p className="text-xs text-[#777D75]">{customer.customerCode} · {customer.propertyType} · Est. Budget {formatINR(customer.budget)}</p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          updateCustomer(customer.id, { phone, address });
          toast({ title: 'Contact details updated' });
        }}
        className="space-y-4"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="cp-name">Name</Label>
            <Input id="cp-name" value={customer.name} disabled />
          </div>
          <div>
            <Label htmlFor="cp-email">Email</Label>
            <Input id="cp-email" value={customer.email} disabled />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="cp-phone">Mobile Number</Label>
            <Input id="cp-phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="cp-city">City</Label>
            <Input id="cp-city" value={customer.city} disabled />
          </div>
        </div>
        <div>
          <Label htmlFor="cp-addr">Site Address</Label>
          <Input id="cp-addr" value={address} onChange={(e) => setAddress(e.target.value)} />
        </div>
        <Button type="submit">Save Profile</Button>
      </form>
    </div>
  );
}
