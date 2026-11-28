import * as React from 'react';
import { cn } from '@/lib/utils';

export type BadgeTone = 'green' | 'blue' | 'amber' | 'red' | 'grey' | 'bronze';

const TONE_MAP: Record<BadgeTone, string> = {
  green: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  blue: 'bg-sky-50 text-sky-800 border-sky-200',
  amber: 'bg-amber-50 text-amber-800 border-amber-200',
  red: 'bg-red-50 text-red-800 border-red-200',
  grey: 'bg-stone-100 text-stone-700 border-stone-200',
  bronze: 'bg-[#E6DED1] text-[#252923] border-[#d3c7b4]',
};

export function getSemanticTone(status: string): BadgeTone {
  const s = status.toLowerCase();
  if (
    s.includes('completed') ||
    s.includes('approved') ||
    s.includes('accepted') ||
    s.includes('paid') && !s.includes('partially') ||
    s.includes('won') ||
    s === 'active' ||
    s === 'received' ||
    s === 'present' ||
    s === 'in stock'
  ) {
    return 'green';
  }
  if (
    s.includes('progress') ||
    s.includes('sent') ||
    s.includes('confirmed') ||
    s.includes('scheduled') ||
    s.includes('qualified') ||
    s.includes('viewed') ||
    s.includes('site visit') ||
    s.includes('design') ||
    s.includes('negotiation') ||
    s.includes('manufacturing') ||
    s.includes('installation') ||
    s.includes('contacted')
  ) {
    return 'blue';
  }
  if (
    s.includes('pending') ||
    s.includes('partially') ||
    s.includes('review') ||
    s.includes('rescheduled') ||
    s.includes('revision') ||
    s.includes('trial') ||
    s.includes('limited') ||
    s.includes('new')
  ) {
    return 'amber';
  }
  if (
    s.includes('overdue') ||
    s.includes('rejected') ||
    s.includes('lost') ||
    s.includes('cancelled') ||
    s.includes('expired') ||
    s.includes('past_due') ||
    s.includes('urgent')
  ) {
    return 'red';
  }
  return 'grey';
}

export function Badge({
  children,
  tone,
  className,
}: {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  const resolvedTone = tone ?? (typeof children === 'string' ? getSemanticTone(children) : 'grey');
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-tight whitespace-nowrap',
        TONE_MAP[resolvedTone],
        className
      )}
    >
      {children}
    </span>
  );
}
