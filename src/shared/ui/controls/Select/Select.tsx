import { type ComponentPropsWithRef, forwardRef } from 'react';
import cn from '@/shared/lib/clsx';
import { ChevronDown } from 'lucide-react';

export interface SelectProps extends ComponentPropsWithRef<'select'> {
  label?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, children, label, id, ...props }, ref) => {
    return (
      <div className="group flex w-full flex-col gap-1.5">
        {label && (
          <label htmlFor={id} className="text-h3">
            {label}
          </label>
        )}
        <div className="relative w-full">
          <select
            id={id}
            ref={ref}
            className={cn(
              'bg-card border-border text-body rounded-ui h-10 w-full cursor-pointer appearance-none border px-3 pr-10 transition-all outline-none',
              'focus-visible:border-primary focus-visible:ring-primary/20 focus-visible:ring-2',
              className,
            )}
            {...props}
          >
            {children}
          </select>

          <div className="text-foreground-secondary group-focus-within:text-primary pointer-events-none absolute inset-y-0 right-3 flex items-center transition-colors">
            <ChevronDown className="text-foreground-secondary size-4 shrink-0 transition-transform duration-200 peer-data-[state=open]:rotate-180" />
          </div>
        </div>
      </div>
    );
  },
);
