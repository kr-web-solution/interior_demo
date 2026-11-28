'use client';

import React, { useState } from 'react';
import { SmartImage } from './SmartImage';

export function BeforeAfterSlider({
  beforeImage,
  afterImage,
  beforeLabel = 'Before (Bare Site)',
  afterLabel = 'After (Completed)',
}: {
  beforeImage: string;
  afterImage: string;
  beforeLabel?: string;
  afterLabel?: string;
}) {
  const [position, setPosition] = useState(52);

  return (
    <div className="space-y-3">
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-[var(--brand-border)]">
        <SmartImage src={afterImage} alt={afterLabel} aspectClass="h-full w-full" />
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <SmartImage src={beforeImage} alt={beforeLabel} aspectClass="h-full w-full" />
        </div>
        <div
          className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-md"
          style={{ left: `${position}%` }}
        >
          <div className="absolute top-1/2 -left-4 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/80 bg-[#303831] text-xs font-medium text-white shadow">
            ↔
          </div>
        </div>
        <span className="absolute bottom-3 left-3 rounded bg-[#252923]/80 px-2.5 py-1 text-xs font-medium text-white">
          {beforeLabel}
        </span>
        <span className="absolute bottom-3 right-3 rounded bg-white/90 px-2.5 py-1 text-xs font-medium text-[#252923]">
          {afterLabel}
        </span>
      </div>
      <div className="flex items-center gap-3">
        <label htmlFor="before-after-range" className="text-xs font-medium text-[#777D75] whitespace-nowrap">
          Compare Transformation
        </label>
        <input
          id="before-after-range"
          type="range"
          min={5}
          max={95}
          value={position}
          onChange={(e) => setPosition(Number(e.target.value))}
          className="w-full accent-[#B18C62]"
        />
      </div>
    </div>
  );
}
