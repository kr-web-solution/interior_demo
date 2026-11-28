'use client';

import React, { useState } from 'react';
import { SmartImage } from '@/components/common/SmartImage';
import { useAppStore } from '@/hooks/useAppStore';

const GALLERY_ITEMS = [
  { src: '/images/hero-living.jpg', title: 'Warm Ivory & Travertine Living Salon', room: 'Living Room' },
  { src: '/images/kitchen-modular.jpg', title: 'Muted Sage & Fluted Oak Island Kitchen', room: 'Modular Kitchen' },
  { src: '/images/bedroom-suite.jpg', title: 'Bouclé & Walnut Master Suite', room: 'Bedroom' },
  { src: '/images/wardrobe-dressing.jpg', title: 'Champagne Bronze Fluted Glass Wardrobe', room: 'Wardrobe' },
  { src: '/images/false-ceiling-living.jpg', title: 'Linear Cove & Oak Slat Ceiling', room: 'False Ceiling' },
  { src: '/images/upvc-villa.jpg', title: 'Anthracite 3-Track UPVC Courtyard Doors', room: 'UPVC Solutions' },
  { src: '/images/tv-unit-console.jpg', title: 'Fluted Walnut & Stone Media Wall', room: 'Living Room' },
  { src: '/images/office-commercial.jpg', title: 'Acoustic Oak Baffle Executive Studio', room: 'Commercial' },
  { src: '/images/design-render-3d.jpg', title: '2BHK Coimbatore Living 3D Concept', room: '3D Renders' },
];

export default function GalleryPage() {
  const { activeTenant } = useAppStore();
  const [room, setRoom] = useState('All');
  const rooms = ['All', 'Living Room', 'Modular Kitchen', 'Bedroom', 'Wardrobe', 'UPVC Solutions', 'Commercial', '3D Renders'];
  const items = room === 'All' ? GALLERY_ITEMS : GALLERY_ITEMS.filter((g) => g.room === room);

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: activeTenant.branding.accentColor }}>
        Curated Lookbook
      </p>
      <h1 className="font-editorial mt-2 text-4xl font-semibold text-[var(--brand-text)]">Design & Material Gallery</h1>

      <div className="mt-6 flex flex-wrap gap-2">
        {rooms.map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setRoom(r)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-medium ${
              room === r ? 'border-transparent text-white' : 'border-[var(--brand-border)] bg-white text-[var(--brand-text)]'
            }`}
            style={room === r ? { backgroundColor: activeTenant.branding.primaryColor } : undefined}
          >
            {r}
          </button>
        ))}
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <figure key={item.title} className="overflow-hidden rounded-lg border border-[var(--brand-border)] bg-white">
            <SmartImage src={item.src} alt={item.title} aspectClass="aspect-[4/3]" />
            <figcaption className="flex items-center justify-between px-4 py-3">
              <span className="text-sm font-medium text-[var(--brand-text)]">{item.title}</span>
              <span className="text-xs text-[var(--brand-muted)]">{item.room}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
