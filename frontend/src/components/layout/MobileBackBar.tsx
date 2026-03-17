import { useNavigate } from 'react-router';
import { ChevronLeft } from 'lucide-react';
import { cn } from '@/lib/utils';

export function MobileBackBar({
  fallbackTo = '/',
  className,
  label = 'Назад',
}: {
  fallbackTo?: string;
  className?: string;
  label?: string;
}) {
  const navigate = useNavigate();

  // На iOS/Safari `position: sticky` часто "пропадает" внутри контейнеров с `overflow: hidden`.
  // Поэтому делаем фиксированную плашку + spacer такого же размера в потоке.
  const safeTop = 'max(env(safe-area-inset-top), 0px)';
  const barHeight = '48px';
  const totalHeight = `calc(${barHeight} + ${safeTop})`;

  return (
    <>
      <div
        className={cn(
          'md:hidden fixed top-0 left-0 right-0 z-[60] bg-background/90 backdrop-blur-2xl',
          'border-b border-border/30',
          className,
        )}
        style={{ paddingTop: safeTop }}
      >
        <div className="h-12 px-3 flex items-center">
          <button
            type="button"
            onClick={() => {
              if (window.history.length > 1) navigate(-1);
              else navigate(fallbackTo);
            }}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground hover:text-primary transition-colors"
          >
            <ChevronLeft size={18} />
            <span>{label}</span>
          </button>
        </div>
      </div>

      {/* Spacer: чтобы контент не заезжал под fixed-bar */}
      <div className="md:hidden" style={{ height: totalHeight }} />
    </>
  );
}

