import { useMemo, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CalendarToolbar, type CalendarViewMode } from '@/widgets/calendar-toolbar';
import CalendarGrid from '@/widgets/calendar-grid';
import CalendarAgenda from '@/widgets/calendar-agenda';
import { generateMonthGrid, generateWeekGrid } from '@/shared/lib/date/calendar';
import {
  defaultCalendarFilters,
  calendarFiltersSchema,
} from '@/features/calendar-categories-filter';
import { useGetCalendarEventsQuery } from '@/entities/calendar-event';
import { Card, PageSection } from '@/shared/ui/layout';
import { ErrorState } from '@/shared/ui/feedback';
import isCustomError from '@/shared/lib/api';
import { formatDateToString } from '@/shared/lib/date';
import { CalendarCategoriesFilter } from '@/features/calendar-categories-filter';
import { useLang } from '@/shared/lib/localization';

export default function CalendarPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const { t } = useLang();

  const today = useMemo(() => new Date(), []);

  const appliedFilters = useMemo(() => {
    const typesParam = searchParams.get('types');
    const rawFilters = {
      view: searchParams.get('view') || undefined,
      date: searchParams.get('date') || undefined,
      types: typesParam ? typesParam.split(',') : undefined,
    };

    const parsed = calendarFiltersSchema.safeParse(rawFilters);

    if (!parsed.success) {
      return defaultCalendarFilters;
    }

    return {
      view: parsed.data.view ?? defaultCalendarFilters.view,
      date: parsed.data.date ?? defaultCalendarFilters.date,
      types: parsed.data.types ?? defaultCalendarFilters.types,
    };
  }, [searchParams]);

  const { view: viewMode, date: dateString, types: selectedTypes } = appliedFilters;

  const currentDate = useMemo(() => {
    if (!dateString) return today;

    const parsedDate = new Date(dateString);
    const isFirstDayOfMonth = parsedDate.getDate() === 1;
    const isSameMonthAndYear =
      parsedDate.getMonth() === today.getMonth() &&
      parsedDate.getFullYear() === today.getFullYear();

    if (viewMode === 'week' && isFirstDayOfMonth && isSameMonthAndYear) {
      return today;
    }

    return parsedDate;
  }, [dateString, viewMode, today]);

  const visibleDays = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    return viewMode === 'month' ? generateMonthGrid(year, month) : generateWeekGrid(currentDate);
  }, [viewMode, currentDate]);

  const handleDateChange = useCallback(
    (date: Date) => {
      setSearchParams((prev) => {
        prev.set('date', formatDateToString(date));
        return prev;
      });
    },
    [setSearchParams],
  );

  const handleTypesChange = useCallback(
    (newTypes: string[]) => {
      setSearchParams((prev) => {
        if (newTypes.length === 0) {
          prev.delete('types');
        } else {
          prev.set('types', newTypes.join(','));
        }
        return prev;
      });
    },
    [setSearchParams],
  );

  const handleViewModeChange = useCallback(
    (mode: CalendarViewMode) => {
      setSearchParams((prev) => {
        prev.set('view', mode);

        if (
          mode === 'week' &&
          currentDate.getFullYear() === today.getFullYear() &&
          currentDate.getMonth() === today.getMonth()
        ) {
          prev.set('date', formatDateToString(today));
        }

        return prev;
      });
    },
    [setSearchParams, currentDate, today],
  );

  const queryPeriod = useMemo(() => {
    if (visibleDays.length === 0) return null;

    const startGrid = new Date(visibleDays[0].dateString);
    const endGrid = new Date(visibleDays[visibleDays.length - 1].dateString);

    const dateFrom = today < startGrid ? today : startGrid;
    const dateTo = today > endGrid ? today : endGrid;

    return {
      dateFrom: formatDateToString(dateFrom),
      dateTo: formatDateToString(dateTo),
    };
  }, [visibleDays, today]);

  const { data, isFetching, isLoading, error, refetch } = useGetCalendarEventsQuery(
    {
      dateFrom: queryPeriod?.dateFrom ?? '',
      dateTo: queryPeriod?.dateTo ?? '',
      types: selectedTypes,
    },
    { skip: !queryPeriod },
  );

  const events = data?.data || [];
  const isDataLoading = isLoading && isFetching && events.length === 0;

  const errorMessage = error ? (isCustomError(error) ? error.error : t.shared.unknownError) : null;

  if (errorMessage) {
    return (
      <PageSection title={t.calendar.title} description={t.calendar.description}>
        <div className="bg-surface border-border rounded-ui border py-12">
          <ErrorState description={errorMessage} onRetry={refetch} />
        </div>
      </PageSection>
    );
  }

  return (
    <PageSection title={t.calendar.title} description={t.calendar.description}>
      <div className="flex flex-col gap-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <CalendarToolbar
            currentDate={currentDate}
            viewMode={viewMode}
            onDateChange={handleDateChange}
            onViewModeChange={handleViewModeChange}
          />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-9">
            <CalendarGrid
              days={visibleDays}
              events={events}
              isLoading={isDataLoading}
              onEventClick={(assetId) => navigate(`/portfolio/${assetId ?? ''}`)}
            />
          </div>

          <div className="flex flex-row flex-wrap items-start gap-6 lg:col-span-3 lg:flex-col lg:items-stretch">
            <div className="w-full flex-1 transition-all duration-300 lg:flex-none">
              <CalendarAgenda selectedDate={today} events={events} isLoading={isDataLoading} />
            </div>
            <Card size="sm" className="w-full flex-1 lg:flex-none">
              <CalendarCategoriesFilter
                selectedTypes={selectedTypes || []}
                onChange={handleTypesChange}
              />
            </Card>
          </div>
        </div>
      </div>
    </PageSection>
  );
}
