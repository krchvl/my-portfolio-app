import { Card } from '@/shared/ui/layout';
import { formatPercent } from '@/shared/lib/format';
import cn from '@/shared/lib/clsx';
import type { AssetDetails } from '@/entities/asset';
import { EmptyState } from '@/shared/ui/feedback';
import { BriefcaseIcon } from 'lucide-react';
import { useLang } from '@/shared/lib/localization';
import { useCurrency } from '@/shared/lib/currency';

export interface AssetPositionDetailsProps {
  asset: AssetDetails;
  className?: string;
}

export function AssetPositionDetails({ asset, className }: AssetPositionDetailsProps) {
  const position = asset.myPosition;
  const { t } = useLang();
  const { format } = useCurrency();

  if (!position) {
    return (
      <Card
        variant="raised"
        size="md"
        className={cn('flex min-h-80 flex-col justify-center', className)}
      >
        <EmptyState
          icon={<BriefcaseIcon className="size-8" />}
          title={t.assetDetails.inPortfolio.assetNotFoundInPortfolio.title}
          description={t.assetDetails.inPortfolio.assetNotFoundInPortfolio.description}
        />
      </Card>
    );
  }

  const isPositive = position.totalChangeAbsolute >= 0;

  return (
    <Card variant="raised" size="md" className={cn('flex flex-col gap-2.5', className)}>
      <span className="text-muted tracking-wide uppercase">{t.assetDetails.inPortfolio.title}</span>

      <div className="flex flex-col items-baseline justify-between gap-y-3">
        <span className="text-h1 font-bold">
          {position.amount} {t.shared.units}
        </span>
        <div className="flex w-full items-center justify-between">
          <span className="text-h2 font-semibold">
            {format(position.totalValue, { decimals: 2 })}
          </span>
          <span className={cn(isPositive ? 'text-success' : 'text-danger')}>
            {formatPercent(position.totalChangePercent, true, 2)}
          </span>
        </div>
      </div>

      <hr className="border-border" />

      <div className="text-caption mt-3 flex flex-col gap-7">
        <div className="flex justify-between">
          <span className="text-body font-normal">{t.assetDetails.inPortfolio.averagePrice}</span>
          <span className="text-body font-semibold">
            {format(position.avgPrice, { decimals: 2 })}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-body font-normal">{t.assetDetails.inPortfolio.currentPrice}</span>
          <span className="text-body font-semibold">
            {format(asset.currentPrice, { decimals: 2 })}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-body font-normal">{t.assetDetails.inPortfolio.positionValue}</span>
          <span className="text-body font-semibold">
            {format(position.totalValue, { decimals: 2 })}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-body font-normal">{t.assetDetails.inPortfolio.change}</span>
          <span className={cn('text-body', isPositive ? 'text-success' : 'text-danger')}>
            {format(position.totalChangeAbsolute, { showSign: true, decimals: 2 })}
          </span>
        </div>
      </div>
    </Card>
  );
}
