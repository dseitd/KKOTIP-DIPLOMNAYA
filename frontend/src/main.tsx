import { StrictMode, useEffect, lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider, createBrowserRouter } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { ThemeProvider } from '@/contexts/theme.context';
import { Layout } from '@/components/layout/Layout';
import { HomePage } from '@/pages/HomePage';
import { useAuthStore } from '@/stores/auth.store';
import '@/styles/globals.css';

// Lazy-loaded pages — загружаются только при переходе
const CatalogPage = lazy(() => import('@/pages/CatalogPage').then(m => ({ default: m.CatalogPage })));
const ProductPage = lazy(() => import('@/pages/ProductPage').then(m => ({ default: m.ProductPage })));
const BrandsPage = lazy(() => import('@/pages/BrandsPage').then(m => ({ default: m.BrandsPage })));
const BrandPage = lazy(() => import('@/pages/BrandPage').then(m => ({ default: m.BrandPage })));
const CartPage = lazy(() => import('@/pages/CartPage').then(m => ({ default: m.CartPage })));
const CheckoutPage = lazy(() => import('@/pages/CheckoutPage').then(m => ({ default: m.CheckoutPage })));
const LoginPage = lazy(() => import('@/pages/LoginPage').then(m => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import('@/pages/RegisterPage').then(m => ({ default: m.RegisterPage })));
const ProfilePage = lazy(() => import('@/pages/ProfilePage').then(m => ({ default: m.ProfilePage })));
const DashboardPage = lazy(() => import('@/pages/DashboardPage').then(m => ({ default: m.DashboardPage })));
const AdminPage = lazy(() => import('@/pages/AdminPage').then(m => ({ default: m.AdminPage })));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage').then(m => ({ default: m.NotFoundPage })));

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

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60_000,      // 5 мин — данные считаются свежими
      gcTime: 15 * 60_000,         // 15 мин — кэш в памяти
      retry: 1,
      refetchOnWindowFocus: false,
      refetchOnMount: false,        // не рефетчить если данные в кэше свежие
      networkMode: 'offlineFirst', // отдаём кэш мгновенно, фетчим в фоне
    },
    mutations: {
      networkMode: 'offlineFirst',
    },
  },
});

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'catalog', element: <LazyPage><CatalogPage /></LazyPage> },
      { path: 'product/:brandSlug/:slug', element: <LazyPage><ProductPage /></LazyPage> },
      { path: 'brands', element: <LazyPage><BrandsPage /></LazyPage> },
      { path: 'brand/:slug', element: <LazyPage><BrandPage /></LazyPage> },
      { path: 'cart', element: <LazyPage><CartPage /></LazyPage> },
      { path: 'checkout', element: <LazyPage><CheckoutPage /></LazyPage> },
      { path: 'login', element: <LazyPage><LoginPage /></LazyPage> },
      { path: 'register', element: <LazyPage><RegisterPage /></LazyPage> },
      { path: 'profile', element: <LazyPage><ProfilePage /></LazyPage> },
      { path: 'dashboard', element: <LazyPage><DashboardPage /></LazyPage> },
      { path: 'admin', element: <LazyPage><AdminPage /></LazyPage> },
    ],
  },
  { path: '*', element: <LazyPage><NotFoundPage /></LazyPage> },
]);

function App() {
  const refreshAuth = useAuthStore((s) => s.refreshAuth);

  useEffect(() => {
    refreshAuth();
  }, [refreshAuth]);

  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: '#18181b',
              color: '#fff',
              border: '1px solid #27272a',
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
