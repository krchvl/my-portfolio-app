import { type ComponentPropsWithRef, forwardRef } from 'react';
import cn from '@/shared/lib/clsx';

export type SwitchProps = Omit<ComponentPropsWithRef<'input'>, 'type'>;

export const Switch = forwardRef<HTMLInputElement, SwitchProps>(
  ({ className, disabled, ...props }, ref) => {
    return (
      <label
        className={cn(
          'group relative inline-flex cursor-pointer items-center select-none',
          disabled && 'cursor-not-allowed opacity-50',
          className,
        )}
      >
        <input
          type="checkbox"
          role="switch"
          aria-checked={Boolean(props.checked ?? props.defaultChecked)}
          ref={ref}
          disabled={disabled}
          className="peer sr-only"
          {...props}
        />

        <div
          className={cn(
            'bg-surface-secondary border-border h-6 w-11 rounded-full border transition-colors duration-200',
            'peer-focus-visible:ring-ring peer-focus-visible:ring-2 peer-focus-visible:outline-hidden',
            'peer-checked:bg-primary peer-checked:border-transparent',
          )}
        />

        <div
          className={cn(
            'dark:bg-foreground absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200',
            'peer-checked:translate-x-5',
          )}
        />
      </label>
    );
  },
);
