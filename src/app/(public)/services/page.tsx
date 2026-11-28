'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';
import { SmartImage } from '@/components/common/SmartImage';

export default function ServicesPage() {
  const { activeTenant, activeWebsite } = useAppStore();
  const services = activeWebsite.services.filter((s) => s.published);

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <div className="mb-10 max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: activeTenant.branding.accentColor }}>
          Our Services
        </p>
        <h1 className="font-editorial mt-2 text-4xl font-semibold text-[var(--brand-text)]">
          Interior Design, Modular Craft & UPVC Engineering
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--brand-muted)]">
          Services are dynamically configured by {activeTenant.branding.companyName} in the Studio Website CMS.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((service) => (
          <div
            key={service.id}
            className="flex flex-col overflow-hidden rounded-lg border border-[var(--brand-border)] bg-white"
          >
            <SmartImage src={service.image} alt={service.title} aspectClass="aspect-[4/3]" />
            <div className="flex flex-1 flex-col justify-between p-5">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-editorial text-xl font-semibold text-[var(--brand-text)]">{service.title}</h2>
                  <span className="shrink-0 text-xs font-medium" style={{ color: activeTenant.branding.accentColor }}>
                    {service.startingPrice}
                  </span>
                </div>
                <p className="mt-2 text-sm text-[var(--brand-muted)]">{service.shortDescription}</p>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-[var(--brand-border)] pt-3">
                <Link
                  href={`/services/${service.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--brand-primary)] hover:underline"
                >
                  View Details <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link
                  href={`/book-consultation?service=${encodeURIComponent(service.title)}`}
                  className="text-xs font-medium text-[var(--brand-accent)] hover:underline"
                >
                  Enquire →
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
