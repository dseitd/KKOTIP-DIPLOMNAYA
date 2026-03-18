import { Outlet, Navigate } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/stores/auth.store';
import { api } from '@/lib/api';
import { DashboardSidebar, type NavItem } from '@/components/dashboard/DashboardSidebar';
import { CommandPalette } from '@/components/CommandPalette';
import { AuditPageViewTracker } from '@/components/audit/AuditPageViewTracker';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  BarChart3,
  Users,
  Tag,
  Settings,
} from 'lucide-react';
import type { Brand } from '@/types';

const NAV_ITEMS: NavItem[] = [
  { to: '/dashboard', label: 'Обзор', icon: LayoutDashboard, end: true },
  { to: '/dashboard/products', label: 'Товары', icon: Package },
  { to: '/dashboard/orders', label: 'Заказы', icon: ShoppingCart },
  { to: '/dashboard/analytics', label: 'Аналитика', icon: BarChart3 },
  { to: '/dashboard/customers', label: 'Клиенты', icon: Users },
  { to: '/dashboard/marketing', label: 'Маркетинг', icon: Tag },
  { to: '/dashboard/settings', label: 'Настройки', icon: Settings },
];

export function DashboardLayout() {
  const { user, isLoading } = useAuthStore();

  const { data: brand, isLoading: brandLoading } = useQuery({
    queryKey: ['brand', 'my'],
    queryFn: () => api.get<Brand>('/brands/my/brand'),
    enabled: !!user && user.role === 'BRAND_OWNER',
  });

  if (isLoading || brandLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-background">
        <div className="h-6 w-6 border-2 border-foreground/20 border-t-foreground rounded-full animate-spin" />
      </div>
    );
  }

  if (!user || user.role !== 'BRAND_OWNER') {
    return <Navigate to="/" replace />;
  }

  if (!brand) {
    return (
      <div className="flex items-center justify-center h-screen bg-background">
        <p className="text-muted-foreground">Бренд не найден. Создайте бренд в профиле.</p>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <AuditPageViewTracker />
      <DashboardSidebar
        title={brand.name}
        subtitle="Панель бренда"
        navItems={NAV_ITEMS}
      />
      <main className="flex-1 overflow-y-auto pt-14 md:pt-0">
        <div className="mx-auto max-w-7xl px-4 py-6 lg:px-8">
          <Outlet context={{ brand }} />
        </div>
      </main>
      <CommandPalette />
    </div>
  );
}

// Hook to get brand from outlet context
export function useBrand(): Brand {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { brand } = (window as any).__routerContext?.outlet ?? {};
  return brand;
}
