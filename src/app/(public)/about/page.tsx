'use client';

import React from 'react';
import Link from 'next/link';
import { Award, CheckCircle2 } from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';
import { SmartImage } from '@/components/common/SmartImage';
import { ROLE_LABELS } from '@/lib/permissions';

export default function AboutPage() {
  const { activeTenant, activeWebsite, tenantEmployees } = useAppStore();
  const b = activeTenant.branding;

  return (
    <div className="bg-[var(--brand-bg)]">
      <section className="border-b border-[var(--brand-border)] bg-white py-14 sm:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: b.accentColor }}>
              About {b.companyName}
            </p>
            <h1 className="font-editorial text-4xl font-semibold tracking-tight text-[var(--brand-text)]">
              Crafting Enduring Spaces Across {b.location}
            </h1>
            <p className="text-base leading-relaxed text-[var(--brand-muted)]">{activeWebsite.aboutOverview}</p>
            <p className="text-sm leading-relaxed text-[var(--brand-muted)]">{activeWebsite.designPhilosophy}</p>
          </div>
          <div className="lg:col-span-6">
            <SmartImage src="/images/hero-living.jpg" alt={`${b.companyName} design studio`} aspectClass="aspect-[16/10]" className="rounded-xl" />
          </div>
        </div>
      </section>

      <section className="py-14">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 md:grid-cols-2">
          <div className="rounded-lg border border-[var(--brand-border)] bg-white p-7">
            <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: b.accentColor }}>Our Mission</p>
            <p className="mt-3 text-base leading-relaxed text-[var(--brand-text)]">{activeWebsite.mission}</p>
          </div>
          <div className="rounded-lg border border-[var(--brand-border)] bg-white p-7">
            <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: b.accentColor }}>Our Vision</p>
            <p className="mt-3 text-base leading-relaxed text-[var(--brand-text)]">{activeWebsite.vision}</p>
          </div>
        </div>
      </section>

      <section className="border-y border-[var(--brand-border)] bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: b.accentColor }}>Studio Leadership & Craft Team</p>
              <h2 className="font-editorial mt-1 text-3xl font-semibold text-[var(--brand-text)]">Meet the Specialists</h2>
            </div>
            <Link href="/book-consultation" className="text-sm font-medium text-[var(--brand-primary)] hover:underline">
              Schedule a Studio Visit →
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {tenantEmployees.map((emp) => (
              <div key={emp.id} className="flex items-center gap-4 rounded-lg border border-[var(--brand-border)] bg-[var(--brand-bg)]/50 p-5">
                <div
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white"
                  style={{ backgroundColor: b.primaryColor }}
                >
                  {emp.avatarInitials}
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[var(--brand-text)]">{emp.name}</h3>
                  <p className="text-xs font-medium" style={{ color: b.accentColor }}>{ROLE_LABELS[emp.role]}</p>
                  <p className="text-xs text-[var(--brand-muted)]">{emp.department}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid gap-6 sm:grid-cols-4">
            {[
              { label: 'Experience', value: activeWebsite.yearsExperience },
              { label: 'Projects Completed', value: activeWebsite.projectsDelivered },
              { label: 'Client Satisfaction', value: activeWebsite.clientSatisfaction },
              { label: 'Service Footprint', value: activeWebsite.citiesServed },
            ].map((stat) => (
              <div key={stat.label} className="rounded-lg border border-[var(--brand-border)] bg-white p-5">
                <Award className="mb-2 h-5 w-5" style={{ color: b.accentColor }} aria-hidden="true" />
                <p className="font-editorial text-2xl font-semibold text-[var(--brand-text)]">{stat.value}</p>
                <p className="text-xs text-[var(--brand-muted)]">{stat.label}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 flex items-center gap-2 text-sm text-[var(--brand-muted)]">
            <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            <span>Every project includes transparent digital BOQ tracking & client portal access powered by KR Interior360.</span>
          </div>
        </div>
      </section>
    </div>
  );
}
