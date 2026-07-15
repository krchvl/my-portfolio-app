import type { Dictionary, Language } from './dicts';
import { createContext } from 'react';

interface LangContextType {
  t: Dictionary;
  lang: Language;
}

export const LangContext = createContext<LangContextType | undefined>(undefined);
