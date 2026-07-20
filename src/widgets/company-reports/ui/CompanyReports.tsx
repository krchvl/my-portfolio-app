import { Card } from '@/shared/ui/layout';
import { ErrorState, Skeleton } from '@/shared/ui/feedback';
import { AssetAvatar } from '@/entities/asset';
import { useGetCompanyReportsQuery } from '@/entities/market';
import { isCustomError } from '@/shared/lib/api';
import { useLang } from '@/shared/lib/localization';
import { useTimeZone } from '@/shared/lib/timezone';

export default function CompanyReports() {
  const { t } = useLang();
  const { formatDateRelative } = useTimeZone();

  const { data: reports = [], isLoading, error, refetch } = useGetCompanyReportsQuery();

  const errorMessage = isCustomError(error) ? error.error : t.shared.unknownError;

  if (isLoading) {
    return (
      <Card size="md" className="flex h-full flex-col justify-between">
        <div className="flex flex-col gap-y-2">
          <Skeleton className="h-6 w-1/2" />
        </div>

        <div className="my-auto flex flex-col gap-y-5 py-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-center justify-between px-2 py-1.5">
              <div className="flex flex-1 items-center gap-x-3">
                <Skeleton className="rounded-ui-sm h-8 w-8 shrink-0" />
                <Skeleton className="h-4 w-3/4" />
              </div>
              <Skeleton className="ml-4 h-4 w-12 shrink-0" />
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
    <Card size="md" className="flex h-full flex-col justify-start">
      <div>
        <h2 className="text-muted tracking-wide uppercase">{t.analytics.companyReports}</h2>
      </div>

      <div className="mt-5 flex flex-col gap-y-5">
        {reports.map((report) => (
          <a
            key={report.id}
            href={report.url}
            target="_blank"
            className="group rounded-ui-sm hover:bg-surface-secondary/40 flex items-center justify-between px-2 py-1.5 transition-colors"
          >
            <div className="flex min-w-0 items-center gap-x-3">
              <AssetAvatar
                src={report.logoUrl}
                alt={report.companyName}
                name={report.companyName ?? ''}
                invertOnDark={report.invertOnDark}
                category="shares"
                size="md"
                className="rounded-ui-sm border-border bg-surface-secondary h-8 w-8 shrink-0 border"
              />

              <span className="text-body truncate font-medium transition-colors">
                {report.companyName}
              </span>
            </div>

            <span className="text-caption text-foreground-muted ml-4 whitespace-nowrap">
              {formatDateRelative(report.date)}
            </span>
          </a>
        ))}
      </div>
    </Card>
  );
}
