import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSiteStore } from '@/stores/site.store';
import { useBottomNavVisible } from '@/hooks/useBottomNavVisible';

// BottomNav height (56px) + min safe-area (8px) + gap (10px)
const BOTTOM_WITH_NAV = 74;
const BOTTOM_WITHOUT_NAV = 18;

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
};

function isIos() {
  if (typeof navigator === 'undefined') return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

function isInStandaloneMode() {
  // iOS
  // @ts-expect-error - iOS Safari
  const iosStandalone = typeof navigator !== 'undefined' && !!navigator.standalone;
  // other browsers
  const mqStandalone = typeof window !== 'undefined' && window.matchMedia?.('(display-mode: standalone)')?.matches;
  return iosStandalone || mqStandalone;
}

const DISMISS_KEY = 'pwa_install_banner_dismissed_v1';

export function InstallBanner({ className }: { className?: string }) {
  const siteName = useSiteStore((s) => s.siteName);
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    try {
      setDismissed(localStorage.getItem(DISMISS_KEY) === '1');
    } catch {
      setDismissed(false);
    }
  }, []);

  useEffect(() => {
    if (isInStandaloneMode()) return;

    const onBeforeInstallPrompt = (e: Event) => {
      // Chrome/Android: intercept and show our banner
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt);
  }, []);

  const shouldShow = useMemo(() => {
    if (dismissed) return false;
    if (isInStandaloneMode()) return false;
    // show if Android prompt available OR iOS (manual instructions)
    return !!deferred || isIos();
  }, [dismissed, deferred]);

  const close = () => {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // ignore
    }
  };

  const install = async () => {
    if (!deferred) return;
    await deferred.prompt();
    try {
      const choice = await deferred.userChoice;
      if (choice.outcome === 'accepted') close();
    } finally {
      setDeferred(null);
    }
  };

  const bottomNavVisible = useBottomNavVisible();
  const mobileBottom = bottomNavVisible ? BOTTOM_WITH_NAV : BOTTOM_WITHOUT_NAV;

  if (!shouldShow) return null;

  return (
    <AnimatePresence>
      <motion.div
        className={cn(
          'fixed left-3 right-3 z-[70] rounded-2xl border border-border bg-background/95 backdrop-blur-2xl shadow-xl',
          'px-4 py-3 md:hidden',
          className,
        )}
        initial={{ bottom: mobileBottom }}
        animate={{ bottom: mobileBottom }}
        transition={{ type: 'spring', stiffness: 320, damping: 32 }}
        role="region"
        aria-label="Установка приложения"
      >
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-foreground">Добавить {siteName} на главный экран</p>
          {deferred ? (
            <p className="text-xs text-muted-foreground mt-0.5">
              Открой как приложение — быстрее и удобнее.
            </p>
          ) : (
            <p className="text-xs text-muted-foreground mt-0.5">
              iPhone: нажми «Поделиться» → «На экран Домой».
            </p>
          )}
          <div className="mt-2 flex gap-2">
            {deferred ? (
              <button
                type="button"
                onClick={install}
                className="h-9 px-4 rounded-xl bg-primary text-primary-foreground font-semibold text-sm"
              >
                Установить
              </button>
            ) : (
              <button
                type="button"
                onClick={close}
                className="h-9 px-4 rounded-xl bg-muted text-foreground font-semibold text-sm"
              >
                Понял
              </button>
            )}
            {deferred && (
              <button
                type="button"
                onClick={close}
                className="h-9 px-4 rounded-xl bg-muted text-foreground font-semibold text-sm"
              >
                Не сейчас
              </button>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={close}
          className="p-2 -mr-1 -mt-1 text-muted-foreground hover:text-foreground"
          aria-label="Закрыть"
        >
          <X size={18} />
        </button>
      </div>
    </motion.div>
    </AnimatePresence>
  );
}

