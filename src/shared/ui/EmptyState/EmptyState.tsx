import { type ReactNode, type ComponentPropsWithRef, forwardRef } from 'react';
import cn from '@/shared/lib/clsx';

export interface EmptyStateProps extends ComponentPropsWithRef<'div'> {
  icon: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}

export const EmptyState = forwardRef<HTMLDivElement, EmptyStateProps>(
  ({ className, icon, title, description, action, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'flex h-full w-full flex-col items-center justify-center p-6 text-center',
          className,
        )}
        {...props}
      >
        <div className="flex max-w-sm flex-col items-center">
          <div className="bg-surface-secondary text-foreground-secondary mb-4 flex h-16 w-16 items-center justify-center rounded-full">
            <div className="flex h-6 w-6 items-center justify-center">{icon}</div>
          </div>

          <h3 className="text-foreground mb-1 text-base font-semibold">{title}</h3>

          {description && <p className="text-foreground-secondary mb-4 text-sm">{description}</p>}

          {action && <div className="flex w-full justify-center">{action}</div>}
        </div>
      </div>
    );
  },
);
