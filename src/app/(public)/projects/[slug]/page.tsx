'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, CheckCircle2, MapPin, Calendar } from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';
import { SmartImage } from '@/components/common/SmartImage';
import { BeforeAfterSlider } from '@/components/common/BeforeAfterSlider';

export default function ProjectDetailPage() {
  const params = useParams<{ slug: string }>();
  const { activeTenant, activeWebsite } = useAppStore();
  const project =
    activeWebsite.portfolioProjects.find((p) => p.slug === params.slug) ??
    activeWebsite.portfolioProjects[0];

  if (!project) return null;

  const related = activeWebsite.portfolioProjects.filter((p) => p.id !== project.id && p.published).slice(0, 2);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <Link href="/projects" className="mb-6 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--brand-muted)] hover:text-[var(--brand-text)]">
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Back to Portfolio
      </Link>

      <div className="grid gap-10 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <SmartImage src={project.coverImage} alt={project.title} aspectClass="aspect-[16/10]" className="rounded-xl" />

          <div>
            <h2 className="font-editorial mb-3 text-2xl font-semibold text-[var(--brand-text)]">
              Before & After Site Transformation
            </h2>
            <BeforeAfterSlider beforeImage={project.beforeImage} afterImage={project.afterImage} />
          </div>

          <div>
            <h2 className="font-editorial mb-3 text-xl font-semibold text-[var(--brand-text)]">Project Gallery</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {project.gallery.map((img, idx) => (
                <SmartImage key={idx} src={img} alt={`${project.title} view ${idx + 1}`} aspectClass="aspect-[4/3]" className="rounded-lg" />
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: activeTenant.branding.accentColor }}>
              {project.category}
            </p>
            <h1 className="font-editorial mt-2 text-3xl font-semibold text-[var(--brand-text)]">{project.title}</h1>
            <div className="mt-3 flex flex-wrap gap-4 text-xs text-[var(--brand-muted)]">
              <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {project.location}</span>
              <span className="inline-flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> {project.completionDate}</span>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-[var(--brand-muted)]">{project.description}</p>

          <dl className="grid grid-cols-2 gap-4 rounded-lg border border-[var(--brand-border)] bg-white p-5">
            <div>
              <dt className="text-xs text-[var(--brand-muted)]">Built-Up Area</dt>
              <dd className="mt-1 text-base font-semibold text-[var(--brand-text)]">{project.areaSqFt}</dd>
            </div>
            <div>
              <dt className="text-xs text-[var(--brand-muted)]">Project Value</dt>
              <dd className="mt-1 text-base font-semibold text-[var(--brand-text)]">{project.budgetRange}</dd>
            </div>
          </dl>

          <div className="rounded-lg border border-[var(--brand-border)] bg-white p-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--brand-text)]">Execution Highlights</h2>
            <ul className="mt-3 space-y-2.5">
              {project.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2.5 text-sm text-[var(--brand-text)]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>

          <Link
            href={`/book-consultation?service=${encodeURIComponent(project.category)}`}
            className="block rounded-md px-6 py-3 text-center text-sm font-medium text-white"
            style={{ backgroundColor: activeTenant.branding.primaryColor }}
          >
            Plan a Similar Space
          </Link>
        </div>
      </div>

      {related.length > 0 ? (
        <div className="mt-16 border-t border-[var(--brand-border)] pt-10">
          <h2 className="font-editorial mb-6 text-2xl font-semibold text-[var(--brand-text)]">Related Projects</h2>
          <div className="grid gap-6 md:grid-cols-2">
            {related.map((r) => (
              <Link key={r.id} href={`/projects/${r.slug}`} className="flex gap-4 rounded-lg border border-[var(--brand-border)] bg-white p-4">
                <SmartImage src={r.coverImage} alt={r.title} aspectClass="aspect-[4/3] w-36 shrink-0 rounded" />
                <div>
                  <p className="text-xs text-[var(--brand-muted)]">{r.location}</p>
                  <h3 className="font-editorial mt-1 text-lg font-semibold text-[var(--brand-text)]">{r.title}</h3>
                  <p className="mt-1 text-xs text-[var(--brand-muted)]">{r.areaSqFt} · {r.budgetRange}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
