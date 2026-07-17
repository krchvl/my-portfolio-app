import type { ReactNode } from 'react';
import type { PrimaryCurrency } from './types';
import { useLang } from '@/shared/lib/localization';
import { CurrencyContext } from './CurrencyContext';

interface CurrencyProviderProps {
  children: ReactNode;
  currency: PrimaryCurrency;
}

const CURRENCY_SYMBOLS: Record<PrimaryCurrency, string> = {
  RUB: '₽',
  USD: '$',
  EUR: '€',
};

const EXCHANGE_RATES: Record<Exclude<PrimaryCurrency, 'RUB'>, number> = {
  USD: 90.5,
  EUR: 98.2,
};

export function CurrencyProvider({ children, currency }: CurrencyProviderProps) {
  const { lang } = useLang();

  const symbol = CURRENCY_SYMBOLS[currency];

  const format = (value: number, options: { showSign?: boolean; decimals?: number } = {}) => {
    const { showSign = false, decimals = 0 } = options;

    let convertedValue = value;
    if (currency !== 'RUB') {
      const rate = EXCHANGE_RATES[currency];
      convertedValue = value / rate;
    }

    const formatted = new Intl.NumberFormat(lang === 'ru' ? 'ru-RU' : 'en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: decimals,
      minimumFractionDigits: decimals,
    }).format(convertedValue);

    if (showSign && value > 0) {
      return `+${formatted}`;
    }

    return formatted;
  };

  return (
    <CurrencyContext.Provider value={{ currency, symbol, format }}>
      {children}
    </CurrencyContext.Provider>
  );
}
