import { Outlet, useLocation } from 'react-router';
import { useEffect, useRef, useState } from 'react';
import { HeroInViewProvider } from '@/contexts/hero-in-view.context';
import { FooterInViewProvider } from '@/contexts/footer-in-view.context';
import { ProductActionBarProvider } from '@/contexts/product-action-bar.context';
import { CartSync } from '@/components/cart/CartSync';
import { Header } from './Header';
import { Footer } from './Footer';
import { BottomNav } from './BottomNav';
import { cn } from '@/lib/utils';
import { ScrollToTop } from './ScrollToTop';
import { InstallBanner } from '@/components/pwa/InstallBanner';
import { CommandPalette } from '@/components/CommandPalette';
import { CookieBanner } from '@/components/CookieBanner';
import { AuditPageViewTracker } from '@/components/audit/AuditPageViewTracker';

export function Layout() {
  const location = useLocation();
  return (
    <>
      <AuditPageViewTracker />
      <LayoutInner location={location} noPageScrollRoutes={noPageScrollRoutes} />
    </>
  );
}

const noPageScrollRoutes = new Set(['/cart', '/login', '/register', '/forgot-password']);

function LayoutInner({ location, noPageScrollRoutes }: { location: ReturnType<typeof useLocation>; noPageScrollRoutes: Set<string> }) {
  const noPageScroll = noPageScrollRoutes.has(location.pathname);
  const [isMobileOrTablet, setIsMobileOrTablet] = useState(false);
  const prevOverflowRef = useRef<{ html: string; body: string } | null>(null);

  useEffect(() => {
    // Tailwind `md` starts at 768px → max-md means < 768px
    const mq = window.matchMedia('(max-width: 767px)');
    const update = () => setIsMobileOrTablet(mq.matches);
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);

  // На мобильных/планшетах убираем скролл body на этих страницах,
  // чтобы не было "паразитной" прокрутки (скроллим только внутренние области при необходимости).
  useEffect(() => {
    const shouldLock = noPageScroll && isMobileOrTablet;

    if (shouldLock) {
      if (!prevOverflowRef.current) {
        prevOverflowRef.current = {
          html: document.documentElement.style.overflow,
          body: document.body.style.overflow,
        };
      }
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
      return;
    }

    // unlock (also when switching to desktop while staying on the same route)
    if (prevOverflowRef.current) {
      document.documentElement.style.overflow = prevOverflowRef.current.html;
      document.body.style.overflow = prevOverflowRef.current.body;
      prevOverflowRef.current = null;
    }
  }, [noPageScroll, isMobileOrTablet]);

  return (
    <HeroInViewProvider>
      <FooterInViewProvider>
        <ProductActionBarProvider>
          <ScrollToTop />
          <CartSync />
          <div
            className={cn(
              'flex min-h-screen flex-col',
              noPageScroll && 'max-md:h-[100dvh] max-md:overflow-hidden'
            )}
          >
            <Header />
            <main
              className={cn(
                'flex-1 flex flex-col pb-20 md:pb-0',
                // На мобилке/планшете для этих страниц убираем "скролл страницы"
                noPageScroll && 'max-md:pb-0 max-md:overflow-hidden'
              )}
            >
              <Outlet />
            </main>
            <Footer />
            <InstallBanner />
            <BottomNav />
            <CommandPalette />
            <CookieBanner />
          </div>
        </ProductActionBarProvider>
      </FooterInViewProvider>
    </HeroInViewProvider>
  );
}
