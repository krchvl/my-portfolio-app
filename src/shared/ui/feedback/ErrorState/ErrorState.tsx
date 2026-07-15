import { type ReactNode, type ComponentPropsWithRef, forwardRef } from 'react';
import cn from '@/shared/lib/clsx';
import { Button } from '@/shared/ui/controls';
import { TriangleAlert } from 'lucide-react';
import { useLang } from '@/shared/lib/localization';

export interface ErrorStateProps extends Omit<ComponentPropsWithRef<'div'>, 'title'> {
  icon?: ReactNode;
  title?: string;
  description?: string;
  retryText?: string;
  onRetry?: () => void;
}

export const ErrorState = forwardRef<HTMLDivElement, ErrorStateProps>(
  (
    { className, icon = <TriangleAlert />, title, description, retryText, onRetry, ...props },
    ref,
  ) => {
    const { t } = useLang();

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
          <div className="bg-status-danger-muted mb-4 flex size-20 items-center justify-center rounded-full">
            <div className="flex items-center justify-center text-xl">{icon}</div>
          </div>

          <h3 className="text-h2 mb-1">{title ?? t.shared.errorState.title}</h3>

          {description && (
            <p className="text-muted mb-5">{description ?? t.shared.errorState.description}</p>
          )}

          {onRetry && (
            <div className="flex w-full justify-center">
              <Button size="md" onClick={onRetry}>
                {retryText ?? t.shared.errorState.retryText}
              </Button>
            </div>
          )}
        </div>
      </div>
    );
  },
);
