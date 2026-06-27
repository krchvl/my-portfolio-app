import { type ComponentPropsWithRef, forwardRef } from 'react';
import cn from '@/shared/lib/clsx';
import { useRadioGroup } from './RadioGroupContext';

export interface RadioGroupItemProps extends ComponentPropsWithRef<'button'> {
  value: string;
}

export const RadioGroupItem = forwardRef<HTMLButtonElement, RadioGroupItemProps>(
  ({ className, value, children, onClick, ...props }, ref) => {
    const context = useRadioGroup();
    const isChecked = context.value === value;

    return (
      <button
        ref={ref}
        type="button"
        role="radio"
        aria-checked={isChecked}
        onClick={(e) => {
          if (onClick) onClick(e);
          if (!isChecked && context.onValueChange) {
            context.onValueChange(value);
          }
        }}
        className={cn(
          'group text-foreground flex w-fit cursor-pointer items-center gap-3 text-sm font-medium transition-colors outline-none select-none',
          className,
        )}
        {...props}
      >
        <input
          type="radio"
          name={context.name}
          value={value}
          checked={isChecked}
          className="sr-only"
          readOnly
        />

        <div
          className={cn(
            'border-border flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-all',
            'group-focus-visible:ring-ring group-focus-visible:ring-offset-surface group-focus-visible:ring-2 group-focus-visible:ring-offset-2',
            isChecked && 'border-primary text-primary',
          )}
        >
          <div
            className={cn(
              'bg-primary h-2.5 w-2.5 scale-0 rounded-full transition-transform duration-150 ease-out',
              isChecked && 'scale-100',
            )}
          />
        </div>

        {children && (
          <span className="text-foreground group-hover:text-foreground/80 transition-colors">
            {children}
          </span>
        )}
      </button>
    );
  },
);
