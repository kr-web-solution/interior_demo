'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { CheckCircle2, ArrowLeft } from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';
import { SmartImage } from '@/components/common/SmartImage';

export default function ServiceDetailPage() {
  const params = useParams<{ slug: string }>();
  const { activeTenant, activeWebsite } = useAppStore();
  const service = activeWebsite.services.find((s) => s.slug === params.slug) ?? activeWebsite.services[0];

  if (!service) return null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <Link href="/services" className="mb-6 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--brand-muted)] hover:text-[var(--brand-text)]">
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Back to Services
      </Link>

      <div className="grid gap-10 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <SmartImage src={service.image} alt={service.title} aspectClass="aspect-[16/10]" className="rounded-xl" />
          <div className="grid grid-cols-3 gap-3">
            {service.gallery.map((img, i) => (
              <SmartImage key={i} src={img} alt={`${service.title} gallery ${i + 1}`} aspectClass="aspect-[4/3]" className="rounded-lg" />
            ))}
          </div>
        </div>

        <div className="space-y-6 lg:col-span-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: activeTenant.branding.accentColor }}>
              {activeTenant.branding.companyName} Service
            </p>
            <h1 className="font-editorial mt-2 text-3xl font-semibold text-[var(--brand-text)] sm:text-4xl">
              {service.title}
            </h1>
            <p className="mt-2 text-sm font-medium" style={{ color: activeTenant.branding.primaryColor }}>
              Indicative Investment: {service.startingPrice}
            </p>
          </div>

          <p className="text-sm leading-relaxed text-[var(--brand-muted)]">{service.description}</p>

          <div className="rounded-lg border border-[var(--brand-border)] bg-white p-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--brand-text)]">Key Benefits & Specifications</h2>
            <ul className="mt-3 space-y-2.5">
              {service.benefits.map((b) => (
                <li key={b} className="flex items-start gap-2.5 text-sm text-[var(--brand-text)]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href={`/book-consultation?service=${encodeURIComponent(service.title)}`}
              className="inline-flex items-center justify-center rounded-md px-6 py-3 text-sm font-medium text-white"
              style={{ backgroundColor: activeTenant.branding.primaryColor }}
            >
              Book Consultation for {service.title}
            </Link>
            <Link
              href="/projects"
              className="inline-flex items-center justify-center rounded-md border border-[var(--brand-border)] bg-white px-5 py-3 text-sm font-medium text-[var(--brand-text)]"
            >
              View Related Projects
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
