'use client';

import React from 'react';
import Link from 'next/link';
import { useAppStore } from '@/hooks/useAppStore';
import { SmartImage } from '@/components/common/SmartImage';
import { formatDate } from '@/lib/formatters';

export default function BlogPage() {
  const { activeTenant, activeWebsite } = useAppStore();
  const posts = activeWebsite.blogPosts.filter((b) => b.published);

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: activeTenant.branding.accentColor }}>
        Editorial Journal
      </p>
      <h1 className="font-editorial mt-2 text-4xl font-semibold text-[var(--brand-text)]">
        Insights on Materials, Joinery & Spatial Living
      </h1>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {posts.map((post) => (
          <Link key={post.id} href={`/blog/${post.slug}`} className="group overflow-hidden rounded-lg border border-[var(--brand-border)] bg-white">
            <SmartImage src={post.coverImage} alt={post.title} aspectClass="aspect-[4/3]" className="group-hover:[&_img]:scale-105" />
            <div className="p-5">
              <p className="text-[11px] font-medium uppercase tracking-wider" style={{ color: activeTenant.branding.accentColor }}>
                {post.category} · {post.readTime}
              </p>
              <h2 className="font-editorial mt-2 text-xl font-semibold text-[var(--brand-text)]">{post.title}</h2>
              <p className="mt-2 line-clamp-2 text-sm text-[var(--brand-muted)]">{post.excerpt}</p>
              <p className="mt-4 text-xs text-[var(--brand-muted)]">
                By {post.author} · {formatDate(post.publishedAt)}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
