import { createContext, useContext, useMemo, useState } from 'react';

type FooterInViewContextValue = {
  footerInView: boolean;
  setFooterInView: (v: boolean) => void;
};

const FooterInViewContext = createContext<FooterInViewContextValue | undefined>(
  undefined,
);

export function FooterInViewProvider({ children }: { children: React.ReactNode }) {
  const [footerInView, setFooterInView] = useState(false);

  const value = useMemo(
    () => ({ footerInView, setFooterInView }),
    [footerInView],
  );

  return (
    <FooterInViewContext.Provider value={value}>
      {children}
    </FooterInViewContext.Provider>
  );
}

export function useFooterInView() {
  const ctx = useContext(FooterInViewContext);
  if (!ctx) throw new Error('useFooterInView must be used within FooterInViewProvider');
  return ctx;
}

