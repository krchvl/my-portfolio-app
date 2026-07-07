export function formatDateTitle(date: Date, noNeedTodayText?: boolean): string {
  const today = new Date();
  const isToday = date.toDateString() === today.toDateString();

  const formatted = date.toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
  });

  return isToday && !noNeedTodayText ? `Сегодня, ${formatted}` : formatted;
}
