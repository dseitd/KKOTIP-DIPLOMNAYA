import { Outlet } from 'react-router';
import { HeroInViewProvider } from '@/contexts/hero-in-view.context';
import { CartSync } from '@/components/cart/CartSync';
import { Header } from './Header';
import { Footer } from './Footer';
import { BottomNav } from './BottomNav';

export function Layout() {
  return (
    <HeroInViewProvider>
      <CartSync />
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1 pb-20 md:pb-0">
          <Outlet />
        </main>
        <Footer />
        <BottomNav />
      </div>
    </HeroInViewProvider>
  );
}
