import type { ReactNode } from 'react';
import { useAppSelector } from '../store';
import { LangProvider } from '@/shared/lib/localization';
import { CurrencyProvider } from '@/shared/lib/currency';

interface AppProvidersProps {
  children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  const lang = useAppSelector((state) => state.appSettings.language);
  const currency = useAppSelector((state) => state.appSettings.primaryCurrency);

  return (
    <LangProvider lang={lang}>
      <CurrencyProvider currency={currency}>{children}</CurrencyProvider>
    </LangProvider>
  );
}
