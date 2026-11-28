'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';
import { SmartImage } from '@/components/common/SmartImage';
import { formatDate } from '@/lib/formatters';

export default function BlogDetailPage() {
  const params = useParams<{ slug: string }>();
  const { activeTenant, activeWebsite } = useAppStore();
  const post = activeWebsite.blogPosts.find((p) => p.slug === params.slug) ?? activeWebsite.blogPosts[0];

  if (!post) return null;

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <Link href="/blog" className="mb-6 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--brand-muted)] hover:text-[var(--brand-text)]">
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Back to Journal
      </Link>

      <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: activeTenant.branding.accentColor }}>
        {post.category} · {post.readTime}
      </p>
      <h1 className="font-editorial mt-2 text-3xl font-semibold text-[var(--brand-text)] sm:text-4xl">{post.title}</h1>
      <p className="mt-2 text-xs text-[var(--brand-muted)]">
        {post.author} · {formatDate(post.publishedAt)}
      </p>

      <SmartImage src={post.coverImage} alt={post.title} aspectClass="aspect-[16/9]" className="my-8 rounded-xl" />

      <div className="space-y-5 text-base leading-relaxed text-[var(--brand-text)]">
        {post.content.map((para, i) => (
          <p key={i}>{para}</p>
        ))}
      </div>
    </article>
  );
}
