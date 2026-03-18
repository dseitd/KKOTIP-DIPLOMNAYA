import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useAuthStore } from '@/stores/auth.store';
import { MobileBackBar } from '@/components/layout/MobileBackBar';
import { useSiteStore } from '@/stores/site.store';

export function LoginPage() {
  const navigate = useNavigate();
  const login = useAuthStore((s) => s.login);
  const siteName = useSiteStore((s) => s.siteName);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [pin, setPin] = useState('');
  const [pinOpen, setPinOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const redirectByRole = () => {
    const user = useAuthStore.getState().user;
    if (user?.role === 'ADMIN') return navigate('/admin');
    if (user?.role === 'BRAND_OWNER') return navigate('/dashboard');
    return navigate('/');
  };

  useEffect(() => {
    if (!pinOpen) setPin('');
  }, [pinOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(email, password);
      redirectByRole();
    } catch (err: unknown) {
      const msg = err && typeof err === 'object' && 'message' in err ? String((err as { message: string }).message) : 'Ошибка входа';
      if (msg === 'ADMIN_PIN_REQUIRED') {
        setPinOpen(true);
      } else {
        setError(msg === 'Invalid credentials' ? 'Неверный email или пароль' : msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(email, password, pin);
      setPinOpen(false);
      redirectByRole();
    } catch (err: unknown) {
      const msg = err && typeof err === 'object' && 'message' in err ? String((err as { message: string }).message) : 'Ошибка входа';
      setError(msg === 'Invalid credentials' ? 'Неверный PIN-код' : msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="flex-1 bg-background text-foreground max-md:overflow-hidden flex flex-col"
    >
      <MobileBackBar fallbackTo="/" />
      <div className="flex-1 flex items-center justify-center px-4 sm:px-6 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="w-full max-w-md"
        >
          <div className="md:bg-card md:border md:border-border md:rounded-2xl md:p-10 md:shadow-sm">
            <h1 className="text-3xl font-bold text-center mb-2">Вход</h1>
            <p className="text-muted-foreground text-center mb-8">
              Войдите в аккаунт {siteName}
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Почта</label>
                <Input
                  type="email"
                  placeholder="email@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-muted border-border"
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Пароль</label>
                <Input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-muted border-border"
                  required
                />
              </div>
              {error && (
                <p className="text-destructive text-sm">{error}</p>
              )}
              <Button
                type="submit"
                size="lg"
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-bold"
                disabled={loading}
              >
                {loading ? 'Вход...' : 'Войти'}
              </Button>
            </form>

            <div className="flex items-center justify-between mt-5 text-sm text-muted-foreground">
              <Link to="/forgot-password" className="hover:text-foreground transition-colors">
                Забыли пароль?
              </Link>
              <p>
                Нет аккаунта?{' '}
                <Link to="/register" className="text-primary hover:underline">
                  Регистрация
                </Link>
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      <Dialog open={pinOpen} onOpenChange={setPinOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Подтвердите вход</DialogTitle>
            <DialogDescription>
              Для входа в админ-аккаунт требуется PIN-код.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handlePinSubmit} className="space-y-3">
            <div>
              <label className="text-sm font-medium mb-2 block">PIN-код</label>
              <Input
                type="password"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={5}
                autoFocus
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 5))}
                className="bg-muted border-border"
                required
              />
            </div>
            {error && <p className="text-destructive text-sm">{error}</p>}
            <Button type="submit" className="w-full" disabled={loading || pin.length !== 5}>
              {loading ? 'Проверка...' : 'Подтвердить'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      <div
        className="md:hidden"
        style={{ height: 'calc(56px + max(env(safe-area-inset-bottom), 8px))' }}
      />
    </motion.div>
  );
}
