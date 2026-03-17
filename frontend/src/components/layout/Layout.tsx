import { Outlet, useLocation } from 'react-router';
import { useEffect } from 'react';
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

export function Layout() {
  const location = useLocation();
  const noPageScrollRoutes = new Set(['/cart', '/login', '/register']);
  const noPageScroll = noPageScrollRoutes.has(location.pathname);

  // На мобильных/планшетах убираем скролл body на этих страницах,
  // чтобы не было "паразитной" прокрутки (скроллим только внутренние области при необходимости).
  useEffect(() => {
    if (!noPageScroll) return;
    const prevHtml = document.documentElement.style.overflow;
    const prevBody = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = prevHtml;
      document.body.style.overflow = prevBody;
    };
  }, [noPageScroll]);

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
                'flex-1 pb-20 md:pb-0',
                // На мобилке/планшете для этих страниц убираем "скролл страницы"
                noPageScroll && 'max-md:pb-0 max-md:overflow-hidden'
              )}
            >
              <Outlet />
            </main>
            <Footer />
            <InstallBanner />
            <BottomNav />
          </div>
        </ProductActionBarProvider>
      </FooterInViewProvider>
    </HeroInViewProvider>
  );
}
