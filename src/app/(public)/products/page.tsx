'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';
import { SmartImage } from '@/components/common/SmartImage';
import { formatINR } from '@/lib/formatters';
import { Badge } from '@/components/ui/badge';

export default function ProductsPage() {
  const { activeTenant, tenantProducts } = useAppStore();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('All');

  const activeProducts = tenantProducts.filter((p) => p.status === 'Active');
  const categories = useMemo(
    () => ['All', ...Array.from(new Set(activeProducts.map((p) => p.category)))],
    [activeProducts]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activeProducts.filter((p) => {
      const catOk = category === 'All' || p.category === category;
      const qOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.material.toLowerCase().includes(q) ||
        p.finish.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [activeProducts, category, search]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: activeTenant.branding.accentColor }}>
            Catalogue
          </p>
          <h1 className="font-editorial mt-2 text-4xl font-semibold text-[var(--brand-text)]">
            Products & Architectural Systems
          </h1>
        </div>
        <search className="relative w-full md:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--brand-muted)]" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products, finish, material..."
            aria-label="Search products"
            className="h-10 w-full rounded-md border border-[var(--brand-border)] bg-white pl-9 pr-3 text-sm focus:border-[var(--brand-primary)] focus:outline-none"
          />
        </search>
      </div>

      <div className="mb-8 flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              category === cat
                ? 'border-transparent text-white'
                : 'border-[var(--brand-border)] bg-white text-[var(--brand-text)] hover:bg-[var(--brand-surface)]/40'
            }`}
            style={category === cat ? { backgroundColor: activeTenant.branding.primaryColor } : undefined}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[var(--brand-border)] bg-white p-12 text-center text-sm text-[var(--brand-muted)]">
          No products matched your filter criteria.
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <Link
              key={p.id}
              href={`/products/${p.slug}`}
              className="group flex flex-col overflow-hidden rounded-lg border border-[var(--brand-border)] bg-white transition-colors hover:border-[var(--brand-accent)]"
            >
              <SmartImage src={p.images[0]} alt={p.name} aspectClass="aspect-[4/3]" className="group-hover:[&_img]:scale-105" />
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium uppercase tracking-wider text-[var(--brand-muted)]">
                      {p.category}
                    </span>
                    <Badge>{p.availability}</Badge>
                  </div>
                  <h2 className="font-editorial mt-1.5 text-xl font-semibold text-[var(--brand-text)]">{p.name}</h2>
                  <p className="mt-1.5 line-clamp-2 text-xs text-[var(--brand-muted)]">{p.description}</p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-[var(--brand-border)] pt-3">
                  <span className="text-sm font-semibold text-[var(--brand-primary)]">
                    {formatINR(p.sellingPrice)} <span className="text-xs font-normal text-[var(--brand-muted)]">/ {p.unit}</span>
                  </span>
                  <span className="text-xs font-medium text-[var(--brand-accent)]">View Specs →</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
