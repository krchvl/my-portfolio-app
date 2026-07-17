import type { PrimaryCurrency } from '@/shared/lib/currency/types';
import { createContext } from 'react';

interface CurrencyContextType {
  currency: PrimaryCurrency;
  symbol: string;
  format: (value: number, options?: { showSign?: boolean; decimals?: number }) => string;
}

export const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);
