import { forwardRef } from 'react';
import { Star } from 'lucide-react';
import { AssetAvatar } from '@/entities/asset';
import type { AssetCategory, AssetDetails } from '@/entities/asset';
import { Button } from '@/shared/ui/controls';
import { formatPercent } from '@/shared/lib/format';
import cn from '@/shared/lib/clsx';
import { Badge } from '@/shared/ui/data-display';
import { useLang } from '@/shared/lib/localization';
import { useCurrency } from '@/shared/lib/currency';

export interface AssetInfoProps {
  asset: AssetDetails;
  onFavoriteToggle?: () => void;
  isLoadingFavorite?: boolean;
  className?: string;
  onBuy?: () => void;
  onSell?: () => void;
}

export const AssetInfo = forwardRef<HTMLDivElement, AssetInfoProps>(
  ({ asset, onFavoriteToggle, isLoadingFavorite = false, className, onBuy, onSell }, ref) => {
    const isPositive = asset.changeAbsolute >= 0;

    const { t } = useLang();
    const { format } = useCurrency();

    const categoryLabels: Record<AssetCategory, string> = {
      shares: t.dashboard.assets.stocks,
      etf: t.dashboard.assets.etf,
      bonds: t.dashboard.assets.bonds,
      currency: t.dashboard.assets.currency,
    };

    return (
      <div ref={ref} className={cn('flex flex-col gap-5', className)}>
        <div className="flex w-full items-center gap-3">
          <AssetAvatar
            src={asset.iconUrl}
            alt={asset.name}
            category={asset.category}
            invertOnDark={asset.invertOnDark}
            name={asset.name}
            size="lg"
          />
          <div className="flex w-full flex-col gap-1">
            <div className="flex w-full items-center justify-between gap-2.5 sm:justify-start">
              <h1 className="text-h1">{asset.name}</h1>
              <Button
                variant="secondary"
                size="md"
                onClick={onFavoriteToggle}
                isLoading={isLoadingFavorite}
                className={cn(
                  'aspect-square min-h-10 w-10 justify-center rounded-full p-2.5',
                  asset.isFavorite &&
                    'bg-primary/10 border-primary/30 text-primary hover:bg-primary/20 hover:border-primary/40',
                )}
                aria-label={
                  asset.isFavorite
                    ? t.assetDetails.actions.removeFromFavorites
                    : t.assetDetails.actions.addToFavorites
                }
              >
                <Star
                  size={20}
                  fill={asset.isFavorite ? 'currentColor' : 'none'}
                  className="stroke-primary transition-transform active:scale-90"
                />
              </Button>
            </div>
            <p className="text-caption text-foreground-muted tracking-wider uppercase">
              <Badge variant="neutral">{categoryLabels[asset.category]}</Badge>
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
          <div className="flex w-full flex-col gap-1.5">
            <div className="flex flex-col justify-between gap-1.5 md:flex-row md:items-center md:gap-x-4">
              <div className="text-display-numeric">
                {format(asset.currentPrice, { decimals: 2 })}
              </div>

              <div className="hidden w-full items-center gap-2.5 md:flex md:w-auto">
                <Button variant="primary" size="md" onClick={onBuy} className="px-6 font-medium">
                  {t.assetDetails.actions.buy}
                </Button>
                <Button variant="secondary" size="md" onClick={onSell} className="px-6 font-medium">
                  {t.assetDetails.actions.sell}
                </Button>
              </div>
            </div>

            <div
              className={cn(
                'text-body flex items-center gap-x-1 font-medium',
                isPositive ? 'text-success' : 'text-danger',
              )}
            >
              {formatPercent(asset.changePercent, true, 2)} (
              {format(asset.changeAbsolute, { decimals: 2 })}){' '}
              <span className="text-foreground-secondary text-caption">{t.shared.today}</span>
            </div>
          </div>

          <div className="flex w-full items-center gap-2.5 md:hidden">
            <Button variant="primary" size="md" onClick={onBuy} className="flex-1 px-6 font-medium">
              {t.assetDetails.actions.buy}
            </Button>
            <Button
              variant="secondary"
              size="md"
              onClick={onSell}
              className="flex-1 px-6 font-medium"
            >
              {t.assetDetails.actions.sell}
            </Button>
          </div>
        </div>
      </div>
    );
  },
);
