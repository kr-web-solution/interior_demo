'use client';

import React from 'react';
import Link from 'next/link';
import { useAppStore } from '@/hooks/useAppStore';

const STAGES = [
  { num: '01', title: 'Consultation & Brief Capture', timeline: 'Day 1–3', desc: 'Discuss lifestyle priorities, space challenges, and target budget with a senior designer.' },
  { num: '02', title: 'Laser Site Measurement', timeline: 'Day 4–6', desc: 'Site engineer captures exact wall, beam, plumbing, and electrical coordinates.' },
  { num: '03', title: '2D Layouts & 3D Visualization', timeline: 'Day 7–16', desc: 'Approve 3D renders and physical laminate/veneer/UPVC swatches inside your Client Portal.' },
  { num: '04', title: 'Itemized BOQ & Booking', timeline: 'Day 17–20', desc: 'Lock transparent pricing with clear stage-wise payment milestones.' },
  { num: '05', title: 'Factory Production & Site Prep', timeline: 'Day 21–42', desc: 'CNC cutting, PUR edge-banding, false ceiling framing, and electrical chasing run in parallel.' },
  { num: '06', title: 'Installation, Audit & Handover', timeline: 'Day 43–60', desc: 'Clean module fitting, daily photo reports, 48-point snag audit, and key handover.' },
];

export default function DesignProcessPage() {
  const { activeTenant } = useAppStore();

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: activeTenant.branding.accentColor }}>
          How We Work
        </p>
        <h1 className="font-editorial mt-2 text-4xl font-semibold text-[var(--brand-text)]">
          Our Six-Stage Turnkey Design & Execution Process
        </h1>
        <p className="mt-3 text-sm text-[var(--brand-muted)]">
          Every stage is tracked inside KR Interior360 so you always know what is happening on site.
        </p>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {STAGES.map((s) => (
          <div key={s.num} className="rounded-lg border border-[var(--brand-border)] bg-white p-6">
            <div className="flex items-center justify-between">
              <span className="font-editorial text-3xl font-semibold" style={{ color: activeTenant.branding.accentColor }}>
                {s.num}
              </span>
              <span className="rounded-full bg-[var(--brand-bg)] px-2.5 py-1 text-xs font-medium text-[var(--brand-muted)]">
                {s.timeline}
              </span>
            </div>
            <h2 className="mt-4 text-base font-semibold text-[var(--brand-text)]">{s.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--brand-muted)]">{s.desc}</p>
          </div>
        ))}
      </div>

      <div className="mt-12 rounded-xl border border-[var(--brand-border)] bg-white p-8 text-center">
        <h2 className="font-editorial text-2xl font-semibold text-[var(--brand-text)]">Begin Stage 01 Today</h2>
        <p className="mt-2 text-sm text-[var(--brand-muted)]">Schedule your complimentary site consultation and receive a preliminary budget roadmap.</p>
        <Link
          href="/book-consultation"
          className="mt-5 inline-flex rounded-md px-6 py-3 text-sm font-medium text-white"
          style={{ backgroundColor: activeTenant.branding.primaryColor }}
        >
          Book Free Consultation
        </Link>
      </div>
    </div>
  );
}
