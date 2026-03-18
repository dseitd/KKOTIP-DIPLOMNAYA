import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { api } from '@/lib/api';
import { MobileBackBar } from '@/components/layout/MobileBackBar';
import { CheckCircle2, Mail, KeyRound, Lock } from 'lucide-react';

type Step = 'email' | 'code' | 'password' | 'done';

export function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setStep('code');
    } catch (err: unknown) {
      const e = err as { message?: string } | null;
      setError(e?.message ?? 'Произошла ошибка');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (code.length !== 6) {
      setError('Введите 6-значный код');
      return;
    }
    setLoading(true);
    try {
      await api.post('/auth/verify-reset-code', { email, code });
      setStep('password');
    } catch (err: unknown) {
      const e = err as { message?: string } | null;
      setError(e?.message ?? 'Неверный или устаревший код');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (newPassword !== confirmPassword) {
      setError('Пароли не совпадают');
      return;
    }
    if (newPassword.length < 6) {
      setError('Пароль должен содержать не менее 6 символов');
      return;
    }
    setLoading(true);
    try {
      await api.post('/auth/reset-password', { email, code, newPassword });
      setStep('done');
    } catch (err: unknown) {
      const e = err as { message?: string } | null;
      setError(e?.message ?? 'Произошла ошибка');
    } finally {
      setLoading(false);
    }
  };

  const stepIndex = { email: 0, code: 1, password: 2, done: 3 }[step];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="flex-1 bg-background text-foreground max-md:overflow-hidden flex flex-col"
    >
      <MobileBackBar fallbackTo="/login" />
      <div className="flex-1 flex items-center justify-center px-4 sm:px-6 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="w-full max-w-md"
        >
          <div className="md:bg-card md:border md:border-border md:rounded-2xl md:p-10 md:shadow-sm">

            {/* Step indicator */}
            {step !== 'done' && (
              <div className="flex items-center justify-center gap-2 mb-8">
                {(['email', 'code', 'password'] as const).map((s, i) => (
                  <div key={s} className="flex items-center gap-2">
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                        i < stepIndex
                          ? 'bg-primary text-primary-foreground'
                          : i === stepIndex
                          ? 'bg-primary text-primary-foreground ring-2 ring-primary/30'
                          : 'bg-muted text-muted-foreground'
                      }`}
                    >
                      {i < stepIndex ? '✓' : i + 1}
                    </div>
                    {i < 2 && (
                      <div
                        className={`h-px w-8 transition-colors ${
                          i < stepIndex ? 'bg-primary' : 'bg-border'
                        }`}
                      />
                    )}
                  </div>
                ))}
              </div>
            )}

            <AnimatePresence mode="wait">
              {/* Step 1: Email */}
              {step === 'email' && (
                <motion.div
                  key="email"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="flex justify-center mb-4">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                      <Mail size={22} className="text-primary" />
                    </div>
                  </div>
                  <h1 className="text-2xl font-bold text-center mb-2">Сброс пароля</h1>
                  <p className="text-muted-foreground text-center text-sm mb-8">
                    Введите email — мы отправим код для сброса пароля
                  </p>
                  <form onSubmit={handleSendCode} className="space-y-4">
                    <div>
                      <label className="text-sm font-medium mb-2 block">Email</label>
                      <Input
                        type="email"
                        placeholder="email@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="bg-muted border-border"
                        required
                        autoFocus
                      />
                    </div>
                    {error && <p className="text-destructive text-sm">{error}</p>}
                    <Button
                      type="submit"
                      size="lg"
                      className="w-full font-bold"
                      disabled={loading}
                    >
                      {loading ? 'Отправка...' : 'Отправить код'}
                    </Button>
                  </form>
                  <p className="text-center text-sm text-muted-foreground mt-5">
                    <Link to="/login" className="text-primary hover:underline">
                      Вернуться ко входу
                    </Link>
                  </p>
                </motion.div>
              )}

              {/* Step 2: Code */}
              {step === 'code' && (
                <motion.div
                  key="code"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="flex justify-center mb-4">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                      <KeyRound size={22} className="text-primary" />
                    </div>
                  </div>
                  <h1 className="text-2xl font-bold text-center mb-2">Введите код</h1>
                  <p className="text-muted-foreground text-center text-sm mb-8">
                    Мы отправили 6-значный код на <span className="text-foreground font-medium">{email}</span>. Код действует 15 минут.
                  </p>
                  <form onSubmit={handleVerifyCode} className="space-y-4">
                    <div>
                      <label className="text-sm font-medium mb-2 block">Код из письма</label>
                      <Input
                        placeholder="000000"
                        value={code}
                        onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        className="bg-muted border-border text-center text-xl tracking-[0.5em] font-mono"
                        maxLength={6}
                        required
                        autoFocus
                      />
                    </div>
                    {error && <p className="text-destructive text-sm">{error}</p>}
                    <Button
                      type="submit"
                      size="lg"
                      className="w-full font-bold"
                      disabled={loading || code.length !== 6}
                    >
                      {loading ? 'Проверка...' : 'Подтвердить'}
                    </Button>
                  </form>
                  <div className="flex items-center justify-center gap-1 mt-5 text-sm text-muted-foreground">
                    <span>Не пришло письмо?</span>
                    <button
                      type="button"
                      className="text-primary hover:underline"
                      onClick={() => {
                        setError(null);
                        setStep('email');
                      }}
                    >
                      Отправить повторно
                    </button>
                  </div>
                </motion.div>
              )}

              {/* Step 3: New password */}
              {step === 'password' && (
                <motion.div
                  key="password"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="flex justify-center mb-4">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                      <Lock size={22} className="text-primary" />
                    </div>
                  </div>
                  <h1 className="text-2xl font-bold text-center mb-2">Новый пароль</h1>
                  <p className="text-muted-foreground text-center text-sm mb-8">
                    Придумайте новый пароль для вашего аккаунта
                  </p>
                  <form onSubmit={handleResetPassword} className="space-y-4">
                    <div>
                      <label className="text-sm font-medium mb-2 block">Новый пароль</label>
                      <Input
                        type="password"
                        placeholder="Минимум 6 символов"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="bg-muted border-border"
                        required
                        autoFocus
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-2 block">Повторите пароль</label>
                      <Input
                        type="password"
                        placeholder="••••••••"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="bg-muted border-border"
                        required
                      />
                    </div>
                    {error && <p className="text-destructive text-sm">{error}</p>}
                    <Button
                      type="submit"
                      size="lg"
                      className="w-full font-bold"
                      disabled={loading}
                    >
                      {loading ? 'Сохранение...' : 'Сохранить пароль'}
                    </Button>
                  </form>
                </motion.div>
              )}

              {/* Done */}
              {step === 'done' && (
                <motion.div
                  key="done"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                  className="text-center py-4"
                >
                  <div className="flex justify-center mb-6">
                    <CheckCircle2 size={56} className="text-emerald-500" />
                  </div>
                  <h1 className="text-2xl font-bold mb-3">Пароль изменён!</h1>
                  <p className="text-muted-foreground text-sm mb-8">
                    Теперь вы можете войти с новым паролем
                  </p>
                  <Button
                    size="lg"
                    className="w-full font-bold"
                    onClick={() => navigate('/login')}
                  >
                    Войти
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
      <div
        className="md:hidden"
        style={{ height: 'calc(56px + max(env(safe-area-inset-bottom), 8px))' }}
      />
    </motion.div>
  );
}
