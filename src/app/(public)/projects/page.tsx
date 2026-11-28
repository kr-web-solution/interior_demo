'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useAppStore } from '@/hooks/useAppStore';
import { SmartImage } from '@/components/common/SmartImage';

export default function ProjectsPage() {
  const { activeTenant, activeWebsite } = useAppStore();
  const [filter, setFilter] = useState('All');

  const projects = activeWebsite.portfolioProjects.filter((p) => p.published);
  const categories = useMemo(
    () => ['All', ...Array.from(new Set(projects.map((p) => p.category)))],
    [projects]
  );

  const filtered = filter === 'All' ? projects : projects.filter((p) => p.category === filter);

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: activeTenant.branding.accentColor }}>
            Completed Portfolio
          </p>
          <h1 className="font-editorial mt-2 text-4xl font-semibold text-[var(--brand-text)]">
            Architectural & Interior Transformations
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium ${
                filter === cat
                  ? 'border-transparent text-white'
                  : 'border-[var(--brand-border)] bg-white text-[var(--brand-text)]'
              }`}
              style={filter === cat ? { backgroundColor: activeTenant.branding.primaryColor } : undefined}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-7 md:grid-cols-2">
        {filtered.map((project) => (
          <Link
            key={project.id}
            href={`/projects/${project.slug}`}
            className="group overflow-hidden rounded-xl border border-[var(--brand-border)] bg-white"
          >
            <SmartImage src={project.coverImage} alt={project.title} aspectClass="aspect-[16/10]" className="group-hover:[&_img]:scale-105" />
            <div className="p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--brand-muted)]">
                <span>{project.category} · {project.location}</span>
                <span>Completed {project.completionDate}</span>
              </div>
              <h2 className="font-editorial mt-2 text-2xl font-semibold text-[var(--brand-text)]">{project.title}</h2>
              <p className="mt-2 text-sm text-[var(--brand-muted)]">{project.description}</p>
              <div className="mt-4 flex items-center justify-between border-t border-[var(--brand-border)] pt-3 text-xs font-medium">
                <span>{project.areaSqFt} · {project.budgetRange}</span>
                <span style={{ color: activeTenant.branding.accentColor }}>View Transformation & Before/After →</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
