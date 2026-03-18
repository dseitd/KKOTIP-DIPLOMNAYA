import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuthStore } from '@/stores/auth.store';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from '@/components/ui/command';
import {
  Home,
  ShoppingBag,
  Search,
  LayoutDashboard,
  Package,
  ShoppingCart,
  BarChart3,
  Users,
  Tag,
  Settings,
  Shield,
  Star,
  Palette,
} from 'lucide-react';

interface SearchProduct {
  id: string;
  name: string;
  slug: string;
  brand: { slug: string; name: string };
}

interface SearchBrand {
  id: string;
  name: string;
  slug: string;
}

const PUBLIC_LINKS = [
  { to: '/', label: 'Главная', icon: Home },
  { to: '/catalog', label: 'Каталог', icon: Search },
  { to: '/cart', label: 'Корзина', icon: ShoppingBag },
];

const BRAND_OWNER_LINKS = [
  { to: '/dashboard', label: 'Обзор', icon: LayoutDashboard },
  { to: '/dashboard/products', label: 'Мои товары', icon: Package },
  { to: '/dashboard/orders', label: 'Мои заказы', icon: ShoppingCart },
  { to: '/dashboard/analytics', label: 'Аналитика', icon: BarChart3 },
  { to: '/dashboard/customers', label: 'Клиенты', icon: Users },
  { to: '/dashboard/marketing', label: 'Маркетинг / Промокоды', icon: Tag },
  { to: '/dashboard/settings', label: 'Настройки бренда', icon: Settings },
];

const ADMIN_LINKS = [
  { to: '/admin', label: 'Обзор (Адм)', icon: LayoutDashboard },
  { to: '/admin/users', label: 'Пользователи (Адм)', icon: Users },
  { to: '/admin/brands', label: 'Бренды (Адм)', icon: Package },
  { to: '/admin/orders', label: 'Заказы (Адм)', icon: ShoppingCart },
  { to: '/admin/reviews', label: 'Отзывы (Адм)', icon: Star },
  { to: '/admin/audit', label: 'Аудит (Адм)', icon: Shield },
  { to: '/admin/editor', label: 'Конструктор страниц', icon: Palette },
  { to: '/admin/settings', label: 'Настройки (Адм)', icon: Settings },
];

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const { user } = useAuthStore();

  // Global Cmd+K / Ctrl+K listener
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey))) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  // Search products when query is long enough
  const { data: products } = useQuery<SearchProduct[]>({
    queryKey: ['palette-products', query],
    queryFn: () => api.get(`/products?search=${encodeURIComponent(query)}&limit=5`),
    enabled: open && query.length >= 2,
    staleTime: 60_000,
  });

  // Search brands when query is long enough
  const { data: brands } = useQuery<SearchBrand[]>({
    queryKey: ['palette-brands', query],
    queryFn: () => api.get(`/brands?search=${encodeURIComponent(query)}&limit=5`),
    enabled: open && query.length >= 2,
    staleTime: 60_000,
  });

  const go = useCallback((to: string) => {
    setOpen(false);
    setQuery('');
    navigate(to);
  }, [navigate]);

  const navLinks = [
    ...PUBLIC_LINKS,
    ...(user?.role === 'BRAND_OWNER' ? BRAND_OWNER_LINKS : []),
    ...(user?.role === 'ADMIN' ? ADMIN_LINKS : []),
  ];

  const filteredNav = query
    ? navLinks.filter((l) => l.label.toLowerCase().includes(query.toLowerCase()))
    : navLinks;

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput
        placeholder="Поиск по страницам, брендам, товарам..."
        value={query}
        onValueChange={setQuery}
      />
      <CommandList>
        <CommandEmpty>Ничего не найдено</CommandEmpty>

        {/* Navigation */}
        {filteredNav.length > 0 && (
          <CommandGroup heading="Навигация">
            {filteredNav.map((item) => {
              const Icon = item.icon;
              return (
                <CommandItem key={item.to} onSelect={() => go(item.to)}>
                  <Icon className="mr-3 h-4 w-4 text-muted-foreground" />
                  <span>{item.label}</span>
                </CommandItem>
              );
            })}
          </CommandGroup>
        )}

        {/* Products */}
        {products && products.length > 0 && (
          <>
            <CommandSeparator />
            <CommandGroup heading="Товары">
              {products.map((p) => (
                <CommandItem
                  key={p.id}
                  onSelect={() => go(`/product/${p.brand.slug}/${p.slug}`)}
                >
                  <Package className="mr-3 h-4 w-4 text-muted-foreground" />
                  <span>{p.name}</span>
                  <CommandShortcut>{p.brand.name}</CommandShortcut>
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        )}

        {/* Brands */}
        {brands && brands.length > 0 && (
          <>
            <CommandSeparator />
            <CommandGroup heading="Бренды">
              {brands.map((b) => (
                <CommandItem key={b.id} onSelect={() => go(`/brand/${b.slug}`)}>
                  <Tag className="mr-3 h-4 w-4 text-muted-foreground" />
                  <span>{b.name}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        )}

        {/* Keyboard hint */}
        {!query && (
          <div className="px-3 py-2 flex items-center justify-end gap-3 border-t border-border mt-1">
            <span className="text-[11px] text-muted-foreground flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-muted text-[10px] font-mono">↑↓</kbd> навигация
            </span>
            <span className="text-[11px] text-muted-foreground flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-muted text-[10px] font-mono">↵</kbd> открыть
            </span>
            <span className="text-[11px] text-muted-foreground flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-muted text-[10px] font-mono">esc</kbd> закрыть
            </span>
          </div>
        )}
      </CommandList>
    </CommandDialog>
  );
}
