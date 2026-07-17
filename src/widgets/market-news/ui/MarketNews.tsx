import { Card } from '@/shared/ui/layout';
import { ErrorState, Skeleton } from '@/shared/ui/feedback';
import { useGetAnalyticsNewsQuery } from '@/entities/market';
import { isCustomError } from '@/shared/lib/api';
import { formatForDate, useLang } from '@/shared/lib/localization';
import { formatTimeRelative } from '@/shared/lib/date';

export default function MarketNews() {
  const { t, lang } = useLang();

  const { data: news = [], isLoading, error, refetch } = useGetAnalyticsNewsQuery();

  const errorMessage = isCustomError(error) ? error.error : t.shared.unknownError;

  if (isLoading) {
    return (
      <Card size="md" className="flex h-full flex-col justify-between">
        <div className="flex flex-col gap-y-2">
          <Skeleton className="h-6 w-1/4" />
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="flex gap-x-4">
              <Skeleton className="rounded-ui-sm h-20 w-32 shrink-0" />
              <div className="flex flex-1 flex-col gap-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="mt-auto h-3 w-1/2" />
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
        <h2 className="text-muted tracking-wide uppercase">{t.analytics.mainNews}</h2>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        {news.slice(0, 3).map((item) => (
          <a
            key={item.id}
            href={item.sourceUrl}
            target="_blank"
            className="group rounded-ui-sm flex min-w-0 items-start gap-x-4 transition-opacity select-none hover:opacity-90"
          >
            {item.imageUrl && (
              <img
                src={item.imageUrl}
                alt={item.title}
                className="rounded-ui-sm bg-surface-secondary border-border h-20 w-32 shrink-0 border object-cover"
              />
            )}

            <div className="flex min-w-0 flex-1 flex-col">
              <h3 className="text-body text-foreground group-hover:text-primary-hover line-clamp-2 leading-snug font-medium transition-colors">
                {item.title}
              </h3>

              <div className="text-caption text-foreground-secondary mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                <span className="max-w-30 truncate">{item.source}</span>
                <span className="text-border-muted text-[10px] select-none">•</span>
                <span className="whitespace-nowrap">
                  {formatTimeRelative(item.publishedAt, formatForDate(lang))}
                </span>
              </div>
            </div>
          </a>
        ))}
      </div>
    </Card>
  );
}
