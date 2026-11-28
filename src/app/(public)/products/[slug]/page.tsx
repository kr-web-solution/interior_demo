'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';
import { SmartImage } from '@/components/common/SmartImage';
import { formatINR } from '@/lib/formatters';
import { ModalDialog } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input, Label, Textarea } from '@/components/ui/input';
import { useToast } from '@/components/common/ToastProvider';

export default function ProductDetailPage() {
  const params = useParams<{ slug: string }>();
  const { activeTenant, tenantProducts, createLead } = useAppStore();
  const { toast } = useToast();

  const product = tenantProducts.find((p) => p.slug === params.slug) ?? tenantProducts[0];
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedFinish, setSelectedFinish] = useState(product?.availableFinishes[0] ?? '');
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');

  if (!product) return null;

  const handleEnquiry = (e: React.FormEvent) => {
    e.preventDefault();
    createLead({
      customerName: name,
      phone,
      email,
      location: location || activeTenant.branding.location,
      propertyType: 'Product Enquiry',
      serviceRequirement: `${product.name} (${selectedFinish || product.finish})`,
      estimatedBudget: product.sellingPrice,
      source: 'Website',
      notes: notes || `Requested quote for SKU ${product.sku}`,
    });
    setEnquiryOpen(false);
    setName('');
    setPhone('');
    setEmail('');
    setNotes('');
    toast({
      title: 'Product enquiry logged in CRM',
      description: `${product.name} enquiry is now visible inside Admin > Leads.`,
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <Link href="/products" className="mb-6 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--brand-muted)] hover:text-[var(--brand-text)]">
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Back to Catalogue
      </Link>

      <div className="grid gap-10 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-6">
          <SmartImage
            src={product.images[selectedImage] || product.images[0]}
            alt={product.name}
            aspectClass="aspect-[4/3]"
            className="rounded-xl border border-[var(--brand-border)]"
          />
          {product.images.length > 1 ? (
            <div className="flex gap-3">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setSelectedImage(i)}
                  className={`w-24 overflow-hidden rounded-md border ${
                    selectedImage === i ? 'border-[var(--brand-accent)] ring-2 ring-[var(--brand-accent)]/30' : 'border-[var(--brand-border)]'
                  }`}
                >
                  <SmartImage src={img} alt={`${product.name} preview ${i + 1}`} aspectClass="aspect-[4/3]" />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="space-y-6 lg:col-span-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: activeTenant.branding.accentColor }}>
              {product.category} · SKU {product.sku}
            </p>
            <h1 className="font-editorial mt-2 text-3xl font-semibold text-[var(--brand-text)]">{product.name}</h1>
            <p className="mt-3 text-2xl font-semibold text-[var(--brand-primary)]">
              {formatINR(product.sellingPrice)} <span className="text-sm font-normal text-[var(--brand-muted)]">/ {product.unit}</span>
            </p>
          </div>

          <p className="text-sm leading-relaxed text-[var(--brand-muted)]">{product.description}</p>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--brand-text)]">Available Finishes</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {product.availableFinishes.map((fin) => (
                <button
                  key={fin}
                  type="button"
                  onClick={() => setSelectedFinish(fin)}
                  className={`rounded-md border px-3 py-1.5 text-xs font-medium ${
                    (selectedFinish || product.availableFinishes[0]) === fin
                      ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                      : 'border-[var(--brand-border)] bg-white text-[var(--brand-text)]'
                  }`}
                >
                  {fin}
                </button>
              ))}
            </div>
          </div>

          <dl className="grid grid-cols-1 gap-3 rounded-lg border border-[var(--brand-border)] bg-white p-5 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-[var(--brand-muted)]">Core Material</dt>
              <dd className="mt-0.5 font-medium text-[var(--brand-text)]">{product.material}</dd>
            </div>
            <div>
              <dt className="text-xs text-[var(--brand-muted)]">Standard Dimensions</dt>
              <dd className="mt-0.5 font-medium text-[var(--brand-text)]">{product.dimensions}</dd>
            </div>
            <div>
              <dt className="text-xs text-[var(--brand-muted)]">Default Finish</dt>
              <dd className="mt-0.5 font-medium text-[var(--brand-text)]">{product.finish}</dd>
            </div>
            <div>
              <dt className="text-xs text-[var(--brand-muted)]">Availability</dt>
              <dd className="mt-0.5 inline-flex items-center gap-1 font-medium text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> {product.availability}
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap gap-3">
            <Button
              variant="brand"
              size="lg"
              onClick={() => setEnquiryOpen(true)}
            >
              Request Product Quote
            </Button>
            <Link
              href="/book-consultation"
              className="inline-flex h-11 items-center rounded-md border border-[var(--brand-border)] bg-white px-5 text-sm font-medium text-[var(--brand-text)]"
            >
              Book Studio Visit
            </Link>
          </div>
        </div>
      </div>

      <ModalDialog
        open={enquiryOpen}
        onClose={() => setEnquiryOpen(false)}
        title={`Enquire: ${product.name}`}
        description={`Selected finish: ${selectedFinish || product.finish}`}
      >
        <form onSubmit={handleEnquiry} className="space-y-4">
          <div>
            <Label htmlFor="prod-enq-name">Your Name *</Label>
            <Input id="prod-enq-name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Arun Kumar" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="prod-enq-phone">Mobile Number *</Label>
              <Input id="prod-enq-phone" required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98650 11223" />
            </div>
            <div>
              <Label htmlFor="prod-enq-email">Email *</Label>
              <Input id="prod-enq-email" required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            </div>
          </div>
          <div>
            <Label htmlFor="prod-enq-loc">City / Site Location</Label>
            <Input id="prod-enq-loc" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Coimbatore" />
          </div>
          <div>
            <Label htmlFor="prod-enq-notes">Dimensions / Requirements</Label>
            <Textarea id="prod-enq-notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Share approximate dimensions or delivery timeline" />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setEnquiryOpen(false)}>Cancel</Button>
            <Button type="submit" variant="brand">Submit Enquiry</Button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
