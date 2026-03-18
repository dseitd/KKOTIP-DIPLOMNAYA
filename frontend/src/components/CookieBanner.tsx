import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useBottomNavVisible } from '@/hooks/useBottomNavVisible';

const STORAGE_KEY = 'cookie_consent';

// BottomNav height (56px) + min safe-area (8px) + gap (10px)
const BOTTOM_WITH_NAV = 74;
const BOTTOM_WITHOUT_NAV = 18;

function CookieIcon({ size = 20, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5" />
      <path d="M8.5 8.5v.01" strokeWidth="2.5" />
      <path d="M16 15.5v.01" strokeWidth="2.5" />
      <path d="M12 12v.01" strokeWidth="2.5" />
      <path d="M11 17v.01" strokeWidth="2.5" />
      <path d="M7 14v.01" strokeWidth="2.5" />
    </svg>
  );
}

function MobileCard({ onAccept, onDismiss }: { onAccept: () => void; onDismiss: () => void }) {
  return (
    <div className="rounded-2xl border border-border bg-background/95 backdrop-blur-2xl shadow-xl px-4 py-3">
      <div className="flex items-start gap-3">
        <div className="shrink-0 mt-0.5 text-foreground/70">
          <CookieIcon size={18} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-foreground">Мы используем Cookie</p>
          <p className="text-xs text-muted-foreground mt-0.5 leading-snug">
            Продолжая работу с сайтом, вы соглашаетесь на использование файлов cookie.
          </p>
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              onClick={onAccept}
              className="h-9 px-4 rounded-xl bg-primary text-primary-foreground font-semibold text-sm"
            >
              Принять
            </button>
            <button
              type="button"
              onClick={onDismiss}
              className="h-9 px-4 rounded-xl bg-muted text-foreground font-semibold text-sm"
            >
              Закрыть
            </button>
          </div>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          className="p-2 -mr-1 -mt-1 text-muted-foreground hover:text-foreground"
          aria-label="Закрыть"
        >
          <X size={18} />
        </button>
      </div>
    </div>
  );
}

function DesktopCard({ onAccept, onDismiss }: { onAccept: () => void; onDismiss: () => void }) {
  return (
    <div className="rounded-2xl shadow-2xl overflow-hidden bg-[#141416] text-white">
      <div className="px-5 pt-5 pb-4">
        <div className="flex gap-4 items-start">
          <div className="shrink-0 w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
            <CookieIcon size={18} className="text-white" />
          </div>
          <div>
            <p className="font-bold uppercase tracking-widest text-xs mb-2 text-white/50">
              Политика Cookie
            </p>
            <p className="font-semibold text-sm leading-snug mb-1">Мы используем файлы cookie</p>
            <p className="text-[13px] leading-relaxed text-white/60">
              Продолжая работу с сайтом, вы подтверждаете использование файлов cookie для
              улучшения вашего опыта.
            </p>
          </div>
        </div>
      </div>
      <div className="h-px bg-white/8 mx-5" />
      <div className="px-5 py-4 flex items-center gap-3">
        <button
          type="button"
          onClick={onAccept}
          className="flex-1 h-10 rounded-full bg-white text-black font-bold uppercase text-xs tracking-widest hover:bg-white/90 transition-colors"
        >
          Принять
        </button>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Закрыть"
          className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/15 flex items-center justify-center transition-colors shrink-0"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}

export function CookieBanner() {
  const [visible, setVisible] = useState(false);
  const bottomNavVisible = useBottomNavVisible();
  const mobileBottom = bottomNavVisible ? BOTTOM_WITH_NAV : BOTTOM_WITHOUT_NAV;

  useEffect(() => {
    if (!localStorage.getItem(STORAGE_KEY)) {
      const t = setTimeout(() => setVisible(true), 800);
      return () => clearTimeout(t);
    }
  }, []);

  const accept = () => { localStorage.setItem(STORAGE_KEY, 'accepted'); setVisible(false); };
  const dismiss = () => { localStorage.setItem(STORAGE_KEY, 'dismissed'); setVisible(false); };

  return (
    <>
      {/* ── MOBILE ── */}
      <AnimatePresence>
        {visible && (
          <motion.div
            className="fixed left-3 right-3 z-[200] md:hidden"
            initial={{ opacity: 0, y: 16, bottom: mobileBottom }}
            animate={{ opacity: 1, y: 0, bottom: mobileBottom }}
            exit={{ opacity: 0, y: 16 }}
            transition={{
              opacity: { duration: 0.2 },
              y: { duration: 0.25, ease: 'easeOut' },
              bottom: { type: 'spring', stiffness: 320, damping: 32 },
            }}
          >
            <MobileCard onAccept={accept} onDismiss={dismiss} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── DESKTOP ── */}
      <AnimatePresence>
        {visible && (
          <motion.div
            className="hidden md:block fixed right-6 bottom-6 w-[400px] z-[200]"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
          >
            <DesktopCard onAccept={accept} onDismiss={dismiss} />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
