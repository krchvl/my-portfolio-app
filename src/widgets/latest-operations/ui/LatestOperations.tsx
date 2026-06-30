import { Card } from '@/shared/ui/layout';
import { Skeleton, ErrorState } from '@/shared/ui/feedback';
import { Link } from 'react-router-dom';
import { OperationTable, useGetOperationsQuery } from '@/entities/operation';
import isCustomError from '@/shared/lib/api';

export default function LatestOperations() {
  const { data: operations = [], isLoading, error, refetch } = useGetOperationsQuery(4);

  const errorMessage = isCustomError(error) ? error.error : 'Произошла непредвиденная ошибка';

  if (isLoading) {
    return (
      <Card variant="raised" className="flex w-full flex-col gap-6 p-6">
        <Skeleton className="h-7 w-48" />
        <div className="mt-2 flex flex-col gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-center justify-between py-3">
              <Skeleton className="h-4 w-1/4" />
              <Skeleton className="h-4 w-1/6" />
              <Skeleton className="h-4 w-1/12" />
              <Skeleton className="h-4 w-1/6" />
            </div>
          ))}
        </div>
      </Card>
    );
  }

  if (error) {
    return (
      <Card variant="raised" className="flex w-full items-center justify-center p-6">
        <ErrorState description={errorMessage} onRetry={refetch} />
      </Card>
    );
  }

  return (
    <Card variant="raised" className="flex w-full flex-col gap-2 p-6">
      <span className="text-muted tracking-wide uppercase">Последние операции</span>

      <OperationTable operations={operations} />

      <div className="border-border/50 border-t pt-2">
        <Link
          to="/operations"
          className="text-primary hover:text-primary-hover text-body inline-block transition-colors"
        >
          Все операции
        </Link>
      </div>
    </Card>
  );
}
