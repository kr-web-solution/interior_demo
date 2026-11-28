'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ExternalLink, Plus, Trash2 } from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';
import { slugify } from '@/lib/formatters';
import { generateId } from '@/lib/utils';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label, Textarea } from '@/components/ui/input';
import { useToast } from '@/components/common/ToastProvider';

export type CmsTab = 'pages' | 'services' | 'products' | 'projects' | 'testimonials' | 'blog';

export function WebsiteCmsPanel({ initialTab = 'pages' }: { initialTab?: CmsTab }) {
  const { activeWebsite, tenantProducts, updateWebsiteContent, updateProduct } = useAppStore();
  return (
    <WebsiteCmsInner
      key={activeWebsite.tenantId}
      initialTab={initialTab}
      activeWebsite={activeWebsite}
      tenantProducts={tenantProducts}
      updateWebsiteContent={updateWebsiteContent}
      updateProduct={updateProduct}
    />
  );
}

function WebsiteCmsInner({
  initialTab,
  activeWebsite,
  tenantProducts,
  updateWebsiteContent,
  updateProduct,
}: {
  initialTab: CmsTab;
  activeWebsite: ReturnType<typeof useAppStore>['activeWebsite'];
  tenantProducts: ReturnType<typeof useAppStore>['tenantProducts'];
  updateWebsiteContent: ReturnType<typeof useAppStore>['updateWebsiteContent'];
  updateProduct: ReturnType<typeof useAppStore>['updateProduct'];
}) {
  const { toast } = useToast();

  const [tab, setTab] = useState<CmsTab>(initialTab);
  const [heroTitle, setHeroTitle] = useState(activeWebsite.heroTitle);
  const [heroSubtitle, setHeroSubtitle] = useState(activeWebsite.heroSubtitle);
  const [introHeading, setIntroHeading] = useState(activeWebsite.introHeading);
  const [introBody, setIntroBody] = useState(activeWebsite.introBody);

  const [newBlogTitle, setNewBlogTitle] = useState('');
  const [newBlogExcerpt, setNewBlogExcerpt] = useState('');
  const [newTestName, setNewTestName] = useState('');
  const [newTestQuote, setNewTestQuote] = useState('');

  const tabs: { id: CmsTab; label: string; href: string }[] = [
    { id: 'pages', label: 'Hero & About', href: '/admin/website/pages' },
    { id: 'services', label: 'Services', href: '/admin/website/services' },
    { id: 'products', label: 'Products Visibility', href: '/admin/website/products' },
    { id: 'projects', label: 'Portfolio Projects', href: '/admin/website/projects' },
    { id: 'testimonials', label: 'Testimonials', href: '/admin/website/testimonials' },
    { id: 'blog', label: 'Blog Posts', href: '/admin/website/blog' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Website Content Management (CMS)"
        description="Edit your public website hero, services, portfolio, testimonials & journal—updates reflect immediately on the live site."
        actions={
          <Link
            href="/"
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#E5E8E2] bg-white px-3 text-xs font-medium hover:bg-[#F5F6F3]"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /> Preview Live Website
          </Link>
        }
      />

      <div className="flex flex-wrap gap-1 border-b border-[#E5E8E2]">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`border-b-2 px-3.5 py-2.5 text-xs font-medium ${
              tab === t.id ? 'border-[#465747] text-[#303831]' : 'border-transparent text-[#777D75]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'pages' ? (
        <Card>
          <CardHeader><CardTitle>Homepage Hero & Studio Introduction</CardTitle></CardHeader>
          <CardContent>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateWebsiteContent({ heroTitle, heroSubtitle, introHeading, introBody });
                toast({ title: 'Public website content published!' });
              }}
              className="space-y-4"
            >
              <div>
                <Label htmlFor="cms-ht">Hero Heading</Label>
                <Input id="cms-ht" value={heroTitle} onChange={(e) => setHeroTitle(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="cms-hs">Hero Supporting Description</Label>
                <Textarea id="cms-hs" value={heroSubtitle} onChange={(e) => setHeroSubtitle(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="cms-ih">Introduction Heading</Label>
                <Input id="cms-ih" value={introHeading} onChange={(e) => setIntroHeading(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="cms-ib">Introduction Paragraph</Label>
                <Textarea id="cms-ib" value={introBody} onChange={(e) => setIntroBody(e.target.value)} />
              </div>
              <Button type="submit">Publish Changes to Public Website</Button>
            </form>
          </CardContent>
        </Card>
      ) : null}

      {tab === 'services' ? (
        <div className="space-y-3">
          {activeWebsite.services.map((srv) => (
            <div key={srv.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E5E8E2] bg-white p-4">
              <div>
                <p className="text-sm font-semibold">{srv.title}</p>
                <p className="text-xs text-[#777D75]">{srv.shortDescription}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge>{srv.published ? 'Published' : 'Hidden'}</Badge>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    updateWebsiteContent({
                      services: activeWebsite.services.map((s) =>
                        s.id === srv.id ? { ...s, published: !s.published } : s
                      ),
                    });
                    toast({ title: `${srv.title} ${srv.published ? 'unpublished' : 'published'}` });
                  }}
                >
                  {srv.published ? 'Unpublish' : 'Publish'}
                </Button>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {tab === 'products' ? (
        <div className="space-y-3">
          {tenantProducts.map((p) => (
            <div key={p.id} className="flex items-center justify-between rounded-lg border border-[#E5E8E2] bg-white p-4">
              <div>
                <p className="text-sm font-semibold">{p.name}</p>
                <p className="text-xs text-[#777D75]">{p.category} · {p.sku}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge>{p.status}</Badge>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    updateProduct(p.id, { status: p.status === 'Active' ? 'Draft' : 'Active' });
                    toast({ title: `${p.name} visibility updated` });
                  }}
                >
                  {p.status === 'Active' ? 'Move to Draft' : 'Publish'}
                </Button>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {tab === 'projects' ? (
        <div className="space-y-3">
          {activeWebsite.portfolioProjects.map((pr) => (
            <div key={pr.id} className="flex items-center justify-between rounded-lg border border-[#E5E8E2] bg-white p-4">
              <div>
                <p className="text-sm font-semibold">{pr.title}</p>
                <p className="text-xs text-[#777D75]">{pr.category} · {pr.location}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge>{pr.published ? 'Published' : 'Draft'}</Badge>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    updateWebsiteContent({
                      portfolioProjects: activeWebsite.portfolioProjects.map((x) =>
                        x.id === pr.id ? { ...x, published: !x.published } : x
                      ),
                    });
                    toast({ title: 'Portfolio visibility updated' });
                  }}
                >
                  {pr.published ? 'Unpublish' : 'Publish'}
                </Button>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {tab === 'testimonials' ? (
        <div className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newTestName.trim() || !newTestQuote.trim()) return;
              updateWebsiteContent({
                testimonials: [
                  {
                    id: generateId('test'),
                    customerName: newTestName.trim(),
                    location: 'Coimbatore',
                    projectType: 'Full Home Interiors',
                    rating: 5,
                    quote: newTestQuote.trim(),
                    published: true,
                  },
                  ...activeWebsite.testimonials,
                ],
              });
              setNewTestName('');
              setNewTestQuote('');
              toast({ title: 'Testimonial published to website' });
            }}
            className="rounded-lg border border-[#E5E8E2] bg-white p-4 space-y-3"
          >
            <p className="text-xs font-semibold">Add Client Testimonial</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input value={newTestName} onChange={(e) => setNewTestName(e.target.value)} placeholder="Customer Name" />
              <Input value={newTestQuote} onChange={(e) => setNewTestQuote(e.target.value)} placeholder="Client Quote" />
            </div>
            <Button type="submit" size="sm"><Plus className="h-3.5 w-3.5" /> Add Testimonial</Button>
          </form>

          {activeWebsite.testimonials.map((t) => (
            <div key={t.id} className="flex items-start justify-between gap-3 rounded-lg border border-[#E5E8E2] bg-white p-4">
              <div>
                <p className="text-sm font-semibold">{t.customerName} · {t.location}</p>
                <p className="mt-1 text-xs text-[#777D75]">&ldquo;{t.quote}&rdquo;</p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Delete testimonial"
                onClick={() => {
                  updateWebsiteContent({
                    testimonials: activeWebsite.testimonials.filter((x) => x.id !== t.id),
                  });
                  toast({ title: 'Testimonial removed' });
                }}
              >
                <Trash2 className="h-4 w-4 text-red-600" aria-hidden="true" />
              </Button>
            </div>
          ))}
        </div>
      ) : null}

      {tab === 'blog' ? (
        <div className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newBlogTitle.trim()) return;
              updateWebsiteContent({
                blogPosts: [
                  {
                    id: generateId('blog'),
                    slug: slugify(newBlogTitle),
                    title: newBlogTitle.trim(),
                    category: 'Design Guide',
                    excerpt: newBlogExcerpt.trim() || 'Editorial note from our design studio.',
                    content: [newBlogExcerpt.trim() || 'Editorial note from our design studio.'],
                    coverImage: '/images/hero-living.jpg',
                    author: 'Studio Editorial Team',
                    publishedAt: new Date().toISOString().slice(0, 10),
                    readTime: '3 min read',
                    published: true,
                  },
                  ...activeWebsite.blogPosts,
                ],
              });
              setNewBlogTitle('');
              setNewBlogExcerpt('');
              toast({ title: 'Blog post published' });
            }}
            className="rounded-lg border border-[#E5E8E2] bg-white p-4 space-y-3"
          >
            <p className="text-xs font-semibold">Publish New Blog Article</p>
            <Input value={newBlogTitle} onChange={(e) => setNewBlogTitle(e.target.value)} placeholder="Article Title" />
            <Textarea value={newBlogExcerpt} onChange={(e) => setNewBlogExcerpt(e.target.value)} placeholder="Summary / Article Body" />
            <Button type="submit" size="sm"><Plus className="h-3.5 w-3.5" /> Publish Article</Button>
          </form>

          {activeWebsite.blogPosts.map((post) => (
            <div key={post.id} className="flex items-center justify-between rounded-lg border border-[#E5E8E2] bg-white p-4">
              <div>
                <p className="text-sm font-semibold">{post.title}</p>
                <p className="text-xs text-[#777D75]">{post.category} · {post.publishedAt}</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  updateWebsiteContent({
                    blogPosts: activeWebsite.blogPosts.map((b) =>
                      b.id === post.id ? { ...b, published: !b.published } : b
                    ),
                  });
                  toast({ title: 'Article publish state toggled' });
                }}
              >
                {post.published ? 'Unpublish' : 'Publish'}
              </Button>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
