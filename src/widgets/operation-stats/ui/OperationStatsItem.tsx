import type { ReactNode } from 'react';
import { Card } from '@/shared/ui/layout';
import cn from '@/shared/lib/clsx';

export interface OperationStatsItemProps {
  title: string;
  value: ReactNode;
  subValue?: ReactNode;
  icon: ReactNode;
  variant: 'gray' | 'green' | 'red' | 'purple';
}

export function OperationStatsItem({
  title,
  value,
  subValue,
  icon,
  variant,
}: OperationStatsItemProps) {
  return (
    <Card variant="raised" size="md" className="flex w-full items-start justify-between">
      <div className="flex flex-col gap-1.5">
        <div className="flex flex-col gap-0.5">
          <span className="text-muted tracking-wide uppercase">{title}</span>
          <span className="text-display-numeric">{value}</span>
        </div>
        {subValue && <span className="text-caption">{subValue}</span>}
      </div>

      <div
        className={cn(
          'rounded-ui flex size-15 shrink-0 items-center justify-center transition-colors',
          variant === 'gray' && 'bg-foreground/5 text-foreground-secondary',
          variant === 'green' && 'bg-status-success-muted',
          variant === 'red' && 'bg-status-danger-muted',
          variant === 'purple' && 'bg-primary/10 text-primary',
        )}
      >
        {icon}
      </div>
    </Card>
  );
}
