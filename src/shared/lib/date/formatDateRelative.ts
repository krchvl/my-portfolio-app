export function formatDateRelative(dateString: string, locale: string = 'ru-RU'): string {
  const date = new Date(dateString);
  const now = new Date();

  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfYesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  const startOfOperationDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());

  const timeStr = date.toLocaleTimeString(locale, {
    hour: '2-digit',
    minute: '2-digit',
  });

  if (
    startOfOperationDay.getTime() === startOfToday.getTime() ||
    startOfOperationDay.getTime() === startOfYesterday.getTime()
  ) {
    const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
    const diffDays = startOfOperationDay.getTime() === startOfToday.getTime() ? 0 : -1;

    const relativeDay = rtf.format(diffDays, 'day');

    const capitalizedDay = relativeDay.charAt(0).toUpperCase() + relativeDay.slice(1);

    return `${capitalizedDay}, ${timeStr}`;
  }

  const dateStr = date.toLocaleDateString(locale, {
    day: 'numeric',
    month: 'long',
  });

  return `${dateStr}, ${timeStr}`;
}

export function formatTimeRelative(isoString: string, locale = 'ru'): string {
  const date = new Date(isoString);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });

  if (diffInSeconds < 60) return rtf.format(0, 'second');

  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) return rtf.format(-diffInMinutes, 'minute');

  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return rtf.format(-diffInHours, 'hour');

  const diffInDays = Math.floor(diffInHours / 24);
  return rtf.format(-diffInDays, 'day');
}
