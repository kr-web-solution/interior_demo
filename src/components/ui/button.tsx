import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2',
  {
    variants: {
      variant: {
        default: 'bg-[#465747] text-white hover:bg-[#384739]',
        brand: 'bg-[var(--brand-primary)] text-white hover:opacity-90',
        accent: 'bg-[var(--brand-accent)] text-white hover:opacity-90',
        outline: 'border border-[#E5E8E2] bg-white text-[#252923] hover:bg-[#F5F6F3]',
        ghost: 'text-[#252923] hover:bg-[#E9EEE7]/70',
        destructive: 'bg-red-700 text-white hover:bg-red-800',
        subtle: 'bg-[#E9EEE7] text-[#303831] hover:bg-[#dde5da]',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-8 px-3 text-xs',
        lg: 'h-11 px-6 text-sm',
        icon: 'h-9 w-9',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = 'button', ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
);
Button.displayName = 'Button';
