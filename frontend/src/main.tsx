import { StrictMode, useEffect, lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider, createBrowserRouter } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { ThemeProvider } from '@/contexts/theme.context';
import { Layout } from '@/components/layout/Layout';
import { HomePage } from '@/pages/HomePage';
import { useAuthStore } from '@/stores/auth.store';
import { useSiteStore } from '@/stores/site.store';
import '@/styles/globals.css';

// Lazy-loaded public pages
const CatalogPage = lazy(() => import('@/pages/CatalogPage').then(m => ({ default: m.CatalogPage })));
const ProductPage = lazy(() => import('@/pages/ProductPage').then(m => ({ default: m.ProductPage })));
const BrandsPage = lazy(() => import('@/pages/BrandsPage').then(m => ({ default: m.BrandsPage })));
const BrandPage = lazy(() => import('@/pages/BrandPage').then(m => ({ default: m.BrandPage })));
const CartPage = lazy(() => import('@/pages/CartPage').then(m => ({ default: m.CartPage })));
const CheckoutPage = lazy(() => import('@/pages/CheckoutPage').then(m => ({ default: m.CheckoutPage })));
const AboutPage = lazy(() => import('@/pages/AboutPage').then(m => ({ default: m.AboutPage })));
const BecomeBrandPage = lazy(() => import('@/pages/BecomeBrandPage').then(m => ({ default: m.BecomeBrandPage })));
const LoginPage = lazy(() => import('@/pages/LoginPage').then(m => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import('@/pages/RegisterPage').then(m => ({ default: m.RegisterPage })));
const ProfilePage = lazy(() => import('@/pages/ProfilePage').then(m => ({ default: m.ProfilePage })));
const ForgotPasswordPage = lazy(() => import('@/pages/ForgotPasswordPage').then(m => ({ default: m.ForgotPasswordPage })));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage').then(m => ({ default: m.NotFoundPage })));

// Lazy-loaded admin pages
const AdminLayout = lazy(() => import('@/layouts/AdminLayout').then(m => ({ default: m.AdminLayout })));
const AdminOverviewPage = lazy(() => import('@/pages/admin/AdminOverviewPage').then(m => ({ default: m.AdminOverviewPage })));
const AdminUsersPage = lazy(() => import('@/pages/admin/AdminUsersPage').then(m => ({ default: m.AdminUsersPage })));
const AdminBrandsPage = lazy(() => import('@/pages/admin/AdminBrandsPage').then(m => ({ default: m.AdminBrandsPage })));
const AdminOrdersPage = lazy(() => import('@/pages/admin/AdminOrdersPage').then(m => ({ default: m.AdminOrdersPage })));
const AdminAuditPage = lazy(() => import('@/pages/admin/AdminAuditPage').then(m => ({ default: m.AdminAuditPage })));
const AdminEditorPage = lazy(() => import('@/pages/admin/AdminEditorPage').then(m => ({ default: m.AdminEditorPage })));
const AdminReviewsPage = lazy(() => import('@/pages/admin/AdminReviewsPage').then(m => ({ default: m.AdminReviewsPage })));
const AdminSettingsPage = lazy(() => import('@/pages/admin/AdminSettingsPage').then(m => ({ default: m.AdminSettingsPage })));

// Lazy-loaded dashboard pages
const DashboardLayout = lazy(() => import('@/layouts/DashboardLayout').then(m => ({ default: m.DashboardLayout })));
const BrandOverviewPage = lazy(() => import('@/pages/dashboard/BrandOverviewPage').then(m => ({ default: m.BrandOverviewPage })));
const BrandProductsPage = lazy(() => import('@/pages/dashboard/BrandProductsPage').then(m => ({ default: m.BrandProductsPage })));
const BrandOrdersPage = lazy(() => import('@/pages/dashboard/BrandOrdersPage').then(m => ({ default: m.BrandOrdersPage })));
const BrandAnalyticsPage = lazy(() => import('@/pages/dashboard/BrandAnalyticsPage').then(m => ({ default: m.BrandAnalyticsPage })));
const BrandCustomersPage = lazy(() => import('@/pages/dashboard/BrandCustomersPage').then(m => ({ default: m.BrandCustomersPage })));
const BrandMarketingPage = lazy(() => import('@/pages/dashboard/BrandMarketingPage').then(m => ({ default: m.BrandMarketingPage })));
const BrandSettingsPage = lazy(() => import('@/pages/dashboard/BrandSettingsPage').then(m => ({ default: m.BrandSettingsPage })));

// Минимальный fallback для lazy-страниц
function PageFallback() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="h-6 w-6 border-2 border-foreground/20 border-t-foreground rounded-full animate-spin" />
    </div>
  );
}

function LazyPage({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<PageFallback />}>{children}</Suspense>;
}

// Fullscreen fallback for layouts
function LayoutFallback() {
  return (
    <div className="h-screen flex items-center justify-center bg-background">
      <div className="h-6 w-6 border-2 border-foreground/20 border-t-foreground rounded-full animate-spin" />
    </div>
  );
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60_000,
      gcTime: 15 * 60_000,
      retry: 1,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      networkMode: 'offlineFirst',
    },
    mutations: {
      networkMode: 'offlineFirst',
    },
  },
});

const router = createBrowserRouter([
  // Public routes with public Layout (header, footer, bottom nav)
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'catalog', element: <LazyPage><CatalogPage /></LazyPage> },
      { path: 'product/:brandSlug/:slug', element: <LazyPage><ProductPage /></LazyPage> },
      { path: 'brands', element: <LazyPage><BrandsPage /></LazyPage> },
      { path: 'brand/:slug', element: <LazyPage><BrandPage /></LazyPage> },
      { path: 'about', element: <LazyPage><AboutPage /></LazyPage> },
      { path: 'become-brand', element: <LazyPage><BecomeBrandPage /></LazyPage> },
      { path: 'cart', element: <LazyPage><CartPage /></LazyPage> },
      { path: 'checkout', element: <LazyPage><CheckoutPage /></LazyPage> },
      { path: 'login', element: <LazyPage><LoginPage /></LazyPage> },
      { path: 'register', element: <LazyPage><RegisterPage /></LazyPage> },
      { path: 'profile', element: <LazyPage><ProfilePage /></LazyPage> },
      { path: 'forgot-password', element: <LazyPage><ForgotPasswordPage /></LazyPage> },
    ],
  },

  // Admin panel — separate layout with sidebar (no public header/footer)
  {
    path: '/admin',
    element: <Suspense fallback={<LayoutFallback />}><AdminLayout /></Suspense>,
    children: [
      { index: true, element: <LazyPage><AdminOverviewPage /></LazyPage> },
      { path: 'users', element: <LazyPage><AdminUsersPage /></LazyPage> },
      { path: 'brands', element: <LazyPage><AdminBrandsPage /></LazyPage> },
      { path: 'orders', element: <LazyPage><AdminOrdersPage /></LazyPage> },
      { path: 'audit', element: <LazyPage><AdminAuditPage /></LazyPage> },
      { path: 'editor', element: <LazyPage><AdminEditorPage /></LazyPage> },
      { path: 'reviews', element: <LazyPage><AdminReviewsPage /></LazyPage> },
      { path: 'settings', element: <LazyPage><AdminSettingsPage /></LazyPage> },
    ],
  },

  // Brand dashboard — separate layout with sidebar (no public header/footer)
  {
    path: '/dashboard',
    element: <Suspense fallback={<LayoutFallback />}><DashboardLayout /></Suspense>,
    children: [
      { index: true, element: <LazyPage><BrandOverviewPage /></LazyPage> },
      { path: 'products', element: <LazyPage><BrandProductsPage /></LazyPage> },
      { path: 'orders', element: <LazyPage><BrandOrdersPage /></LazyPage> },
      { path: 'analytics', element: <LazyPage><BrandAnalyticsPage /></LazyPage> },
      { path: 'customers', element: <LazyPage><BrandCustomersPage /></LazyPage> },
      { path: 'marketing', element: <LazyPage><BrandMarketingPage /></LazyPage> },
      { path: 'settings', element: <LazyPage><BrandSettingsPage /></LazyPage> },
    ],
  },

  // 404
  { path: '*', element: <LazyPage><NotFoundPage /></LazyPage> },
]);

function App() {
  const refreshAuth = useAuthStore((s) => s.refreshAuth);
  const siteName = useSiteStore((s) => s.siteName);

  useEffect(() => {
    document.getElementById('app-splash')?.remove();
  }, []);

  useEffect(() => {
    refreshAuth();
  }, [refreshAuth]);

  // Ensure site name is hydrated and stays in sync across tabs.
  useEffect(() => {
    useSiteStore.persist.rehydrate();
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'merchwork_site') {
        useSiteStore.persist.rehydrate();
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  useEffect(() => {
    if (siteName) document.title = siteName;
  }, [siteName]);

  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3200,
            style: {
              background: 'rgba(24, 24, 27, 0.78)',
              color: 'rgba(255, 255, 255, 0.92)',
              border: '1px solid rgba(255, 255, 255, 0.10)',
              borderRadius: '16px',
              boxShadow: '0 16px 48px -24px rgba(0,0,0,0.75)',
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)',
              padding: '12px 14px',
              fontSize: '13px',
              lineHeight: '18px',
              letterSpacing: '0.2px',
              maxWidth: '360px',
            },
            success: {
              iconTheme: { primary: '#22c55e', secondary: '#0b0b0e' },
              style: {
                background: 'rgba(24, 24, 27, 0.78)',
                border: '1px solid rgba(34, 197, 94, 0.25)',
              },
            },
            error: {
              iconTheme: { primary: '#ef4444', secondary: '#0b0b0e' },
              style: {
                background: 'rgba(24, 24, 27, 0.78)',
                border: '1px solid rgba(239, 68, 68, 0.25)',
              },
            },
          }}
        />
      </QueryClientProvider>
    </ThemeProvider>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
