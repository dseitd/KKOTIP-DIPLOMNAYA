import { createContext, useContext, useState, type ReactNode } from 'react';

interface HeroInViewContextType {
  heroInView: boolean;
  setHeroInView: (value: boolean) => void;
}

const HeroInViewContext = createContext<HeroInViewContextType | undefined>(undefined);

export function HeroInViewProvider({ children }: { children: ReactNode }) {
  const [heroInView, setHeroInView] = useState(false);
  return (
    <HeroInViewContext.Provider value={{ heroInView, setHeroInView }}>
      {children}
    </HeroInViewContext.Provider>
  );
}

export function useHeroInView() {
  const ctx = useContext(HeroInViewContext);
  if (ctx === undefined) {
    return { heroInView: false, setHeroInView: () => {} };
  }
  return ctx;
}
