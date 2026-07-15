import type { ReactNode } from 'react';
import { useAppSelector } from '../store';
import { LangProvider } from '@/shared/lib/localization';

interface AppProvidersProps {
  children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  const lang = useAppSelector((state) => state.appSettings.language);

  return <LangProvider lang={lang}>{children}</LangProvider>;
}
