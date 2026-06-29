import { forwardRef, type ComponentPropsWithRef } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import cn from '@/shared/lib/clsx';

const badgeVariants = cva(
  'inline-flex items-center justify-center font-medium transition-colors border rounded-ui-sm tracking-wide shrink-0',
  {
    variants: {
      variant: {
        success: 'bg-status-success-muted border-success/20',
        danger: 'bg-status-danger-muted border-danger/20',
        warning: 'bg-warning/10 border-warning/20 text-warning',
        info: 'bg-info/10 border-info/20 text-info',
        neutral: 'bg-surface-secondary border-border text-foreground-secondary',
      },
      size: {
        sm: 'px-1 py-0.5 scale-95 text-xs origin-center',
        md: 'px-1 py-0.5',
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
