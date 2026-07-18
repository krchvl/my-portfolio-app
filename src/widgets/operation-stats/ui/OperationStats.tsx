import { Card } from '@/shared/ui/layout';
import { Skeleton, ErrorState } from '@/shared/ui/feedback';
import { OperationStatsItem } from './OperationStatsItem';
import { FileText, ShoppingCart, ArrowLeftRight, Coins } from 'lucide-react';
import type { OperationStatsType } from '@/entities/operation/model/types';
import { useLang } from '@/shared/lib/localization';
import { useCurrency } from '@/shared/lib/currency';

interface OperationStatsProps {
  stats?: OperationStatsType;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
}

export function OperationStats({ stats, isLoading, error, onRetry }: OperationStatsProps) {
  const { t } = useLang();
  const { format } = useCurrency();

  const errorMessage = error || t.shared.unknownError;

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
      <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Card
            key={index}
            variant="raised"
            size="md"
            className="flex min-h-36 w-full items-start justify-between"
          >
            <ErrorState description={errorMessage} onRetry={onRetry} />
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <OperationStatsItem
        title={t.operations.cards.all}
        value={stats.totalCount}
        subValue={t.operations.cards.selectedPeriod}
        icon={<FileText className="size-9" />}
        variant="gray"
      />

      <OperationStatsItem
        title={t.operations.cards.buys}
        value={stats.buyCount}
        subValue={`${t.operations.cards.totalAmount} ${format(stats.buySum, { showSign: false, decimals: 0 })}`}
        icon={<ShoppingCart className="size-9" />}
        variant="green"
      />

      <OperationStatsItem
        title={t.operations.cards.sells}
        value={stats.sellCount}
        subValue={`${t.operations.cards.totalAmount} ${format(stats.sellSum, { showSign: false, decimals: 0 })}`}
        icon={<ArrowLeftRight className="size-9" />}
        variant="red"
      />

      <OperationStatsItem
        title={t.operations.cards.commissions}
        value={format(stats.feeSum, { showSign: false, decimals: 0 })}
        subValue={t.operations.cards.paid}
        icon={<Coins className="size-9" />}
        variant="purple"
      />
    </div>
  );
}
