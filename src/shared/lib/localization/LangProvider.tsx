import { type ReactNode } from 'react';
import { dicts, type Language } from './dicts';
import { LangContext } from './LangContext';

interface LangProviderProps {
  children: ReactNode;
  lang: Language;
}

export function LangProvider({ children, lang }: LangProviderProps) {
  const t = dicts[lang];

  return <LangContext.Provider value={{ t, lang }}>{children}</LangContext.Provider>;
}
