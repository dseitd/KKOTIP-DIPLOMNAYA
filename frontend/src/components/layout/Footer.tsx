import { Link, useLocation } from 'react-router';
import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import { useFooterInView } from '@/contexts/footer-in-view.context';

export function Footer() {
  const location = useLocation();
  const hideOnMobileRoutes = new Set(['/cart', '/login', '/register']);
  const hideOnMobile = hideOnMobileRoutes.has(location.pathname);
  const { setFooterInView } = useFooterInView();
  const footerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    // Если футер скрыт на мобилке, то и "режим футера" включать не нужно
    if (hideOnMobile) {
      setFooterInView(false);
      return;
    }
    const el = footerRef.current;
    if (!el) return;

    const obs = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setFooterInView(!!entry?.isIntersecting);
      },
      {
        root: null,
        threshold: 0,
        // Учитываем нижнюю панель, чтобы переключение происходило "у футера", а не под ней
        rootMargin: '0px 0px -56px 0px',
      },
    );
    obs.observe(el);
    return () => {
      obs.disconnect();
      setFooterInView(false);
    };
  }, [hideOnMobile, setFooterInView]);

  return (
    <footer
      ref={footerRef}
      className={cn('bg-background mt-auto', hideOnMobile && 'hidden md:block')}
    >
      <div className="h-px bg-gradient-to-r from-transparent via-border to-transparent" />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:pt-12 sm:pb-20 lg:pb-8 lg:px-8">
        <div className="grid grid-cols-3 gap-4 sm:gap-8 md:grid-cols-4">
          <div className="hidden md:block col-span-3 md:col-span-1 mb-2 md:mb-0">
            <span className="text-lg font-black tracking-tighter text-foreground font-[family-name:var(--font-display)]">MERCHWORK</span>
            <p className="mt-1.5 sm:mt-3 text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-xs">
              Маркетплейс мерча и малотиражной одежды от независимых брендов и артистов.
            </p>
          </div>

          <div>
            <h3 className="text-[11px] sm:text-sm font-semibold uppercase tracking-wider text-foreground">Каталог</h3>
            <ul className="mt-1.5 sm:mt-3 space-y-1 sm:space-y-2">
              <FooterLink to="/catalog?category=hoodies">Худи</FooterLink>
              <FooterLink to="/catalog?category=tshirts">Футболки</FooterLink>
              <FooterLink to="/catalog?category=pants">Штаны</FooterLink>
              <FooterLink to="/catalog?category=accessories">Аксессуары</FooterLink>
            </ul>
          </div>

          <div>
            <h3 className="text-[11px] sm:text-sm font-semibold uppercase tracking-wider text-foreground">Компания</h3>
            <ul className="mt-1.5 sm:mt-3 space-y-1 sm:space-y-2">
              <FooterLink to="/about">О нас</FooterLink>
              <FooterLink to="/brands">Бренды</FooterLink>
              <FooterLink to="/register">Стать брендом</FooterLink>
            </ul>
          </div>

          <div>
            <h3 className="text-[11px] sm:text-sm font-semibold uppercase tracking-wider text-foreground">Поддержка</h3>
            <ul className="mt-1.5 sm:mt-3 space-y-1 sm:space-y-2">
              <FooterLink to="/help">FAQ</FooterLink>
              <FooterLink to="/shipping">Доставка</FooterLink>
              <FooterLink to="/returns">Возвраты</FooterLink>
            </ul>
          </div>
        </div>

        {/* Показываем на телефоне и на десктопе, но скрываем на планшете */}
        <div className="mt-6 border-t border-border/50 pt-4 flex flex-col items-center gap-3 sm:hidden lg:flex lg:flex-row lg:justify-between lg:items-center">
          <p className="hidden lg:block text-[10px] text-muted-foreground">
            &copy; {new Date().getFullYear()} MERCHWORK. Все права защищены.
          </p>
          <div className="flex gap-4 text-[10px] text-muted-foreground">
            <Link to="/privacy" className="hover:text-foreground transition-colors">Конфиденциальность</Link>
            <Link to="/terms" className="hover:text-foreground transition-colors">Условия</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <li>
      <Link to={to} className="text-[11px] sm:text-sm text-muted-foreground hover:text-foreground transition-colors">
        {children}
      </Link>
    </li>
  );
}
