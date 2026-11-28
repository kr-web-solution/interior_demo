'use client';

import React from 'react';
import Link from 'next/link';
import { Phone, Mail, MapPin, Clock } from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';

export function PublicFooter() {
  const { activeTenant } = useAppStore();
  const b = activeTenant.branding;

  return (
    <footer className="border-t border-[var(--brand-border)] bg-[var(--brand-primary)] text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <span
              className="flex h-10 w-10 items-center justify-center rounded-md text-sm font-semibold text-[#252923]"
              style={{ backgroundColor: b.surfaceColor }}
            >
              {b.initials}
            </span>
            <div>
              <p className="font-editorial text-lg font-semibold leading-none">{b.companyName}</p>
              <p className="mt-1 text-xs text-white/70">{b.category}</p>
            </div>
          </div>
          <p className="text-sm leading-relaxed text-white/75">{b.tagline}</p>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-widest text-white/60">Explore Studio</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-white/85">
            <li><Link href="/about" className="hover:underline">About Us</Link></li>
            <li><Link href="/services" className="hover:underline">Interior Services</Link></li>
            <li><Link href="/products" className="hover:underline">Products Catalogue</Link></li>
            <li><Link href="/projects" className="hover:underline">Completed Projects</Link></li>
            <li><Link href="/gallery" className="hover:underline">Design Gallery</Link></li>
            <li><Link href="/testimonials" className="hover:underline">Client Stories</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-widest text-white/60">Client Experience</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-white/85">
            <li><Link href="/book-consultation" className="hover:underline">Book Free Consultation</Link></li>
            <li><Link href="/design-process" className="hover:underline">Our Design Process</Link></li>
            <li><Link href="/customer-login" className="hover:underline">Customer Project Portal</Link></li>
            <li><Link href="/admin/dashboard" className="hover:underline">Studio Admin Console</Link></li>
            <li><Link href="/privacy-policy" className="hover:underline">Privacy Policy</Link></li>
          </ul>
        </div>

        <div className="space-y-3 text-sm text-white/85">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-white/60">Visit & Contact</h2>
          <p className="flex items-start gap-2.5">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-accent)]" aria-hidden="true" />
            <span>{b.address}</span>
          </p>
          <p className="flex items-center gap-2.5">
            <Phone className="h-4 w-4 shrink-0 text-[var(--brand-accent)]" aria-hidden="true" />
            <span>{b.phone}</span>
          </p>
          <p className="flex items-center gap-2.5">
            <Mail className="h-4 w-4 shrink-0 text-[var(--brand-accent)]" aria-hidden="true" />
            <span>{b.email}</span>
          </p>
          <p className="flex items-center gap-2.5">
            <Clock className="h-4 w-4 shrink-0 text-[var(--brand-accent)]" aria-hidden="true" />
            <span>{b.businessHours}</span>
          </p>
        </div>
      </div>

      <div className="border-t border-white/10 px-4 py-5 text-xs text-white/65 sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 sm:flex-row">
          <p>© 2026 {b.companyName}. All rights reserved.</p>
          <p>
            Powered by <span className="font-medium text-white">KR Interior360</span> · Developed by KR Web Solution (Frontend Demo)
          </p>
        </div>
      </div>
    </footer>
  );
}
