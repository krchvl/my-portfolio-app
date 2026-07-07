export interface CalendarDay {
  date: Date;
  isCurrentMonth: boolean;
  isToday: boolean;
  dateString: string;
}

export function formatDateToString(date: Date): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function generateMonthGrid(year: number, month: number): CalendarDay[] {
  const firstDayOfMonth = new Date(year, month, 1);
  const firstDayOfWeek = firstDayOfMonth.getDay();
  const startOffset = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;
  const startDate = new Date(year, month, 1 - startOffset);

  const todayString = formatDateToString(new Date());

  return Array.from({ length: 42 }, (_, i) => {
    const currentIteratedDate = new Date(startDate);
    currentIteratedDate.setDate(startDate.getDate() + i);
    const dateString = formatDateToString(currentIteratedDate);

    return {
      date: currentIteratedDate,
      isCurrentMonth: currentIteratedDate.getMonth() === month,
      isToday: dateString === todayString,
      dateString,
    };
  });
}

export function generateWeekGrid(currentDate: Date): CalendarDay[] {
  const startOfWeek = new Date(currentDate);
  const dayOfWeek = startOfWeek.getDay();
  const delay = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  startOfWeek.setDate(startOfWeek.getDate() - delay);

  const todayStr = formatDateToString(new Date());

  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(startOfWeek);
    d.setDate(startOfWeek.getDate() + i);
    const dateString = formatDateToString(d);

    return {
      date: d,
      dateString,
      isCurrentMonth: d.getMonth() === currentDate.getMonth(),
      isToday: dateString === todayStr,
    };
  });
}
