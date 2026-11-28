'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  aspectClass?: string;
  priority?: boolean;
}

export function SmartImage({
  src,
  alt,
  className,
  aspectClass = 'aspect-[4/3]',
  priority = false,
}: SmartImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const resolvedSrc = !src || failedSrc === src ? '/images/fallback-interior.svg' : src;

  return (
    <div className={cn('relative overflow-hidden bg-[#E6DED1]/40', aspectClass, className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={resolvedSrc}
        alt={alt}
        fetchPriority={priority ? 'high' : undefined}
        loading={priority ? undefined : 'lazy'}
        onError={() => setFailedSrc(src)}
        className="h-full w-full object-cover transition-transform duration-500"
      />
    </div>
  );
}
