import { Card } from '@/shared/ui/layout';
import { ErrorState, Skeleton } from '@/shared/ui/feedback';
import { AssetAvatar } from '@/entities/asset';
import { Badge } from '@/shared/ui/data-display';
import { useGetMarketLeadersQuery } from '@/entities/market';
import { isCustomError } from '@/shared/lib/api';
import { Link } from 'react-router-dom';
import { formatPercent } from '@/shared/lib/format';
import { useLang } from '@/shared/lib/localization';
import { useCurrency } from '@/shared/lib/currency';

export default function MarketLeaders() {
  const { t } = useLang();
  const { format } = useCurrency();

  const { data: leaders = [], isLoading, error, refetch } = useGetMarketLeadersQuery();

  const errorMessage = isCustomError(error) ? error.error : t.shared.unknownError;

  if (isLoading) {
    return (
      <Card size="md" className="flex h-full flex-col justify-between">
        <div className="flex flex-col gap-y-2">
          <Skeleton className="h-6 w-1/2" />
        </div>

        <div className="my-auto flex flex-col gap-y-3 py-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-center justify-between px-2 py-1.5">
              <div className="flex flex-1 items-center gap-x-3">
                <Skeleton className="rounded-ui-sm h-8 w-8 shrink-0" />
                <div className="flex w-2/3 flex-col gap-y-1">
                  <Skeleton className="h-4 w-1/4" />
                  <Skeleton className="h-3 w-3/4" />
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-x-4">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="rounded-ui-sm h-5 w-14" />
              </div>
            </div>
          ))}
        </div>
      </Card>
    );
  }

  if (error) {
    return (
      <Card
        size="md"
        className="flex h-full w-full flex-col items-center justify-center text-center"
      >
        <ErrorState description={errorMessage} onRetry={refetch} />
      </Card>
    );
  }

  return (
    <Card size="md" className="flex h-full flex-col justify-between">
      <div>
        <h2 className="text-muted tracking-wide uppercase">{t.analytics.topGainers}</h2>
      </div>

      <div className="mt-5 flex flex-col gap-y-3">
        {leaders.map((leader) => (
          <Link
            to={`/portfolio/${leader.id}`}
            key={leader.id}
            className="group rounded-ui-sm hover:bg-surface-secondary/40 flex items-center justify-between px-2 py-1.5 transition-colors select-none"
          >
            <div className="flex min-w-0 flex-1 items-center gap-x-3">
              <AssetAvatar
                src={leader.iconUrl}
                alt={leader.name}
                name={leader.name ?? ''}
                invertOnDark={leader.invertOnDark}
                category="shares"
                size="md"
                className="rounded-ui-sm border-border bg-surface-secondary h-8 w-8 shrink-0 border"
              />

              <div className="flex min-w-0 flex-col gap-y-0.5">
                <span className="text-body text-foreground truncate leading-tight font-semibold">
                  {leader.name}
                </span>
                <span className="text-caption text-foreground-secondary truncate">
                  {leader.ticker}
                </span>
              </div>
            </div>

            <div className="ml-4 flex shrink-0 items-center gap-x-4">
              <span className="text-body text-foreground font-medium">
                {format(leader.currentPrice, { decimals: 2 })}
              </span>
              <Badge
                variant="success"
                size="sm"
                className="text-success justify-center text-xs font-semibold"
              >
                {formatPercent(leader.changePercent, true)}
              </Badge>
            </div>
          </Link>
        ))}
      </div>
    </Card>
  );
}
