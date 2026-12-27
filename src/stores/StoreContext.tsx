import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';
import { PortfolioStore } from '@/stores/PortfolioStore';

const StoreContext = createContext<PortfolioStore | null>(null);

export interface StoreProviderProps {
  readonly store?: PortfolioStore;
  readonly children: ReactNode;
}

export function StoreProvider({ store, children }: StoreProviderProps) {
  const [instance] = useState(() => store ?? new PortfolioStore());

  useEffect(() => {
    void instance.refreshAll();
    return () => {
      if (!store) {
        instance.dispose();
      }
    };
  }, [instance, store]);

  return <StoreContext value={instance}>{children}</StoreContext>;
}

export function usePortfolioStore(): PortfolioStore {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('usePortfolioStore must be used within a <StoreProvider>');
  }
  return ctx;
}
