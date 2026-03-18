import { Outlet, Navigate } from 'react-router';
import { useAuthStore } from '@/stores/auth.store';
import { DashboardSidebar, type NavItem } from '@/components/dashboard/DashboardSidebar';
import { CommandPalette } from '@/components/CommandPalette';
import { AuditPageViewTracker } from '@/components/audit/AuditPageViewTracker';
import { useSiteStore } from '@/stores/site.store';
import {
  LayoutDashboard,
  Users,
  Package,
  ShoppingCart,
  Shield,
  Star,
  Settings,
} from 'lucide-react';

const NAV_ITEMS: NavItem[] = [
  { to: '/admin', label: 'Обзор', icon: LayoutDashboard, end: true },
  { to: '/admin/users', label: 'Пользователи', icon: Users },
  { to: '/admin/brands', label: 'Бренды', icon: Package },
  { to: '/admin/orders', label: 'Заказы', icon: ShoppingCart },
  { to: '/admin/reviews', label: 'Отзывы', icon: Star },
  { to: '/admin/audit', label: 'Аудит', icon: Shield },
  { to: '/admin/settings', label: 'Настройки', icon: Settings },
];

export function AdminLayout() {
  const { user, isLoading } = useAuthStore();
  const siteName = useSiteStore((s) => s.siteName);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-background">
        <div className="h-6 w-6 border-2 border-foreground/20 border-t-foreground rounded-full animate-spin" />
      </div>
    );
  }

  if (!user || user.role !== 'ADMIN') {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <AuditPageViewTracker />
      <DashboardSidebar
        title={siteName}
        subtitle="Админ-панель"
        navItems={NAV_ITEMS}
      />
      <main className="flex-1 overflow-y-auto pt-14 md:pt-0">
        <div className="mx-auto max-w-7xl px-4 py-6 lg:px-8">
          <Outlet />
        </div>
      </main>
      <CommandPalette />
    </div>
  );
}
