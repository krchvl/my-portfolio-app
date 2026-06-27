import { type ReactNode, type ComponentPropsWithRef, forwardRef } from 'react';
import cn from '@/shared/lib/clsx';
import { Button } from '@/shared/ui/Button';

export interface ErrorStateProps extends Omit<ComponentPropsWithRef<'div'>, 'title'> {
  icon?: ReactNode;
  title?: string;
  description?: string;
  retryText?: string;
  onRetry?: () => void;
}

export const ErrorState = forwardRef<HTMLDivElement, ErrorStateProps>(({ className, icon = <span>
      ⚠️
    </span>, title = 'Ошибка загрузки данных', description = 'Не удалось загрузить данные. Попробуйте еще раз.', retryText = 'Попробовать снова', onRetry, ...props }, ref) => {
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
        <div className="bg-status-danger-muted rounded-ui mb-4 flex h-16 w-16 items-center justify-center">
          <div className="flex h-6 w-6 items-center justify-center text-xl">{icon}</div>
        </div>

        <h3 className="text-h2 mb-1">{title}</h3>

        {description && <p className="text-muted mb-5">{description}</p>}

        {onRetry && (
          <div className="flex w-full justify-center">
            <Button size="md" onClick={onRetry}>
              {retryText}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
});
