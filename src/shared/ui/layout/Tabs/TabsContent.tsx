import { type ReactNode, type ComponentPropsWithRef, forwardRef } from 'react';
import cn from '@/shared/lib/clsx';
import { useTabs } from './TabsContext';

export interface TabsContentProps extends ComponentPropsWithRef<'div'> {
  value: string;
  children: ReactNode;
}

export const TabsContent = forwardRef<HTMLDivElement, TabsContentProps>(
  ({ className, value, children, ...props }, ref) => {
    const context = useTabs();
    const isActive = context.value === value;

    const tabId = `${context.baseId}-tab-${value}`;
    const panelId = `${context.baseId}-panel-${value}`;

    if (!isActive) return null;

    return (
      <div
        ref={ref}
        role="tabpanel"
        id={panelId}
        aria-labelledby={tabId}
        tabIndex={0}
        className={cn(
          'focus-visible:ring-ring mt-4 rounded-xl focus-visible:ring-2 focus-visible:outline-none',
          className,
        )}
        {...props}
      >
        {children}
      </div>
    );
  },
);
