import { type ComponentPropsWithRef, forwardRef } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import cn from '@/shared/lib/clsx';

const spinnerVariants = cva(
  'animate-spin rounded-full border-2 border-current border-t-transparent shrink-0',
  {
    variants: {
      size: {
        sm: 'size-4',
        md: 'size-5',
        lg: 'size-7 border-3',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  },
);

export interface SpinnerProps
  extends ComponentPropsWithRef<'div'>, VariantProps<typeof spinnerVariants> {}

export const Spinner = forwardRef<HTMLDivElement, SpinnerProps>(
  ({ className, size, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(spinnerVariants({ size, className }))}
      role="status"
      aria-label="Загрузка"
      {...props}
    />
  ),
);
