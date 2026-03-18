import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/button';
import { useSiteStore } from '@/stores/site.store';

export function BecomeBrandPage() {
  const siteName = useSiteStore((s) => s.siteName);
  const email = 'brand@merchwork.ru';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
      className="min-h-screen bg-background text-foreground"
    >
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight font-[family-name:var(--font-display)]">
          Стать брендом
        </h1>
        <p className="mt-3 text-sm sm:text-base text-muted-foreground">
          Напишите нам на почту от лица бренда — мы свяжемся с вами и поможем подключиться к {siteName}.
        </p>

        <div className="mt-6 w-full rounded-xl border border-border bg-muted/20 px-4 py-3 flex items-center gap-3">
          <p className="text-foreground/90 font-semibold tracking-tight">{email}</p>
          <Button
            type="button"
            variant="outline"
            className="h-9 rounded-xl px-3 ml-auto shrink-0"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(email);
                toast.success('Почта скопирована');
              } catch {
                toast.error('Не удалось скопировать');
              }
            }}
          >
            Скопировать
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

