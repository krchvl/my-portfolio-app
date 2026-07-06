import {
  OperationTable,
  useGetOperationsQuery,
  useGetOperationStatsQuery,
} from '@/entities/operation';
import {
  OperationSearch,
  OperationFiltersSidebar,
  type OperationFiltersFormValues,
  defaultFilters,
} from '@/features/operation-filter';
import isCustomError from '@/shared/lib/api';
import useDebounce from '@/shared/lib/hooks/use-debounce';
import { Button } from '@/shared/ui/controls';
import { PageSection } from '@/shared/ui/layout';
import { OperationStats } from '@/widgets/operation-stats';
import { Filter } from 'lucide-react';
import { useState } from 'react';

export default function OperationsPage() {
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);

  const [searchInputValue, setSearchInputValue] = useState('');

  const debouncedSearch = useDebounce(searchInputValue, 300);

  const [appliedFilters, setAppliedFilters] = useState<OperationFiltersFormValues>(defaultFilters);

  const queryParams = {
    ...appliedFilters,
    search: debouncedSearch || undefined,
  };

  const { data: operations = [], isLoading, error, refetch } = useGetOperationsQuery(queryParams);

  const errorMessage = error
    ? isCustomError(error)
      ? error.error
      : 'Произошла непредвиденная ошибка'
    : null;

  const {
    data: operationStats,
    isLoading: statsIsLoading,
    error: statsError,
    refetch: statsRefetch,
  } = useGetOperationStatsQuery();

  const statsErrorMessage = statsError
    ? isCustomError(statsError)
      ? statsError.error
      : 'Произошла непредвиденная ошибка'
    : null;

  const activeFiltersCount = [
    (appliedFilters.instruments?.length ?? 0) < (defaultFilters?.instruments?.length ?? 0),
    (appliedFilters.types?.length ?? 0) < (defaultFilters?.types?.length ?? 0),
    appliedFilters.periodType !== undefined,
    (appliedFilters.amountFrom !== undefined && appliedFilters.amountFrom !== '') ||
      (appliedFilters.amountTo !== undefined && appliedFilters.amountTo !== ''),
  ].filter(Boolean).length;

  return (
    <PageSection title="Операции" description="История всех ваших операций">
      <OperationFiltersSidebar
        isOpen={isFiltersOpen}
        onClose={() => setIsFiltersOpen(false)}
        onSubmit={setAppliedFilters}
        filters={appliedFilters}
      />
      <OperationStats
        stats={operationStats}
        isLoading={statsIsLoading}
        error={statsErrorMessage}
        onRetry={statsRefetch}
      />
      <div className="flex justify-between gap-x-3">
        <OperationSearch value={searchInputValue} onChange={setSearchInputValue} />

        <Button
          size="lg"
          variant="secondary"
          className="flex gap-x-3 p-0 px-7"
          onClick={() => setIsFiltersOpen(true)}
        >
          <Filter className="size-4" />
          <span className="text-body relative font-medium">
            Фильтры
            <span className="bg-primary text-surface absolute -top-4 -right-4 flex size-5 items-center justify-center rounded-full p-3">
              {activeFiltersCount}
            </span>
          </span>
        </Button>
      </div>
      <OperationTable
        operations={operations}
        isLoading={isLoading}
        error={errorMessage}
        onRetry={refetch}
        variant="extended"
      />
    </PageSection>
  );
}
