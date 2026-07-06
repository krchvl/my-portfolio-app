import { Card } from '@/shared/ui/layout';
import { Link } from 'react-router-dom';
import { OperationTable, useGetOperationsQuery } from '@/entities/operation';
import isCustomError from '@/shared/lib/api';

export default function LatestOperations() {
  const { data: operations = [], isLoading, error, refetch } = useGetOperationsQuery(undefined);

  const errorMessage = isCustomError(error) ? error.error : 'Произошла непредвиденная ошибка';

  const latestOperations = operations.slice(0, 5);

  return (
    <Card variant="raised" className="flex w-full flex-col gap-2 p-6">
      <span className="text-muted tracking-wide uppercase">Последние операции</span>

      <OperationTable
        operations={latestOperations}
        isLoading={isLoading}
        error={error ? errorMessage : null}
        onRetry={refetch}
      />

      {!isLoading && !error && operations.length > 0 && (
        <div className="border-border/50 border-t pt-2">
          <Link
            to="/operations"
            className="text-primary hover:text-primary-hover text-body inline-block transition-colors"
          >
            Все операции
          </Link>
        </div>
      )}
    </Card>
  );
}
