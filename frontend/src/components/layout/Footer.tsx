import { Link } from 'react-router';

export function Footer() {
  return (
    <footer className="bg-background mt-auto">
      <div className="h-px bg-gradient-to-r from-transparent via-border to-transparent" />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:py-12 lg:px-8">
        <div className="grid grid-cols-3 gap-4 sm:gap-8 md:grid-cols-4">
          <div className="col-span-3 md:col-span-1 mb-2 md:mb-0">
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

        <div className="mt-6 sm:mt-10 border-t border-border/50 pt-4 sm:pt-6 flex flex-col sm:flex-row justify-between items-center gap-3 sm:gap-4">
          <p className="text-[10px] sm:text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()} MERCHWORK. Все права защищены.
          </p>
          <div className="flex gap-4 text-[10px] sm:text-xs text-muted-foreground">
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
