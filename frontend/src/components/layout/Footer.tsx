import { Link, useLocation } from 'react-router';
import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import { useFooterInView } from '@/contexts/footer-in-view.context';
import { SupportDialog } from '@/components/support/SupportDialog';
import { useSiteStore } from '@/stores/site.store';

export function Footer() {
  const siteName = useSiteStore((s) => s.siteName);
  const location = useLocation();
  const hideOnMobileRoutes = new Set(['/cart', '/login', '/register']);
  const hideOnMobile = hideOnMobileRoutes.has(location.pathname);
  const hideAlwaysRoutes = new Set(['/profile']);
  const hideAlways = hideAlwaysRoutes.has(location.pathname);
  const { setFooterInView } = useFooterInView();
  const footerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    // Если футер скрыт на мобилке, то и "режим футера" включать не нужно
    if (hideOnMobile || hideAlways) {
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
  }, [hideOnMobile, hideAlways, setFooterInView]);

  if (hideAlways) return null;

  return (
    <footer
      ref={footerRef}
      className={cn('bg-background mt-auto', hideOnMobile && 'hidden md:block')}
    >
      <div className="h-px bg-gradient-to-r from-transparent via-border to-transparent" />
      <div className="mx-auto max-w-7xl px-3 pt-6 pb-20 sm:px-4 sm:py-8 sm:pt-12 sm:pb-20 lg:pb-8 lg:px-8">
        <div className="grid grid-cols-3 gap-2 gap-y-4 sm:gap-4 sm:gap-y-0 sm:gap-8 md:grid-cols-4 justify-items-center">
          <div className="hidden md:flex md:flex-col md:items-start col-span-3 md:col-span-1 mb-2 md:mb-0 text-left">
            <span className="text-base sm:text-lg font-black tracking-tighter text-foreground font-[family-name:var(--font-display)]">
              {siteName}
            </span>
            <p className="mt-1.5 sm:mt-3 text-[10px] sm:text-xs md:text-sm text-muted-foreground leading-relaxed max-w-xs">
              Маркетплейс мерча и малотиражной одежды от независимых брендов и артистов.
            </p>
          </div>

          <div className="flex flex-col items-start text-left">
            <h3 className="text-[10px] sm:text-xs md:text-sm font-semibold uppercase tracking-wider text-foreground">Каталог</h3>
            <ul className="mt-1 sm:mt-1.5 sm:mt-3 space-y-0.5 sm:space-y-1 sm:space-y-2">
              <FooterLink to="/catalog?category=hoodies">Худи</FooterLink>
              <FooterLink to="/catalog?category=tshirts">Футболки</FooterLink>
              <FooterLink to="/catalog?category=pants">Штаны</FooterLink>
              <FooterLink to="/catalog?category=accessories">Аксессуары</FooterLink>
            </ul>
          </div>

          <div className="flex flex-col items-start text-left">
            <h3 className="text-[10px] sm:text-xs md:text-sm font-semibold uppercase tracking-wider text-foreground">Компания</h3>
            <ul className="mt-1 sm:mt-1.5 sm:mt-3 space-y-0.5 sm:space-y-1 sm:space-y-2">
              <FooterLink to="/privacy">Конфиденциальность</FooterLink>
              <FooterLink to="/documents">Документы</FooterLink>
              <FooterLink to="/about">О нас</FooterLink>
            </ul>
          </div>

          <div className="flex flex-col items-start text-left">
            <h3 className="text-[10px] sm:text-xs md:text-sm font-semibold uppercase tracking-wider text-foreground">Поддержка</h3>
            <ul className="mt-1 sm:mt-1.5 sm:mt-3 space-y-0.5 sm:space-y-1 sm:space-y-2">
              <li>
                <SupportDialog
                  trigger={
                    <button
                      type="button"
                      className="text-[10px] sm:text-xs md:text-sm text-muted-foreground hover:text-foreground transition-colors text-left"
                    >
                      Связаться с нами
                    </button>
                  }
                />
              </li>
              <FooterLink to="/become-brand">Стать брендом</FooterLink>
              <FooterLink to="/shipping">Доставка</FooterLink>
            </ul>
          </div>
        </div>

        {/* Desktop-only bottom strip */}
        <div className="hidden lg:flex mt-8 border-t border-border/50 pt-4 items-center justify-between gap-4">
          <p className="text-[10px] text-muted-foreground">
            &copy; {new Date().getFullYear()} {siteName}. Все права защищены.
          </p>
          <div className="flex gap-4 text-[10px] text-muted-foreground" />
        </div>
      </div>
    </footer>
  );
}

function FooterLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <li>
      <Link to={to} className="text-[10px] sm:text-xs md:text-sm text-muted-foreground hover:text-foreground transition-colors">
        {children}
      </Link>
    </li>
  );
}
