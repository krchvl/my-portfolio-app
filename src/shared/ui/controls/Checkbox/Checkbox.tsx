import { forwardRef, useId, type ComponentPropsWithRef, type ReactNode } from 'react';
import { Check } from 'lucide-react';
import cn from '@/shared/lib/clsx';

export interface CheckboxProps extends Omit<ComponentPropsWithRef<'input'>, 'type'> {
  label?: ReactNode;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, label, id, disabled, ...props }, ref) => {
    const defaultId = useId();
    const checkboxId = id || defaultId;

    return (
      <label
        className={cn(
          'group text-body flex w-fit cursor-pointer items-center gap-2.5 select-none',
          disabled && 'pointer-events-none opacity-40',
        )}
      >
        <input
          type="checkbox"
          id={checkboxId}
          ref={ref}
          disabled={disabled}
          className="peer sr-only"
          {...props}
        />

        <div
          className={cn(
            'rounded-ui-sm border-border bg-surface flex size-4.5 shrink-0 items-center justify-center border transition-all',
            'peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground',
            'group-hover:border-border-hover',
            'peer-focus-visible:ring-ring peer-focus-visible:ring-2',
            className,
          )}
        >
          <Check className="stroke-3.5 size-3.5 scale-75 opacity-0 transition-all peer-checked:scale-100 peer-checked:opacity-100" />
        </div>

        {label && <span className="transition-colors">{label}</span>}
      </label>
    );
  },
);
