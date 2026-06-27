import { forwardRef, type ComponentPropsWithRef } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import cn from '@/shared/lib/clsx';
import { Spinner } from '@/shared/ui/feedback';

const buttonVariants = cva(
  'relative inline-flex items-center justify-center font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 cursor-pointer',
  {
    variants: {
      variant: {
        primary:
          'bg-primary text-primary-foreground shadow-sm hover:bg-primary-hover active:bg-primary-active',
        secondary:
          'bg-transparent border border-border text-foreground shadow-sm hover:bg-surface-secondary hover:border-border-hover',
        transparent: 'bg-transparent text-foreground hover:bg-surface-secondary',
        danger: 'bg-danger text-danger-foreground shadow-sm hover:bg-danger/90 active:bg-danger/80',
      },
      size: {
        sm: 'rounded-ui-sm px-3 py-1.5 text-caption min-h-8',
        md: 'rounded-ui px-4 py-2 text-body min-h-10',
        lg: 'rounded-ui px-5 py-2.5 text-data min-h-11',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
);

export interface ButtonProps
  extends ComponentPropsWithRef<'button'>, VariantProps<typeof buttonVariants> {
  isLoading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, isLoading = false, size, children, disabled, ...props }, ref) => {
    return (
      <button
        disabled={disabled || isLoading}
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      >
        {isLoading && (
          <span className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center text-current">
            <Spinner size={size === 'sm' ? 'sm' : 'md'} />
          </span>
        )}

        <span
          className={cn(
            'flex items-center gap-2 transition-opacity',
            isLoading ? 'invisible opacity-0' : 'opacity-100',
          )}
        >
          {children}
        </span>
      </button>
    );
  },
);
