import { Card } from '@/shared/ui/layout';
import { Skeleton, ErrorState } from '@/shared/ui/feedback';
import { OperationStatsItem } from './OperationStatsItem';
import { FileText, ShoppingCart, ArrowLeftRight, Coins } from 'lucide-react';
import { formatCurrency } from '@/shared/lib/format';
import type { OperationStatsType } from '@/entities/operation/model/types';

interface OperationStatsProps {
  stats?: OperationStatsType;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
}

export function OperationStats({ stats, isLoading, error, onRetry }: OperationStatsProps) {
  if (isLoading) {
    return (
      <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Card
            key={index}
            variant="raised"
            size="md"
            className="flex min-h-36 w-full items-start justify-between"
          >
            <div className="flex w-2/3 flex-col gap-3">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="mt-1 h-8 w-full" />
              <Skeleton className="mt-1 h-5 w-32" />
            </div>
            <Skeleton className="rounded-ui size-15 shrink-0" />
          </Card>
        ))}
      </div>
    );
  }

  if (error || !stats) {
    return (
      <Card variant="raised" size="md" className="w-full py-6">
        <ErrorState description={error || 'Произошла непредвиденная ошибка'} onRetry={onRetry} />
      </Card>
    );
  }

  return (
    <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <OperationStatsItem
        title="Все операции"
        value={stats.totalCount}
        subValue="за выбранный период"
        icon={<FileText className="size-9" />}
        variant="gray"
      />

      <OperationStatsItem
        title="Покупки"
        value={stats.buyCount}
        subValue={`на сумму ${formatCurrency(stats.buySum, false, 0)}`}
        icon={<ShoppingCart className="size-9" />}
        variant="green"
      />

      <OperationStatsItem
        title="Продажи"
        value={stats.sellCount}
        subValue={`на сумму ${formatCurrency(stats.sellSum, false, 0)}`}
        icon={<ArrowLeftRight className="size-9" />}
        variant="red"
      />

      <OperationStatsItem
        title="Комиссии"
        value={formatCurrency(stats.feeSum, false, 0)}
        subValue="уплачено"
        icon={<Coins className="size-9" />}
        variant="purple"
      />
    </div>
  );
}
