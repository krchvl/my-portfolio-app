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
        <div className="text-danger mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-500/10 dark:bg-red-500/20">
          <div className="flex h-6 w-6 items-center justify-center text-xl">{icon}</div>
        </div>

        <h3 className="text-foreground mb-1 text-base font-semibold">{title}</h3>

        {description && <p className="text-foreground-secondary mb-5 text-sm">{description}</p>}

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
