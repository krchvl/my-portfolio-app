import type { ReactNode } from 'react';
import { useAppSelector } from '../store';
import { LangProvider } from '@/shared/lib/localization';
import { CurrencyProvider } from '@/shared/lib/currency';
import { TimeZoneProvider } from '@/shared/lib/timezone';

interface AppProvidersProps {
  children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  const lang = useAppSelector((state) => state.appSettings.language);
  const currency = useAppSelector((state) => state.appSettings.primaryCurrency);
  const timeZone = useAppSelector((state) => state.appSettings.timeZone);

  return (
    <LangProvider lang={lang}>
      <CurrencyProvider currency={currency}>
        <TimeZoneProvider timeZone={timeZone}>{children}</TimeZoneProvider>
      </CurrencyProvider>
    </LangProvider>
  );
}
