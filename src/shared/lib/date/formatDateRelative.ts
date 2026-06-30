export default function formatDateRelative(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();

  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfYesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  const startOfOperationDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());

  const timeStr = date.toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
  });

  if (startOfOperationDay.getTime() === startOfToday.getTime()) {
    return `Сегодня, ${timeStr}`;
  }

  if (startOfOperationDay.getTime() === startOfYesterday.getTime()) {
    return `Вчера, ${timeStr}`;
  }

  const dateStr = date.toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
  });

  return `${dateStr}, ${timeStr}`;
}
