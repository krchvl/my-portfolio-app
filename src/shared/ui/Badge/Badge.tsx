import { forwardRef, type ComponentPropsWithRef } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import cn from '@/shared/lib/clsx';

const badgeVariants = cva(
  'inline-flex items-center justify-center font-medium transition-colors border rounded-md tracking-wide',
  {
    variants: {
      variant: {
        success: 'bg-success/10 border-success/20 text-success',
        warning: 'bg-warning/10 border-warning/20 text-warning',
        danger: 'bg-danger/10 border-danger/20 text-danger',
        info: 'bg-info/10 border-info/20 text-info',
        neutral: 'bg-surface-secondary border-border text-foreground-secondary',
      },
      size: {
        sm: 'px-2 py-0.5 text-xs scale-95 origin-center',
        md: 'px-2.5 py-1 text-xs leading-4',
      },
    },
    defaultVariants: {
      variant: 'neutral',
      size: 'md',
    },
  },
);

export interface BadgeProps
  extends ComponentPropsWithRef<'span'>, VariantProps<typeof badgeVariants> {}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <span ref={ref} className={cn(badgeVariants({ variant, size, className }))} {...props} />
    );
  },
);
