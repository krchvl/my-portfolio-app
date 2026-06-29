import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/store/store';
import { getOperationsThunk, OperationTable } from '@/entities/operation';
import { Card } from '@/shared/ui/layout';
import { Skeleton, ErrorState } from '@/shared/ui/feedback';
import { Link } from 'react-router-dom';

export default function LatestOperations() {
  const dispatch = useAppDispatch();
  const { items: operations, isLoading, error } = useAppSelector((state) => state.operation);

  useEffect(() => {
    const promise = dispatch(getOperationsThunk(4));
    return () => {
      promise.abort();
    };
  }, [dispatch]);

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
      <Card variant="raised" className="flex h-64 w-full items-center justify-center p-6">
        <ErrorState description={error} onRetry={() => dispatch(getOperationsThunk(4))} />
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
