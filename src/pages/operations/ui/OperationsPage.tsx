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
import { Card, PageSection } from '@/shared/ui/layout';
import Pagination from '@/features/pagination';
import { OperationStats } from '@/widgets/operation-stats';
import { Filter } from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useLang } from '@/shared/lib/localization';

const FILTER_MAP = {
  periodType: 'period_type',
  dateFrom: 'date_from',
  dateTo: 'date_to',
  amountFrom: 'amount_from',
  amountTo: 'amount_to',
} as const;

const PER_PAGE = 5;

export default function OperationsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);

  const { t } = useLang();

  const searchInputValue = searchParams.get('search') || '';
  const debouncedSearch = useDebounce(searchInputValue, 300);
  const currentPage = Number(searchParams.get('page')) || 1;

  const isSearching = searchInputValue.trim() !== (debouncedSearch || '').trim();

  const getFiltersFromParams = (): OperationFiltersFormValues => {
    const stringFilters = Object.entries(FILTER_MAP).reduce(
      (acc, [key, paramName]) => {
        acc[key as keyof typeof FILTER_MAP] = searchParams.get(paramName) || undefined;
        return acc;
      },
      {} as Record<keyof typeof FILTER_MAP, string | undefined>,
    );

    const instruments = searchParams.get('instruments')
      ? (searchParams.get('instruments')?.split(',') as OperationFiltersFormValues['instruments'])
      : defaultFilters.instruments;

    const types = searchParams.get('types')
      ? (searchParams.get('types')?.split(',') as OperationFiltersFormValues['types'])
      : defaultFilters.types;

    return {
      ...stringFilters,
      periodType: stringFilters.periodType as OperationFiltersFormValues['periodType'],
      instruments,
      types,
    };
  };

  const appliedFilters = getFiltersFromParams();

  const handleSearchChange = (value: string) => {
    const newParams = new URLSearchParams(searchParams);
    if (value) {
      newParams.set('search', value);
    } else {
      newParams.delete('search');
    }
    newParams.set('page', '1');
    setSearchParams(newParams);
  };

  const handleFiltersSubmit = (filters: OperationFiltersFormValues) => {
    const newParams = new URLSearchParams(searchParams);

    Object.entries(FILTER_MAP).forEach(([key, paramName]) => {
      const value = filters[key as keyof typeof FILTER_MAP];
      if (value) {
        newParams.set(paramName, String(value));
      } else {
        newParams.delete(paramName);
      }
    });

    if (
      filters.instruments &&
      filters.instruments.length < (defaultFilters.instruments?.length ?? 0)
    ) {
      newParams.set('instruments', filters.instruments.join(','));
    } else {
      newParams.delete('instruments');
    }

    if (filters.types && filters.types.length < (defaultFilters.types?.length ?? 0)) {
      newParams.set('types', filters.types.join(','));
    } else {
      newParams.delete('types');
    }

    newParams.set('page', '1');
    setSearchParams(newParams);
    setIsFiltersOpen(false);
  };

  const handlePageChange = (page: number) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set('page', String(page));
    setSearchParams(newParams);
  };

  const queryParams = {
    ...appliedFilters,
    search: debouncedSearch || undefined,
    page: currentPage,
    limit: PER_PAGE,
  };

  const { data, isLoading, error, refetch } = useGetOperationsQuery(queryParams);
  const operations = data?.data || [];
  const totalCount = data?.totalCount || 0;

  const errorMessage = error ? (isCustomError(error) ? error.error : t.shared.unknownError) : null;

  const {
    data: operationStats,
    isLoading: statsIsLoading,
    error: statsError,
    refetch: statsRefetch,
  } = useGetOperationStatsQuery();

  const statsErrorMessage = statsError
    ? isCustomError(statsError)
      ? statsError.error
      : t.shared.unknownError
    : null;

  const activeFiltersCount = [
    (appliedFilters.instruments?.length ?? 0) < (defaultFilters?.instruments?.length ?? 0),
    (appliedFilters.types?.length ?? 0) < (defaultFilters?.types?.length ?? 0),
    appliedFilters.periodType !== undefined,
    (appliedFilters.amountFrom !== undefined && appliedFilters.amountFrom !== '') ||
      (appliedFilters.amountTo !== undefined && appliedFilters.amountTo !== ''),
  ].filter(Boolean).length;

  return (
    <PageSection title={t.operations.title} description={t.operations.description}>
      <OperationFiltersSidebar
        isOpen={isFiltersOpen}
        onClose={() => setIsFiltersOpen(false)}
        onSubmit={handleFiltersSubmit}
        filters={appliedFilters}
      />
      <OperationStats
        stats={operationStats}
        isLoading={statsIsLoading}
        error={statsErrorMessage}
        onRetry={statsRefetch}
      />
      <div className="flex justify-between gap-x-3">
        <OperationSearch value={searchInputValue} onChange={handleSearchChange} />

        <Button
          size="lg"
          variant="secondary"
          className="flex gap-x-3 p-0 px-7"
          onClick={() => setIsFiltersOpen(true)}
        >
          <Filter className="size-4" />
          <span className="text-body relative font-medium">
            {t.operations.filters.title}
            <span className="bg-primary text-surface absolute -top-4 -right-4 flex size-5 items-center justify-center rounded-full p-3">
              {activeFiltersCount}
            </span>
          </span>
        </Button>
      </div>
      <Card className="flex flex-col gap-y-4 px-0 py-0">
        <OperationTable
          operations={operations}
          isLoading={isLoading || isSearching}
          error={errorMessage}
          onRetry={refetch}
          variant="extended"
        />
        {!isLoading && !isSearching && !error && (
          <Pagination
            currentPage={currentPage}
            totalCount={totalCount}
            perPage={PER_PAGE}
            onPageChange={handlePageChange}
          />
        )}
      </Card>
    </PageSection>
  );
}
