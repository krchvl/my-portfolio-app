import { LangContext } from '../LangContext';
import { useContext } from 'react';

export function useLang() {
  const context = useContext(LangContext);
  if (!context) {
    throw new Error('useLang must be used within a LangProvider');
  }

  return context;
}
