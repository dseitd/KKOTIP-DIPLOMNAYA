import { useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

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

  if (!shouldShow) return null;

  return (
    <div
      className={cn(
        'fixed left-3 right-3 z-[70] rounded-2xl border border-border bg-background/95 backdrop-blur-2xl shadow-xl',
        'px-4 py-3 md:hidden',
        className,
      )}
      style={{ bottom: 'calc(56px + max(env(safe-area-inset-bottom), 8px) + 10px)' }}
      role="region"
      aria-label="Установка приложения"
    >
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-foreground">Добавить MERCHWORK на главный экран</p>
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
    </div>
  );
}

