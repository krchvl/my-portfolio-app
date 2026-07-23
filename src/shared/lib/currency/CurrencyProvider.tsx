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

  const toActiveCurrency = (valueInBase: number): number => {
    if (currency === 'RUB' || !EXCHANGE_RATES[currency]) return valueInBase;
    return valueInBase / EXCHANGE_RATES[currency];
  };

  const toBaseCurrency = (valueInActive: number): number => {
    if (currency === 'RUB' || !EXCHANGE_RATES[currency]) return valueInActive;
    return valueInActive * EXCHANGE_RATES[currency];
  };

  const format = (
    value: number,
    options: { showSign?: boolean; decimals?: number; convert?: boolean } = {},
  ) => {
    const { showSign = false, decimals = 0, convert = true } = options;

    const convertedValue = convert ? toActiveCurrency(value) : value;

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
    <CurrencyContext.Provider
      value={{
        currency,
        symbol,
        format,
        toActiveCurrency,
        toBaseCurrency,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
}
