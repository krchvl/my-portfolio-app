import { type ComponentPropsWithRef, forwardRef } from 'react';
import cn from '@/shared/lib/clsx';

export interface SelectProps extends ComponentPropsWithRef<'select'> {
  label?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, children, label, id, ...props }, ref) => {
    return (
      <div className="group flex w-full flex-col gap-1.5">
        {label && (
          <label
            htmlFor={id}
            className="text-foreground-secondary text-xs font-medium tracking-tight"
          >
            {label}
          </label>
        )}
        <div className="relative w-full">
          <select
            id={id}
            ref={ref}
            className={cn(
              'bg-card border-border text-foreground h-10 w-full cursor-pointer appearance-none rounded-xl border px-3 pr-10 text-sm transition-all outline-none',
              'focus-visible:border-primary focus-visible:ring-primary/20 focus-visible:ring-2',
              className,
            )}
            {...props}
          >
            {children}
          </select>

          <div className="text-foreground-secondary group-focus-within:text-primary pointer-events-none absolute inset-y-0 right-3 flex items-center transition-colors">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="h-4 w-4"
            >
              <path
                fillRule="evenodd"
                d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06Z"
                clipRule="evenodd"
              />
            </svg>
          </div>
        </div>
      </div>
    );
  },
);
