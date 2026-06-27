import { createContext, useContext } from 'react';

export interface TabsContextType {
  value: string;
  onValueChange: (value: string) => void;
  baseId?: string;
}

export const TabsContext = createContext<TabsContextType | null>(null);

export const useTabs = () => {
  const context = useContext(TabsContext);
  if (!context) throw new Error('Tabs components must be used within a <Tabs /> container');
  return context;
};
