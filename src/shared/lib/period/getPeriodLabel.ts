import type { ChartPeriod } from '@/entities/asset';
import type { Dictionary } from '@/shared/lib/localization';

export const getPeriodLabel = (periodLabel: ChartPeriod, t: Dictionary) => {
  switch (periodLabel) {
    case '1Д':
      return t.dashboard.periods.day;
    case '1Н':
      return t.dashboard.periods.week;
    case '1М':
      return t.dashboard.periods.month;
    case '1Г':
      return t.dashboard.periods.year;
  }
};
