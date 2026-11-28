'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Compass, ShieldCheck, Sparkles, Clock, MapPin, Phone, Mail, Star } from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';
import { SmartImage } from '@/components/common/SmartImage';
import { formatINR } from '@/lib/formatters';

const PROCESS_STEPS = [
  { step: '01', title: 'Discovery & Consultation', desc: 'Walk us through your floor plan, lifestyle routines, and investment range.' },
  { step: '02', title: 'Laser Site Measurement', desc: 'Our engineers capture millimeter-accurate site dimensions and MEP points.' },
  { step: '03', title: '3D Design & Material Board', desc: 'Review photorealistic renders, veneer swatches, and finish samples online.' },
  { step: '04', title: 'Itemized BOQ & Sign-Off', desc: 'Transparent room-by-room costing with zero hidden escalations.' },
  { step: '05', title: 'Factory Craft & Installation', desc: 'CNC precision fabrication, site installation, and weekly progress photos.' },
  { step: '06', title: 'Quality Audit & Handover', desc: '48-point snag inspection, warranty dossier, and keys handover.' },
];

export default function HomePage() {
  const { activeTenant, activeWebsite, tenantProducts } = useAppStore();
  const b = activeTenant.branding;

  const publishedServices = activeWebsite.services.filter((s) => s.published);
  const featuredProjects = activeWebsite.portfolioProjects.filter((p) => p.published).slice(0, 3);
  const featuredProducts = tenantProducts.filter((p) => p.status === 'Active').slice(0, 4);
  const testimonials = activeWebsite.testimonials.filter((t) => t.published);

  return (
    <div>
      {/* 1. Full-Width Editorial Hero Section */}
      <section className="relative overflow-hidden border-b border-[var(--brand-border)] bg-[var(--brand-bg)]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-20">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="space-y-6 lg:col-span-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--brand-border)] bg-white px-3.5 py-1 text-xs font-medium tracking-wide text-[var(--brand-primary)]">
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: b.accentColor }} />
              {b.category} · {b.location}
            </div>

            <h1 className="font-editorial text-4xl font-semibold leading-[1.12] tracking-tight text-[var(--brand-text)] sm:text-5xl lg:text-[3.4rem]">
              {activeWebsite.heroTitle}
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[var(--brand-muted)] sm:text-lg">
              {activeWebsite.heroSubtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                href="/projects"
                className="inline-flex items-center gap-2 rounded-md border border-[var(--brand-primary)] bg-white px-6 py-3 text-sm font-medium text-[var(--brand-primary)] transition-colors hover:bg-[var(--brand-surface)]/40"
              >
                Explore Our Designs
              </Link>
              <Link
                href="/book-consultation"
                className="inline-flex items-center gap-2 rounded-md px-6 py-3 text-sm font-medium text-white transition-opacity hover:opacity-90"
                style={{ backgroundColor: b.primaryColor }}
              >
                Book Free Consultation
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-[var(--brand-border)] pt-6">
              <div>
                <p className="font-editorial text-2xl font-semibold text-[var(--brand-text)]">{activeWebsite.yearsExperience}</p>
                <p className="text-xs text-[var(--brand-muted)]">Studio Craft</p>
              </div>
              <div>
                <p className="font-editorial text-2xl font-semibold text-[var(--brand-text)]">{activeWebsite.projectsDelivered}</p>
                <p className="text-xs text-[var(--brand-muted)]">Delivered Spaces</p>
              </div>
              <div>
                <p className="font-editorial text-2xl font-semibold text-[var(--brand-text)]">{activeWebsite.clientSatisfaction}</p>
                <p className="text-xs text-[var(--brand-muted)]">On-Time Handover</p>
              </div>
            </div>
          </motion.div>

          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-xl border border-[var(--brand-border)] bg-white p-2.5 shadow-sm">
              <SmartImage
                src={activeWebsite.heroImage}
                alt={`${b.companyName} signature interior design`}
                aspectClass="aspect-[16/11]"
                priority
                className="rounded-lg"
              />
              <div className="mt-3 flex items-center justify-between px-1.5 text-xs text-[var(--brand-muted)]">
                <span>Featured Residence · {b.themeLabel}</span>
                <span className="font-medium text-[var(--brand-text)]">{activeWebsite.citiesServed}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Company Introduction */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12">
          <div className="grid grid-cols-2 gap-4 lg:col-span-6">
            <SmartImage src="/images/kitchen-modular.jpg" alt="Bespoke modular kitchen joinery" aspectClass="aspect-[4/5]" className="rounded-lg" />
            <SmartImage src="/images/wardrobe-dressing.jpg" alt="Architectural walk-in wardrobe" aspectClass="aspect-[4/5] mt-8" className="rounded-lg" />
          </div>
          <div className="space-y-5 lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: b.accentColor }}>
              Studio Philosophy
            </p>
            <h2 className="font-editorial text-3xl font-semibold leading-snug text-[var(--brand-text)] sm:text-4xl">
              {activeWebsite.introHeading}
            </h2>
            <p className="text-base leading-relaxed text-[var(--brand-muted)]">{activeWebsite.introBody}</p>
            <p className="text-sm leading-relaxed text-[var(--brand-muted)]">{activeWebsite.designPhilosophy}</p>
            <div className="pt-2">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 text-sm font-medium text-[var(--brand-primary)] hover:underline"
              >
                Read Our Story & Team <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Services Overview */}
      <section className="border-y border-[var(--brand-border)] bg-[var(--brand-bg)] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: b.accentColor }}>
                Capabilities
              </p>
              <h2 className="font-editorial mt-2 text-3xl font-semibold text-[var(--brand-text)]">
                Comprehensive Interior & Fenestration Solutions
              </h2>
            </div>
            <Link href="/services" className="text-sm font-medium text-[var(--brand-primary)] hover:underline">
              View All {publishedServices.length} Services →
            </Link>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {publishedServices.slice(0, 6).map((service) => (
              <Link
                key={service.id}
                href={`/services/${service.slug}`}
                className="group overflow-hidden rounded-lg border border-[var(--brand-border)] bg-white transition-colors hover:border-[var(--brand-accent)]"
              >
                <SmartImage
                  src={service.image}
                  alt={service.title}
                  aspectClass="aspect-[4/3]"
                  className="group-hover:[&_img]:scale-105"
                />
                <div className="p-5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-editorial text-xl font-semibold text-[var(--brand-text)]">{service.title}</h3>
                    <span className="text-xs font-medium" style={{ color: b.accentColor }}>
                      {service.startingPrice}
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm text-[var(--brand-muted)]">{service.shortDescription}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Featured Projects */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: b.accentColor }}>
                Portfolio
              </p>
              <h2 className="font-editorial mt-2 text-3xl font-semibold text-[var(--brand-text)]">
                Selected Residential & Commercial Works
              </h2>
            </div>
            <Link href="/projects" className="text-sm font-medium text-[var(--brand-primary)] hover:underline">
              Explore Full Portfolio →
            </Link>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {featuredProjects.map((project) => (
              <Link
                key={project.id}
                href={`/projects/${project.slug}`}
                className="group flex flex-col overflow-hidden rounded-lg border border-[var(--brand-border)] bg-[var(--brand-bg)]/40"
              >
                <SmartImage
                  src={project.coverImage}
                  alt={project.title}
                  aspectClass="aspect-[4/3]"
                  className="group-hover:[&_img]:scale-105"
                />
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-[var(--brand-muted)]">
                      {project.category} · {project.location}
                    </p>
                    <h3 className="font-editorial mt-1.5 text-xl font-semibold text-[var(--brand-text)]">
                      {project.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm text-[var(--brand-muted)]">{project.description}</p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-[var(--brand-border)] pt-3 text-xs text-[var(--brand-muted)]">
                    <span>{project.areaSqFt}</span>
                    <span className="font-medium text-[var(--brand-text)]">{project.budgetRange}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Why Choose Us & 6. Design Process */}
      <section className="border-y border-[var(--brand-border)] bg-[var(--brand-surface)]/35 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: b.accentColor }}>
                Why {b.companyName}
              </p>
              <h2 className="font-editorial text-3xl font-semibold text-[var(--brand-text)]">
                Built for Clarity, Longevity & Peace of Mind
              </h2>
              <div className="space-y-4">
                {[
                  { icon: ShieldCheck, title: '10-Year Structural Warranty', text: 'Certified IS:710 BWP marine ply, German hardware, and lead-free UPVC profiles.' },
                  { icon: Compass, title: 'Live Customer Project Portal', text: 'Approve 3D designs, review BOQ milestones, and view site progress photos online.' },
                  { icon: Clock, title: '45–60 Day Handover Discipline', text: 'Factory-finished modular components keep site disruption minimal and predictable.' },
                  { icon: Sparkles, title: 'Zero Hidden Cost Escalations', text: 'Every hinge, quartz slab, and cove light is itemized before work begins.' },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="flex gap-3.5 rounded-lg border border-[var(--brand-border)] bg-white p-4">
                      <Icon className="mt-0.5 h-5 w-5 shrink-0" style={{ color: b.accentColor }} aria-hidden="true" />
                      <div>
                        <h3 className="text-sm font-semibold text-[var(--brand-text)]">{item.title}</h3>
                        <p className="mt-0.5 text-xs leading-relaxed text-[var(--brand-muted)]">{item.text}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="mb-6 flex items-end justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: b.accentColor }}>
                    Our Design Process
                  </p>
                  <h2 className="font-editorial mt-1 text-2xl font-semibold text-[var(--brand-text)]">
                    Six Calm Steps from Sketch to Handover
                  </h2>
                </div>
                <Link href="/design-process" className="text-xs font-medium text-[var(--brand-primary)] hover:underline">
                  Full Process →
                </Link>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {PROCESS_STEPS.map((s) => (
                  <div key={s.step} className="rounded-lg border border-[var(--brand-border)] bg-white p-5">
                    <span className="font-editorial text-2xl font-semibold" style={{ color: b.accentColor }}>
                      {s.step}
                    </span>
                    <h3 className="mt-2 text-sm font-semibold text-[var(--brand-text)]">{s.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--brand-muted)]">{s.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Featured Products */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: b.accentColor }}>
                Product Catalogue
              </p>
              <h2 className="font-editorial mt-2 text-3xl font-semibold text-[var(--brand-text)]">
                Signature Modular Joinery & UPVC Systems
              </h2>
            </div>
            <Link href="/products" className="text-sm font-medium text-[var(--brand-primary)] hover:underline">
              Browse Full Catalogue →
            </Link>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <Link
                key={product.id}
                href={`/products/${product.slug}`}
                className="group overflow-hidden rounded-lg border border-[var(--brand-border)] bg-white transition-colors hover:border-[var(--brand-accent)]"
              >
                <SmartImage
                  src={product.images[0]}
                  alt={product.name}
                  aspectClass="aspect-square"
                  className="group-hover:[&_img]:scale-105"
                />
                <div className="p-4">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--brand-muted)]">
                    {product.category}
                  </p>
                  <h3 className="mt-1 line-clamp-1 text-sm font-semibold text-[var(--brand-text)]">{product.name}</h3>
                  <p className="mt-2 text-sm font-semibold" style={{ color: b.primaryColor }}>
                    {formatINR(product.sellingPrice)} <span className="text-xs font-normal text-[var(--brand-muted)]">/ {product.unit}</span>
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Customer Testimonials */}
      <section className="border-t border-[var(--brand-border)] bg-[var(--brand-bg)] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-10 flex items-end justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: b.accentColor }}>
                Client Stories
              </p>
              <h2 className="font-editorial mt-2 text-3xl font-semibold text-[var(--brand-text)]">
                Trusted by Homeowners Across Tamil Nadu & Karnataka
              </h2>
            </div>
            <Link href="/testimonials" className="text-sm font-medium text-[var(--brand-primary)] hover:underline">
              All Reviews →
            </Link>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <blockquote key={t.id} className="flex flex-col justify-between rounded-lg border border-[var(--brand-border)] bg-white p-6">
                <div>
                  <div className="mb-3 flex gap-1" aria-label={`${t.rating} out of 5 stars`}>
                    {Array.from({ length: t.rating }).map((_, idx) => (
                      <Star key={idx} className="h-4 w-4 fill-[#B18C62] text-[#B18C62]" aria-hidden="true" />
                    ))}
                  </div>
                  <p className="text-sm leading-relaxed text-[var(--brand-text)]">&ldquo;{t.quote}&rdquo;</p>
                </div>
                <footer className="mt-5 border-t border-[var(--brand-border)] pt-3">
                  <p className="text-sm font-semibold text-[var(--brand-text)]">{t.customerName}</p>
                  <p className="text-xs text-[var(--brand-muted)]">
                    {t.projectType} · {t.location}
                  </p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Consultation CTA & Contact Strip */}
      <section className="bg-[var(--brand-surface)]/50 py-16">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: b.accentColor }}>
              Start Your Project
            </p>
            <h2 className="font-editorial text-3xl font-semibold text-[var(--brand-text)]">
              Ready to plan your 2BHK, villa, or commercial interior?
            </h2>
            <p className="max-w-2xl text-sm text-[var(--brand-muted)]">
              Book a complimentary design & site measurement consultation. Your enquiry flows directly into our studio CRM for immediate designer assignment.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/book-consultation"
                className="inline-flex items-center gap-2 rounded-md px-6 py-3 text-sm font-medium text-white"
                style={{ backgroundColor: b.primaryColor }}
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Book Free Consultation
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-md border border-[var(--brand-border)] bg-white px-6 py-3 text-sm font-medium text-[var(--brand-text)]"
              >
                Contact Studio
              </Link>
            </div>
          </div>

          <div className="rounded-lg border border-[var(--brand-border)] bg-white p-6 space-y-3 text-sm lg:col-span-5">
            <p className="font-semibold text-[var(--brand-text)]">{b.companyName} Experience Centre</p>
            <p className="flex items-start gap-2.5 text-xs text-[var(--brand-muted)]">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-accent)]" aria-hidden="true" />
              <span>{b.address}</span>
            </p>
            <p className="flex items-center gap-2.5 text-xs text-[var(--brand-muted)]">
              <Phone className="h-4 w-4 shrink-0 text-[var(--brand-accent)]" aria-hidden="true" />
              <span>{b.phone}</span>
            </p>
            <p className="flex items-center gap-2.5 text-xs text-[var(--brand-muted)]">
              <Mail className="h-4 w-4 shrink-0 text-[var(--brand-accent)]" aria-hidden="true" />
              <span>{b.email}</span>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
