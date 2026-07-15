import type { AssetDetails } from '@/entities/asset';
import { Card } from '@/shared/ui/layout';
import cn from '@/shared/lib/clsx';
import { useLang } from '@/shared/lib/localization';

export interface AssetInfoFooterProps {
  asset: AssetDetails;
  className?: string;
}

export function AssetInfoFooter({ asset, className }: AssetInfoFooterProps) {
  const { t } = useLang();

  const metrics = asset.metrics;

  if (!metrics) return null;

  return (
    <div className={cn('w-full', className)}>
      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
        <Card className="h-fit space-y-4 p-6">
          <h3 className="text-muted tracking-wide uppercase">{t.assetDetails.about.title}</h3>
          <p className="text-body leading-relaxed">{asset.description}</p>
        </Card>

        <Card className="p-6">
          <h3 className="text-muted tracking-wide uppercase">{t.assetDetails.indicators.title}</h3>
          <div className="mt-5 grid gap-y-7">
            <div className="flex items-center justify-between">
              <span className="text-body font-normal">{t.assetDetails.indicators.marketCap}</span>
              <span className="text-body font-semibold">{metrics.marketCap || '—'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-body font-normal">{t.assetDetails.indicators.pe}</span>
              <span className="text-body font-semibold">{metrics.pe || '—'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-body font-normal">
                {t.assetDetails.indicators.dividendYield}
              </span>
              <span className="text-body text-success font-semibold">
                {metrics.dividendYield || '—'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-body font-normal">{t.assetDetails.indicators.eps}</span>
              <span className="text-body font-semibold">{metrics.eps || '—'}</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
