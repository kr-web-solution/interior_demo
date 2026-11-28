'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { MapPin, Phone, Mail, Clock, MessageSquare, CheckCircle2, ExternalLink } from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';
import { contactFormSchema, type ContactFormValues } from '@/lib/validators/forms';
import { Input, Label, Textarea } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ModalDialog } from '@/components/ui/dialog';
import { useToast } from '@/components/common/ToastProvider';

export default function ContactPage() {
  const { activeTenant, createLead } = useAppStore();
  const { toast } = useToast();
  const b = activeTenant.branding;
  const [submitted, setSubmitted] = useState(false);
  const [waPreviewOpen, setWaPreviewOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
  });

  const onSubmit = (data: ContactFormValues) => {
    createLead({
      customerName: data.name,
      phone: data.phone,
      email: data.email,
      location: b.location,
      propertyType: 'Contact Enquiry',
      serviceRequirement: data.subject,
      estimatedBudget: 350000,
      source: 'Website',
      notes: data.message,
    });
    setSubmitted(true);
    reset();
    toast({
      title: 'Message received',
      description: 'Your contact enquiry was added to Admin > Leads.',
    });
  };

  const preparedWhatsAppText = `Hello ${b.companyName}, I would like to discuss an interior project.`;
  const whatsappUrl = `https://wa.me/${b.whatsapp}?text=${encodeURIComponent(preparedWhatsAppText)}`;

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <div className="mb-10 max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: b.accentColor }}>
          Get in Touch
        </p>
        <h1 className="font-editorial mt-2 text-4xl font-semibold text-[var(--brand-text)]">
          Visit Our {b.location.split(',')[0]} Studio
        </h1>
        <p className="mt-2 text-sm text-[var(--brand-muted)]">
          Experience timber veneers, matte laminates, quartz slabs, and UPVC window sections in person.
        </p>
      </div>

      <div className="grid gap-10 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-xl border border-[var(--brand-border)] bg-white p-6 space-y-4 text-sm">
            <h2 className="font-editorial text-xl font-semibold text-[var(--brand-text)]">{b.companyName}</h2>
            <p className="flex items-start gap-3 text-[var(--brand-muted)]">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0" style={{ color: b.accentColor }} aria-hidden="true" />
              <span>{b.address}</span>
            </p>
            <p className="flex items-center gap-3 text-[var(--brand-muted)]">
              <Phone className="h-4 w-4 shrink-0" style={{ color: b.accentColor }} aria-hidden="true" />
              <span>{b.phone}</span>
            </p>
            <p className="flex items-center gap-3 text-[var(--brand-muted)]">
              <Mail className="h-4 w-4 shrink-0" style={{ color: b.accentColor }} aria-hidden="true" />
              <span>{b.email}</span>
            </p>
            <p className="flex items-center gap-3 text-[var(--brand-muted)]">
              <Clock className="h-4 w-4 shrink-0" style={{ color: b.accentColor }} aria-hidden="true" />
              <span>{b.businessHours}</span>
            </p>

            <div className="border-t border-[var(--brand-border)] pt-4 flex flex-wrap gap-2">
              <Button variant="brand" onClick={() => setWaPreviewOpen(true)}>
                <MessageSquare className="h-4 w-4" aria-hidden="true" />
                Prepare WhatsApp Message
              </Button>
            </div>
          </div>

          {/* Honest Location Preview Placeholder */}
          <div className="rounded-xl border border-[var(--brand-border)] bg-[var(--brand-surface)]/45 p-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--brand-text)]">Studio Location Preview</p>
            <p className="mt-1 text-xs text-[var(--brand-muted)]">{b.address}</p>
            <div className="mt-4 flex h-44 flex-col items-center justify-center rounded-lg border border-dashed border-[var(--brand-border)] bg-white text-center p-4">
              <MapPin className="mb-2 h-6 w-6" style={{ color: b.accentColor }} aria-hidden="true" />
              <p className="text-xs font-medium text-[var(--brand-text)]">{b.location} Experience Centre</p>
              <p className="mt-1 text-[11px] text-[var(--brand-muted)]">
                Interactive live map & GPS tracking are intentionally deferred in this frontend demo.
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--brand-border)] bg-white p-6 sm:p-8 lg:col-span-7">
          <h2 className="font-editorial text-2xl font-semibold text-[var(--brand-text)]">Send a Studio Message</h2>
          {submitted ? (
            <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-950">
              <p className="flex items-center gap-2 font-semibold">
                <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                Enquiry saved to {b.companyName} CRM!
              </p>
              <p className="mt-1 text-xs text-emerald-800">
                Open Admin &gt; Leads to inspect and follow up on your submitted enquiry.
              </p>
              <Button variant="outline" size="sm" className="mt-3" onClick={() => setSubmitted(false)}>
                Send another message
              </Button>
            </div>
          ) : null}

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="contact-name">Full Name *</Label>
                <Input id="contact-name" {...register('name')} placeholder="Your full name" />
                {errors.name ? <p className="mt-1 text-xs text-red-600">{errors.name.message}</p> : null}
              </div>
              <div>
                <Label htmlFor="contact-phone">Mobile Number *</Label>
                <Input id="contact-phone" type="tel" {...register('phone')} placeholder="+91 98427 00000" />
                {errors.phone ? <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p> : null}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="contact-email">Email Address *</Label>
                <Input id="contact-email" type="email" {...register('email')} placeholder="you@example.com" />
                {errors.email ? <p className="mt-1 text-xs text-red-600">{errors.email.message}</p> : null}
              </div>
              <div>
                <Label htmlFor="contact-subject">Subject *</Label>
                <Input id="contact-subject" {...register('subject')} placeholder="e.g. 2BHK Full Home Interiors" />
                {errors.subject ? <p className="mt-1 text-xs text-red-600">{errors.subject.message}</p> : null}
              </div>
            </div>

            <div>
              <Label htmlFor="contact-msg">Message *</Label>
              <Textarea id="contact-msg" rows={4} {...register('message')} placeholder="Share your project location, floor area, or preferred call time..." />
              {errors.message ? <p className="mt-1 text-xs text-red-600">{errors.message.message}</p> : null}
            </div>

            <Button type="submit" variant="brand" size="lg">
              Submit Enquiry
            </Button>
          </form>
        </div>
      </div>

      <ModalDialog
        open={waPreviewOpen}
        onClose={() => setWaPreviewOpen(false)}
        title="WhatsApp Enquiry Preview"
        description="Frontend demo prepares the message without claiming automated delivery."
      >
        <div className="space-y-4">
          <div className="rounded-md border border-[#E5E8E2] bg-[#F5F6F3] p-4 text-sm text-[#252923]">
            <p className="text-xs font-semibold text-[#777D75]">Prepared Message to {b.phone}</p>
            <p className="mt-1.5">{preparedWhatsAppText}</p>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setWaPreviewOpen(false)}>Close</Button>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-2 rounded-md bg-emerald-700 px-4 text-sm font-medium text-white hover:bg-emerald-800"
            >
              Open External WhatsApp Link <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </ModalDialog>
    </div>
  );
}
