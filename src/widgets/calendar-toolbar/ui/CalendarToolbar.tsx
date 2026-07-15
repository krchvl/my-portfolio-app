import type { CalendarViewMode } from '@/entities/calendar-event';
import cn from '@/shared/lib/clsx';
import { formatForDate, useLang } from '@/shared/lib/localization';
import { Button } from '@/shared/ui/controls';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface CalendarToolbarProps {
  currentDate: Date;
  viewMode: CalendarViewMode;
  onDateChange: (date: Date) => void;
  onViewModeChange: (mode: CalendarViewMode) => void;
}

const formatMonthYear = (date: Date, locale: string = 'ru-RU') => {
  const formatted = date.toLocaleDateString(locale, {
    month: 'long',
    year: 'numeric',
  });
  return formatted.charAt(0).toUpperCase() + formatted.slice(1).replace(' г.', '');
};

export function CalendarToolbar({
  currentDate,
  viewMode,
  onDateChange,
  onViewModeChange,
}: CalendarToolbarProps) {
  const { t, lang } = useLang();

  const VIEW_MODES = [
    { mode: 'month', label: t.calendar.viewModes.month },
    { mode: 'week', label: t.calendar.viewModes.week },
  ] as const;

  const handlePrevMonth = () => {
    onDateChange(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    onDateChange(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  return (
    <div className="border-border/40 flex w-full flex-col items-center justify-center gap-y-2 border-b pb-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-x-4">
        <div className="flex items-center gap-x-7">
          <Button variant="secondary" size="sm" className="p-2" onClick={handlePrevMonth}>
            <ChevronLeft className="size-5" />
          </Button>
          <h2 className="text-h2 select-none">
            {formatMonthYear(currentDate, formatForDate(lang))}
          </h2>
          <Button variant="secondary" size="sm" className="p-2" onClick={handleNextMonth}>
            <ChevronRight className="size-5" />
          </Button>
        </div>
      </div>

      <div className="rounded-ui-sm left-1/2 flex gap-x-1 self-center p-1 sm:self-auto lg:absolute">
        {VIEW_MODES.map(({ mode, label }) => (
          <Button
            variant="secondary"
            key={mode}
            onClick={() => onViewModeChange(mode)}
            className={cn(
              'px-5 py-2',
              viewMode === mode && 'bg-primary text-surface hover:bg-primary-hover',
            )}
          >
            {label}
          </Button>
        ))}
      </div>
    </div>
  );
}
