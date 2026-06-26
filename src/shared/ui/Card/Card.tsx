import cn from '@/shared/lib/clsx';
import { cva, type VariantProps } from 'class-variance-authority';
import { forwardRef, type ComponentPropsWithRef } from 'react';

const cardVariants = cva(
  'rounded-ui border border-border bg-surface text-foreground transition-all',
  {
    variants: {
      variant: {
        default: 'shadow-none',
        raised: 'shadow-sm',
        secondary: 'bg-surface-secondary border-transparent',
      },
      size: {
        none: 'p-0',
        sm: 'p-4',
        md: 'p-6',
      },
      hoverable: {
        true: 'hover:border-border-hover hover:shadow-md',
        false: '',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
      hoverable: false,
    },
  },
);

export interface CardProps
  extends ComponentPropsWithRef<'div'>, VariantProps<typeof cardVariants> {}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant, size, hoverable, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(cardVariants({ variant, size, hoverable, className }))}
        {...props}
      />
    );
  },
);
