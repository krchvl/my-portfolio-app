export function formatCurrency(value: number, showSign = false, maximumFractionDigits = 0): string {
  const formatted = new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    maximumFractionDigits,
  }).format(value);

  if (showSign && value > 0) {
    return `+${formatted}`;
  }

  return formatted;
}
