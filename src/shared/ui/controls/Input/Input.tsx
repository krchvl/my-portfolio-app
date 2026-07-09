import cn from '@/shared/lib/clsx';
import { cva, type VariantProps } from 'class-variance-authority';
import { forwardRef, type ElementType, type ReactNode, type ComponentPropsWithRef } from 'react';
import { IMaskInput } from 'react-imask';

const inputVariants = cva(
  'flex w-full bg-surface transition-colors file:border-0 file:bg-transparent file:font-medium placeholder:text-foreground-muted focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'border border-border hover:border-border-hover focus-visible:border-border-hover',
        filled:
          'border border-transparent bg-surface-secondary hover:bg-surface-secondary/80 focus-visible:bg-surface',
      },
      size: {
        sm: 'rounded-ui-sm px-3 py-1.5 text-caption h-8 file:text-xs',
        md: 'rounded-ui px-3.5 py-2 text-body h-10 file:text-sm',
        lg: 'rounded-ui px-4 py-2.5 text-data h-12 file:text-base',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  },
);

type CombinedInputProps = ComponentPropsWithRef<'input'> &
  Partial<ComponentPropsWithRef<typeof IMaskInput>>;

export interface InputProps
  extends Omit<CombinedInputProps, 'size' | 'as'>, VariantProps<typeof inputVariants> {
  error?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  as?: ElementType;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      variant,
      size,
      error,
      leftIcon,
      rightIcon,
      type = 'text',
      as: Component = 'input',
      ...props
    },
    ref,
  ) => {
    const paddingLeft = leftIcon ? 'pl-10' : '';

    return (
      <div className="relative w-full">
        {leftIcon && (
          <div className="text-foreground-muted pointer-events-none absolute inset-y-0 left-3 flex items-center">
            {leftIcon}
          </div>
        )}
        <Component
          type={type}
          ref={ref}
          className={cn(
            inputVariants({ variant, size }),
            paddingLeft,
            error &&
              'border-danger hover:border-danger focus-visible:border-danger focus-visible:ring-danger',
            className,
          )}
          {...props}
        />
        {rightIcon && (
          <div className="text-foreground-muted absolute inset-y-0 right-3 flex items-center">
            {rightIcon}
          </div>
        )}
      </div>
    );
  },
);
