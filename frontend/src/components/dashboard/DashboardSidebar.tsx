import { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PanelLeftClose,
  PanelLeft,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth.store';
import type { LucideIcon } from 'lucide-react';

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
}

interface DashboardSidebarProps {
  title: string;
  subtitle?: string;
  navItems: NavItem[];
  accentClass?: string;
}

export function DashboardSidebar({ title, subtitle, navItems, accentClass = 'bg-foreground' }: DashboardSidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const sidebarContent = (isMobile: boolean) => (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className={cn(
        'flex items-center gap-3 px-4 h-16 border-b border-border/50 shrink-0',
        collapsed && !isMobile && 'justify-center px-0'
      )}>
        {(!collapsed || isMobile) && (
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-bold tracking-tight truncate">{title}</h2>
            {subtitle && <p className="text-[11px] text-muted-foreground truncate">{subtitle}</p>}
          </div>
        )}
        {!isMobile && (
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-1.5 rounded-md hover:bg-muted transition-colors text-muted-foreground hover:text-foreground shrink-0"
          >
            {collapsed ? <PanelLeft size={18} /> : <PanelLeftClose size={18} />}
          </button>
        )}
        {isMobile && (
          <button
            onClick={() => setMobileOpen(false)}
            className="p-1.5 rounded-md hover:bg-muted transition-colors text-muted-foreground hover:text-foreground shrink-0"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-3 px-2 space-y-0.5 overflow-y-auto scrollbar-thin">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => isMobile && setMobileOpen(false)}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 relative group',
                collapsed && !isMobile && 'justify-center px-0 py-2.5',
                isActive
                  ? 'bg-foreground/[0.07] text-foreground'
                  : 'text-muted-foreground hover:text-foreground hover:bg-foreground/[0.04]',
              )
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active"
                    className={cn('absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full', accentClass)}
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
                <item.icon size={18} className="shrink-0" />
                {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User Footer */}
      <div className={cn('border-t border-border/50 p-3 shrink-0 space-y-1', collapsed && !isMobile && 'px-2')}>
        {/* Back to site link */}
        <Link
          to="/"
          className={cn(
            'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150 text-muted-foreground hover:text-foreground hover:bg-foreground/[0.04]',
            collapsed && !isMobile && 'justify-center px-0 py-2'
          )}
          title="На главную"
          onClick={() => isMobile && setMobileOpen(false)}
        >
          <ExternalLink size={16} className="shrink-0" />
          {(!collapsed || isMobile) && <span>На сайт</span>}
        </Link>

        {/* User info + logout */}
        <div className={cn('flex items-center gap-3', collapsed && !isMobile && 'justify-center')}>
          <div className="w-8 h-8 rounded-full bg-foreground/10 flex items-center justify-center text-xs font-bold shrink-0 uppercase">
            {user?.name?.[0] || user?.email?.[0] || '?'}
          </div>
          {(!collapsed || isMobile) && (
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium truncate">{user?.name || 'Без имени'}</p>
              <p className="text-[11px] text-muted-foreground truncate">{user?.email}</p>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="p-1.5 rounded-md hover:bg-muted transition-colors text-muted-foreground hover:text-foreground shrink-0"
            title="Выйти"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <motion.aside
        animate={{ width: collapsed ? 64 : 260 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="hidden md:flex flex-col h-screen sticky top-0 border-r border-border bg-card/80 backdrop-blur-xl z-30 shrink-0"
      >
        {sidebarContent(false)}
      </motion.aside>

      {/* Mobile TopBar — replaces the floating hamburger button */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-14 z-40 bg-card/95 backdrop-blur-xl border-b border-border flex items-center px-3 gap-3 shrink-0">
        <button
          onClick={() => setMobileOpen(true)}
          className="p-2 rounded-lg hover:bg-muted transition-colors text-foreground"
          aria-label="Открыть меню"
        >
          <Menu size={20} />
        </button>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold truncate leading-tight">{title}</p>
          {subtitle && <p className="text-[11px] text-muted-foreground truncate leading-tight">{subtitle}</p>}
        </div>
        <Link
          to="/"
          className="p-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
          title="На главную"
        >
          <ExternalLink size={18} />
        </Link>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="md:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="md:hidden fixed left-0 top-0 bottom-0 w-[280px] bg-card border-r border-border z-50 flex flex-col"
            >
              {sidebarContent(true)}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
