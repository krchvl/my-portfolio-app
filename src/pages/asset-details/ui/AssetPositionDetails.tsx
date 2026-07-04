import { Card } from '@/shared/ui/layout';
import { formatCurrency, formatPercent } from '@/shared/lib/format';
import cn from '@/shared/lib/clsx';
import type { AssetDetails } from '@/entities/asset';
import { EmptyState } from '@/shared/ui/feedback';
import { BriefcaseIcon } from 'lucide-react';

export interface AssetPositionDetailsProps {
  asset: AssetDetails;
  className?: string;
}

export function AssetPositionDetails({ asset, className }: AssetPositionDetailsProps) {
  const position = asset.myPosition;

  if (!position) {
    return (
      <Card
        variant="raised"
        size="md"
        className={cn('flex min-h-80 flex-col justify-center', className)}
      >
        <EmptyState
          icon={<BriefcaseIcon className="size-8" />}
          title="Актива нет в портфеле"
          description={`Вы еще не приобрели активы ${asset.name}.`}
        />
      </Card>
    );
  }

  const isPositive = position.totalChangeAbsolute >= 0;

  return (
    <Card variant="raised" size="md" className={cn('flex flex-col gap-2.5', className)}>
      <span className="text-muted tracking-wide uppercase">В портфеле</span>

      <div className="flex flex-col items-baseline justify-between gap-y-3">
        <span className="text-h1 font-bold">{position.amount} шт.</span>
        <div className="flex w-full items-center justify-between">
          <span className="text-h2 font-semibold">
            {formatCurrency(position.totalValue, false, 2)}
          </span>
          <span className={cn(isPositive ? 'text-success' : 'text-danger')}>
            {formatPercent(position.totalChangePercent, true, 2)}
          </span>
        </div>
      </div>

      <hr className="border-border" />

      <div className="text-caption mt-3 flex flex-col gap-7">
        <div className="flex justify-between">
          <span className="text-body font-normal">Средняя цена</span>
          <span className="text-body font-semibold">
            {formatCurrency(position.avgPrice, false, 2)}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-body font-normal">Текущая цена</span>
          <span className="text-body font-semibold">
            {formatCurrency(asset.currentPrice, false, 2)}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-body font-normal">Стоимость позиции</span>
          <span className="text-body font-semibold">
            {formatCurrency(position.totalValue, false, 2)}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-body font-normal">Изменение</span>
          <span className={cn('text-body', isPositive ? 'text-success' : 'text-danger')}>
            {formatCurrency(position.totalChangeAbsolute, true, 2)}
          </span>
        </div>
      </div>
    </Card>
  );
}
