'use client';

import React from 'react';
import { Star } from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';

export default function TestimonialsPage() {
  const { activeTenant, activeWebsite } = useAppStore();
  const reviews = activeWebsite.testimonials.filter((t) => t.published);

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: activeTenant.branding.accentColor }}>
        Client Testimonials
      </p>
      <h1 className="font-editorial mt-2 text-4xl font-semibold text-[var(--brand-text)]">
        Stories from Homeowners & Business Leaders
      </h1>

      <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {reviews.map((t) => (
          <blockquote key={t.id} className="flex flex-col justify-between rounded-lg border border-[var(--brand-border)] bg-white p-6">
            <div>
              <div className="mb-3 flex gap-1">
                {Array.from({ length: t.rating }).map((_, idx) => (
                  <Star key={idx} className="h-4 w-4 fill-[#B18C62] text-[#B18C62]" aria-hidden="true" />
                ))}
              </div>
              <p className="text-sm leading-relaxed text-[var(--brand-text)]">&ldquo;{t.quote}&rdquo;</p>
            </div>
            <footer className="mt-5 border-t border-[var(--brand-border)] pt-3">
              <p className="text-sm font-semibold text-[var(--brand-text)]">{t.customerName}</p>
              <p className="text-xs text-[var(--brand-muted)]">{t.projectType} · {t.location}</p>
            </footer>
          </blockquote>
        ))}
      </div>
    </div>
  );
}
