import { createContext, useContext, useMemo, useState } from 'react';

export type ProductActionBarState = {
  enabled: boolean;
  inCart: boolean;
  canAdd: boolean;
  onAddToCart: (() => void | Promise<void>) | null;
};

type Ctx = {
  state: ProductActionBarState;
  setState: (s: ProductActionBarState) => void;
};

const DEFAULT_STATE: ProductActionBarState = {
  enabled: false,
  inCart: false,
  canAdd: false,
  onAddToCart: null,
};

const ProductActionBarContext = createContext<Ctx | undefined>(undefined);

export function ProductActionBarProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<ProductActionBarState>(DEFAULT_STATE);
  const value = useMemo(() => ({ state, setState }), [state]);
  return (
    <ProductActionBarContext.Provider value={value}>
      {children}
    </ProductActionBarContext.Provider>
  );
}

export function useProductActionBar() {
  const ctx = useContext(ProductActionBarContext);
  if (!ctx) {
    throw new Error('useProductActionBar must be used within ProductActionBarProvider');
  }
  return ctx;
}

export function getDefaultProductActionBarState(): ProductActionBarState {
  return DEFAULT_STATE;
}

