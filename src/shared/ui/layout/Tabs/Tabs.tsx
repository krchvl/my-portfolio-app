import { type ComponentPropsWithRef, forwardRef, useId, useMemo } from 'react';
import cn from '@/shared/lib/clsx';
import { TabsContext, type TabsContextType } from './TabsContext';

export interface TabsProps extends ComponentPropsWithRef<'div'>, TabsContextType {}

export const Tabs = forwardRef<HTMLDivElement, TabsProps>(
  ({ className, value, onValueChange, baseId, ...props }, ref) => {
    const genId = useId();
    const id = baseId ?? genId;

    const contextValue = useMemo(
      () => ({ value, onValueChange, baseId: id }),
      [value, onValueChange, id],
    );

    return (
      <TabsContext.Provider value={contextValue}>
        <div ref={ref} className={cn('w-full', className)} {...props} />
      </TabsContext.Provider>
    );
  },
);
