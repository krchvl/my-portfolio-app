import { Card } from '@/shared/ui/layout';
import { Link } from 'react-router-dom';
import { OperationTable, useGetOperationsQuery } from '@/entities/operation';
import { defaultFilters } from '@/features/operation-filter';
import { cleanParams, isCustomError } from '@/shared/lib/api';
import { useLang } from '@/shared/lib/localization';

export default function LatestOperations() {
  const { t } = useLang();

  const { data, isLoading, error, refetch } = useGetOperationsQuery(
    cleanParams({
      ...defaultFilters,
      limit: 5,
      page: 1,
    }),
  );

  const errorMessage = isCustomError(error) ? error.error : t.shared.unknownError;

  const operations = data?.data || [];
  const totalCount = data?.totalCount || 0;

  return (
    <Card variant="raised" className="flex w-full flex-col gap-2 p-6">
      <OperationTable
        operations={operations}
        isLoading={isLoading}
        error={error ? errorMessage : null}
        onRetry={refetch}
      />

      {!isLoading && !error && totalCount > 0 && (
        <>
          <span className="text-muted -order-1 tracking-wide uppercase">
            {t.dashboard.recentOperations.title}
          </span>
          <div className="border-border/50 border-t pt-2">
            <Link
              to="/operations"
              className="text-primary hover:text-primary-hover text-body inline-block transition-colors"
            >
              {t.dashboard.recentOperations.viewAll}
            </Link>
          </div>
        </>
      )}
    </Card>
  );
}
