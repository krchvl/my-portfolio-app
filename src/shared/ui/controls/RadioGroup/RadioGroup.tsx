import { type ComponentPropsWithRef, forwardRef, useId, useMemo } from 'react';
import cn from '@/shared/lib/clsx';
import { RadioGroupContext, type RadioGroupContextType } from './RadioGroupContext';

export interface RadioGroupProps extends ComponentPropsWithRef<'div'>, RadioGroupContextType {}

export const RadioGroup = forwardRef<HTMLDivElement, RadioGroupProps>(
  ({ className, value, onValueChange, name, children, ...props }, ref) => {
    const generatedName = useId();
    const groupName = name ?? generatedName;

    const contextValue = useMemo(
      () => ({ value, onValueChange, name: groupName }),
      [value, onValueChange, groupName],
    );

    return (
      <RadioGroupContext.Provider value={contextValue}>
        <div ref={ref} role="radiogroup" className={cn('grid gap-2', className)} {...props}>
          {children}
        </div>
      </RadioGroupContext.Provider>
    );
  },
);
