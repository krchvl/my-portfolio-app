import type { ChartPeriod } from '@/entities/asset';
import cn from '@/shared/lib/clsx';
import { formatPercent } from '@/shared/lib/format';
import { useLang } from '@/shared/lib/localization';
import { getPeriodLabel } from '@/shared/lib/period';
import { Card } from '@/shared/ui/layout';
import { useCurrency } from '@/shared/lib/currency';

interface TooltipPayloadItem {
  value: number;
  name?: string;
  color?: string;
  payload: {
    timestamp: string;
    changeAbsolute?: number;
    changePercent?: number;
    periodLabel?: ChartPeriod;
    [key: string]: unknown;
  };
}

interface ChartTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  variant?: 'area' | 'line' | 'pie' | 'bar' | 'compact';
}

export function ChartTooltip({ active, payload, variant = 'area' }: ChartTooltipProps) {
  const { t } = useLang();
  const { format } = useCurrency();

  if (!active || !payload || !payload.length) return null;

  const data = payload[0];
  const { timestamp, changeAbsolute, changePercent, periodLabel = '1Д' } = data.payload;
  const isPositive = (changePercent ?? 0) >= 0;

  if (variant === 'compact') {
    return (
      <Card
        variant="raised"
        className="bg-surface/95 flex w-auto min-w-44 flex-col gap-1 p-4 shadow-xl backdrop-blur-sm"
      >
        <div className="text-foreground-muted mb-1 flex items-center justify-between gap-6 font-mono text-xs">
          <span className="whitespace-nowrap">{timestamp}</span>
          <span className="bg-muted text-foreground rounded px-1.5 py-0.5 text-sm font-medium">
            {getPeriodLabel(periodLabel, t)}
          </span>
        </div>
        <span className="text-foreground font-sans text-sm font-bold whitespace-nowrap">
          {format(data.value)}
        </span>
        {changePercent !== undefined && (
          <span
            className={cn(
              'font-mono text-xs font-medium',
              isPositive ? 'text-success' : 'text-danger',
            )}
          >
            ({formatPercent(changePercent)})
          </span>
        )}
      </Card>
    );
  }

  return (
    <Card
      variant="raised"
      className="bg-surface/95 flex w-auto max-w-xs min-w-60 flex-col gap-3 p-4 text-sm shadow-xl backdrop-blur-sm"
    >
      <div className="text-foreground-muted border-border/60 flex items-center justify-between gap-6 border-b pb-2 font-mono text-xs">
        <div className="flex items-center gap-1.5 whitespace-nowrap">
          <svg
            className="text-foreground-muted h-3.5 w-3.5 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
          <span>{timestamp}</span>
        </div>
        <span className="bg-muted text-foreground-secondary shrink-0 rounded px-1.5 py-0.5 text-sm font-bold">
          {getPeriodLabel(periodLabel, t)}
        </span>
      </div>

      <div className="flex flex-col gap-1">
        <div className="text-foreground-muted flex items-center gap-1.5 font-mono text-xs">
          <span className="bg-primary h-2 w-2 shrink-0 rounded-full" />
          <span className="text-caption whitespace-nowrap">{t.dashboard.tooltip.cost}</span>
        </div>
        <div className="text-h2 font-sans whitespace-nowrap">{format(data.value)}</div>

        {changeAbsolute !== undefined && (
          <div
            className={cn(
              'flex flex-wrap items-center gap-1.5 text-sm font-medium',
              isPositive ? 'text-success' : 'text-danger',
            )}
          >
            <span className="font-sans whitespace-nowrap">
              {isPositive ? '+' : ''}
              {format(changeAbsolute)}
            </span>
          </div>
        )}
      </div>

      {changePercent !== undefined && (
        <div className="border-border/60 mt-0.5 flex items-center justify-between gap-6 border-t pt-2 font-mono text-xs">
          <div className="text-foreground-muted flex items-center gap-1.5 whitespace-nowrap">
            <svg
              className={cn('h-3.5 w-3.5 shrink-0', isPositive ? 'text-success' : 'text-danger')}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              {isPositive ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  pathLength={1}
                  d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  pathLength={1}
                  d="M13 17h8m0 0v-8m0 8l-8-8-4 4-6-6"
                />
              )}
            </svg>
            <span className="text-caption">{t.dashboard.tooltip.change}</span>
          </div>
          <span
            className={cn(
              'shrink-0 font-sans font-semibold whitespace-nowrap',
              isPositive ? 'text-success' : 'text-danger',
            )}
          >
            {formatPercent(changePercent)}
          </span>
        </div>
      )}
    </Card>
  );
}
