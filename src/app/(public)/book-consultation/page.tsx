'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Sparkles, ArrowRight } from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';
import { consultationFormSchema, type ConsultationFormValues } from '@/lib/validators/forms';
import { Input, Label, Select, Textarea } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/common/ToastProvider';

function BookConsultationInner() {
  const searchParams = useSearchParams();
  const initialService = searchParams.get('service') || 'Full Home Interiors';
  const { activeTenant, createLead } = useAppStore();
  const { toast } = useToast();
  const [createdLeadCode, setCreatedLeadCode] = useState<string | null>(null);
  const [createdLeadId, setCreatedLeadId] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<ConsultationFormValues>({
    resolver: zodResolver(consultationFormSchema),
    defaultValues: {
      propertyType: 'Apartment',
      projectType: initialService,
      bedrooms: '2 BHK',
      estimatedBudget: 500000,
      preferredVisitDate: '2026-12-02',
    },
  });

  const fillArunKumarDemo = () => {
    setValue('customerName', 'Arun Kumar', { shouldValidate: true });
    setValue('phone', '+91 98650 11223', { shouldValidate: true });
    setValue('email', 'arun.kumar@customer.demo', { shouldValidate: true });
    setValue('location', 'Coimbatore', { shouldValidate: true });
    setValue('propertyType', 'Apartment', { shouldValidate: true });
    setValue('projectType', '2BHK Full Home Interior', { shouldValidate: true });
    setValue('bedrooms', '2 BHK', { shouldValidate: true });
    setValue('estimatedBudget', 500000, { shouldValidate: true });
    setValue('preferredVisitDate', '2026-12-02', { shouldValidate: true });
    setValue(
      'requirements',
      '2BHK Full Home Interior including modular kitchen, two wardrobes, TV console, and living false ceiling.',
      { shouldValidate: true }
    );
    setValue('notes', 'Prefer Modern Organic Luxury palette in warm ivory and muted sage.', { shouldValidate: true });
    toast({ title: 'Arun Kumar demo data filled', description: 'Submit the form to create his CRM lead.', variant: 'info' });
  };

  const onSubmit = (data: ConsultationFormValues) => {
    const lead = createLead({
      customerName: data.customerName,
      phone: data.phone,
      email: data.email,
      location: data.location,
      propertyType: data.propertyType,
      serviceRequirement: data.projectType,
      bedrooms: data.bedrooms,
      estimatedBudget: Number(data.estimatedBudget),
      source: 'Website',
      followUpDate: data.preferredVisitDate,
      notes: `${data.requirements}${data.notes ? ` · ${data.notes}` : ''}`,
    });
    setCreatedLeadCode(lead.leadCode);
    setCreatedLeadId(lead.id);
    reset();
    toast({
      title: 'Consultation booked!',
      description: `Lead ${lead.leadCode} is now live inside Admin > Leads.`,
    });
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: activeTenant.branding.accentColor }}>
            Free Design Consultation
          </p>
          <h1 className="font-editorial mt-2 text-4xl font-semibold text-[var(--brand-text)]">
            Book Your Studio or Site Consultation
          </h1>
          <p className="mt-2 text-sm text-[var(--brand-muted)]">
            Every booking automatically creates a live CRM enquiry for {activeTenant.branding.companyName}.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={fillArunKumarDemo}>
          <Sparkles className="h-3.5 w-3.5 text-[#B18C62]" aria-hidden="true" />
          Fill Arun Kumar Demo (2BHK Coimbatore)
        </Button>
      </div>

      {createdLeadCode ? (
        <div className="rounded-xl border border-emerald-200 bg-white p-8 shadow-sm">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700" aria-hidden="true" />
            <div className="space-y-3">
              <h2 className="font-editorial text-2xl font-semibold text-[#252923]">
                Consultation Confirmed ({createdLeadCode})
              </h2>
              <p className="text-sm text-[#777D75]">
                Your enquiry has been persisted in the shared KR Interior360 mock store and assigned to our sales team.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href={createdLeadId ? `/admin/leads/${createdLeadId}` : '/admin/leads'}
                  className="inline-flex items-center gap-2 rounded-md bg-[#303831] px-4 py-2.5 text-sm font-medium text-white hover:opacity-90"
                >
                  Open in Admin &gt; Leads <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Button variant="outline" onClick={() => setCreatedLeadCode(null)}>
                  Submit Another Enquiry
                </Button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="space-y-5 rounded-xl border border-[var(--brand-border)] bg-white p-6 sm:p-8"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="bc-name">Customer Name *</Label>
              <Input id="bc-name" autoComplete="name" {...register('customerName')} placeholder="e.g. Arun Kumar" />
              {errors.customerName ? <p className="mt-1 text-xs text-red-600">{errors.customerName.message}</p> : null}
            </div>
            <div>
              <Label htmlFor="bc-phone">Mobile Number *</Label>
              <Input id="bc-phone" type="tel" autoComplete="tel" {...register('phone')} placeholder="+91 98650 11223" />
              {errors.phone ? <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p> : null}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="bc-email">Email Address *</Label>
              <Input id="bc-email" type="email" autoComplete="email" {...register('email')} placeholder="arun.kumar@customer.demo" />
              {errors.email ? <p className="mt-1 text-xs text-red-600">{errors.email.message}</p> : null}
            </div>
            <div>
              <Label htmlFor="bc-location">Site Location / City *</Label>
              <Input id="bc-location" {...register('location')} placeholder="Coimbatore" />
              {errors.location ? <p className="mt-1 text-xs text-red-600">{errors.location.message}</p> : null}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <Label htmlFor="bc-prop">Property Type *</Label>
              <Select id="bc-prop" {...register('propertyType')}>
                <option value="Apartment">Apartment</option>
                <option value="Independent Villa">Independent Villa</option>
                <option value="Commercial Office">Commercial Office</option>
                <option value="Retail / Clinic">Retail / Clinic</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="bc-proj">Project Type *</Label>
              <Select id="bc-proj" {...register('projectType')}>
                <option value="Full Home Interiors">Full Home Interiors</option>
                <option value="2BHK Full Home Interior">2BHK Full Home Interior</option>
                <option value="Modular Kitchen">Modular Kitchen</option>
                <option value="Wardrobes & Bedrooms">Wardrobes & Bedrooms</option>
                <option value="UPVC and PVC Solutions">UPVC and PVC Solutions</option>
                <option value="Commercial Interiors">Commercial Interiors</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="bc-bhk">Configuration / Bedrooms *</Label>
              <Select id="bc-bhk" {...register('bedrooms')}>
                <option value="1 BHK">1 BHK</option>
                <option value="2 BHK">2 BHK</option>
                <option value="3 BHK">3 BHK</option>
                <option value="4+ BHK / Villa">4+ BHK / Villa</option>
                <option value="Commercial">Commercial</option>
              </Select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="bc-budget">Approximate Budget (INR) *</Label>
              <Input id="bc-budget" type="number" step={10000} {...register('estimatedBudget', { valueAsNumber: true })} />
              {errors.estimatedBudget ? <p className="mt-1 text-xs text-red-600">{errors.estimatedBudget.message}</p> : null}
            </div>
            <div>
              <Label htmlFor="bc-date">Preferred Visit Date *</Label>
              <Input id="bc-date" type="date" {...register('preferredVisitDate')} />
              {errors.preferredVisitDate ? <p className="mt-1 text-xs text-red-600">{errors.preferredVisitDate.message}</p> : null}
            </div>
          </div>

          <div>
            <Label htmlFor="bc-req">Scope & Room Requirements *</Label>
            <Textarea
              id="bc-req"
              rows={3}
              {...register('requirements')}
              placeholder="Modular kitchen, wardrobes, TV unit, false ceiling, UPVC windows..."
            />
            {errors.requirements ? <p className="mt-1 text-xs text-red-600">{errors.requirements.message}</p> : null}
          </div>

          <div>
            <Label htmlFor="bc-notes">Additional Notes</Label>
            <Textarea id="bc-notes" rows={2} {...register('notes')} placeholder="Preferred finish style, handover month, etc." />
          </div>

          <div className="pt-2">
            <Button type="submit" variant="brand" size="lg" className="w-full sm:w-auto">
              Book Free Consultation
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}

export default function BookConsultationPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-4xl px-4 py-14 text-sm text-[#777D75]">Loading consultation form...</div>}>
      <BookConsultationInner />
    </Suspense>
  );
}
