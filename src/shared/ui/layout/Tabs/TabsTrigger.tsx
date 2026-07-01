import { type ComponentPropsWithRef, forwardRef } from 'react';
import cn from '@/shared/lib/clsx';
import { useTabs } from './TabsContext';

export interface TabsTriggerProps extends ComponentPropsWithRef<'button'> {
  value: string;
}

export const TabsTrigger = forwardRef<HTMLButtonElement, TabsTriggerProps>(
  ({ className, value, onClick, ...props }, ref) => {
    const context = useTabs();
    const isActive = context.value === value;

    const tabId = `${context.baseId}-tab-${value}`;
    const panelId = `${context.baseId}-panel-${value}`;

    return (
      <button
        ref={ref}
        type="button"
        role="tab"
        id={tabId}
        aria-selected={isActive}
        aria-controls={panelId}
        tabIndex={isActive ? 0 : -1}
        onClick={(e) => {
          if (onClick) onClick(e);

          if (!isActive) {
            context.onValueChange(value);
          }
        }}
        className={cn(
          'rounded-ui relative z-10 border border-transparent px-4 py-1.5 transition-colors duration-250 ease-out',
          'focus-visible:ring-ring focus-visible:ring-offset-surface focus-visible:z-20 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none',
          isActive
            ? 'text-surface cursor-default font-semibold'
            : 'text-foreground-secondary hover:text-foreground cursor-pointer',
          className,
        )}
        {...props}
      />
    );
  },
);
