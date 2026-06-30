export function formatPercent(value: number, showSign = true, maximumFractionDigits = 2): string {
  const formatted = new Intl.NumberFormat('ru-RU', {
    style: 'percent',
    maximumFractionDigits,
  }).format(value / 100);

  if (showSign && value > 0) {
    return `+${formatted}`;
  }

  return formatted;
}
