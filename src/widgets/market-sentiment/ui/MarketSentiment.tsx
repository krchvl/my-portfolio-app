import { PieChart, Pie, Cell } from 'recharts';
import { Card } from '@/shared/ui/layout';
import { ErrorState, Skeleton } from '@/shared/ui/feedback';
import { Badge } from '@/shared/ui/data-display';
import { useGetMarketSentimentQuery } from '@/entities/market';
import { isCustomError } from '@/shared/lib/api';
import { useLang } from '@/shared/lib/localization';

const GAUGE_COLORS = ['var(--color-danger)', 'var(--color-warning)', 'var(--color-success)'];
const GAUGE_DATA = [{ value: 33 }, { value: 34 }, { value: 33 }];

interface SentimentGaugeProps {
  value: number;
}

function SentimentGauge({ value }: SentimentGaugeProps) {
  const angle = 180 - (value / 100) * 180;
  const rad = Math.PI / 180;

  const width = 188;
  const height = 96;
  const cx = width / 2;
  const cy = height;
  const iR = 64;
  const oR = 92;

  const rMainNeedle = iR - 8;
  const xMainNeedle = cx + rMainNeedle * Math.cos(angle * rad);
  const yMainNeedle = cy - rMainNeedle * Math.sin(angle * rad);

  const rStartWhite = iR - 1;
  const rEndWhite = oR + 2;

  const xStartWhite = cx + rStartWhite * Math.cos(angle * rad);
  const yStartWhite = cy - rStartWhite * Math.sin(angle * rad);

  const xEndWhite = cx + rEndWhite * Math.cos(angle * rad);
  const yEndWhite = cy - rEndWhite * Math.sin(angle * rad);

  return (
    <div
      className="relative flex shrink-0 items-end justify-center overflow-hidden"
      style={{ width: `${width}px`, height: `${height}px` }}
    >
      <PieChart width={width} height={height} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
        <Pie
          dataKey="value"
          startAngle={180}
          endAngle={0}
          data={GAUGE_DATA}
          cx={cx}
          cy={cy}
          innerRadius={iR}
          outerRadius={oR}
          stroke="none"
          isAnimationActive={false}
        >
          {GAUGE_DATA.map((_, index) => (
            <Cell key={`cell-${index}`} fill={GAUGE_COLORS[index]} />
          ))}
        </Pie>
      </PieChart>

      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className="pointer-events-none absolute inset-0 z-10"
      >
        <line
          x1={cx}
          y1={cy}
          x2={xMainNeedle}
          y2={yMainNeedle}
          stroke="var(--color-foreground)"
          strokeWidth={3}
          strokeLinecap="round"
        />

        <line
          x1={xStartWhite}
          y1={yStartWhite}
          x2={xEndWhite}
          y2={yEndWhite}
          stroke="var(--color-background)"
          strokeWidth={4}
          strokeLinecap="butt"
        />

        <circle cx={cx} cy={cy} r={5} fill="var(--color-foreground)" />
      </svg>
    </div>
  );
}

export default function MarketSentiment() {
  const { t } = useLang();

  const { data: sentiment, isLoading, error, refetch } = useGetMarketSentimentQuery();

  const errorMessage = isCustomError(error) ? error.error : t.shared.unknownError;

  if (isLoading) {
    return (
      <Card size="md" className="flex h-full flex-col justify-between">
        <div className="flex flex-col gap-y-2">
          <Skeleton className="h-6 w-1/2" />
        </div>
        <div className="my-auto flex flex-col items-center gap-y-4 py-4">
          <Skeleton className="h-24 w-44 rounded-t-full" />
          <Skeleton className="h-4 w-3/4" />
        </div>
        <Skeleton className="h-5 w-1/3" />
      </Card>
    );
  }

  if (error || !sentiment) {
    return (
      <Card
        size="md"
        className="flex h-full w-full flex-col items-center justify-center text-center"
      >
        <ErrorState description={errorMessage} onRetry={refetch} />
      </Card>
    );
  }

  const changeValue = sentiment.value - sentiment.yesterdayValue;
  const isPositiveChange = changeValue >= 0;

  interface SentimentStatus {
    status: string;
    description: string;
  }

  const getSentimentStatus = (value: number): SentimentStatus => {
    const normalizedValue = Math.max(0, Math.min(100, value));

    if (normalizedValue < 25) {
      return {
        status: t.analytics.marketSentiment.sentiments.total.low,
        description: t.analytics.marketSentiment.sentiments.description.low,
      };
    }
    if (normalizedValue < 50) {
      return {
        status: t.analytics.marketSentiment.sentiments.total.medium,
        description: t.analytics.marketSentiment.sentiments.description.medium,
      };
    }
    if (normalizedValue < 75) {
      return {
        status: t.analytics.marketSentiment.sentiments.total.high,
        description: t.analytics.marketSentiment.sentiments.description.high,
      };
    }
    return {
      status: t.analytics.marketSentiment.sentiments.total.extreme,
      description: t.analytics.marketSentiment.sentiments.description.extreme,
    };
  };

  const { status, description } = getSentimentStatus(sentiment.value);

  return (
    <Card size="md" className="flex h-full flex-col justify-between gap-y-5">
      <div>
        <h2 className="text-muted tracking-wide uppercase">{t.analytics.marketSentiment.title}</h2>
      </div>

      <div className="my-auto flex flex-col items-center py-2">
        <div className="flex w-full items-center justify-center gap-x-8">
          <SentimentGauge value={sentiment.value} />

          <div className="flex flex-col items-start gap-y-1">
            <span className="text-foreground flex text-5xl font-bold tracking-tight select-none">
              {sentiment.value}
              <div className="flex items-start gap-x-1">
                <Badge
                  variant={isPositiveChange ? 'success' : 'danger'}
                  size="md"
                  className={`ml-1 self-start text-xs font-semibold ${isPositiveChange ? 'text-success' : 'text-danger'}`}
                >
                  {isPositiveChange ? '+' : ''}
                  {changeValue}
                </Badge>
              </div>
            </span>
            <span className="text-body text-success font-semibold select-none">{status}</span>
          </div>
        </div>

        <p className="text-body text-foreground-secondary mt-8 max-w-xs text-center select-none">
          {description}
        </p>
      </div>
    </Card>
  );
}
