import { createContext, useContext } from 'react';

export interface DialogContextType {
  isOpen: boolean;
  setIsOpen: (value: boolean) => void;
}

export const DialogContext = createContext<DialogContextType | null>(null);

export const useDialog = () => {
  const context = useContext(DialogContext);
  if (!context) throw new Error('useDialog must be used within a Dialog');
  return context;
};
