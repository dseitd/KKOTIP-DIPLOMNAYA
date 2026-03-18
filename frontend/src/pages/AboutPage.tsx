import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { SupportDialog } from '@/components/support/SupportDialog';
import { useSiteStore } from '@/stores/site.store';

export function AboutPage() {
  const siteName = useSiteStore((s) => s.siteName);
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
      className="min-h-screen bg-background text-foreground"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="flex items-end justify-between gap-4 flex-wrap mb-6 sm:mb-10">
          <div>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight font-[family-name:var(--font-display)]">
              О нас
            </h1>
            <div className="mt-3 text-sm sm:text-base text-muted-foreground max-w-3xl space-y-3">
              <p>
                <span className="text-foreground/90 font-semibold">{siteName}</span> — маркетплейс мерча и малотиражной одежды от
                независимых брендов и артистов. Мы собираем дропы, лимитированные коллекции и эксклюзивные позиции в одном месте,
                чтобы покупателю было проще находить “своё”, а бренду — быстрее расти.
              </p>
            </div>
          </div>
        </div>

        {/* Short, user-facing info (no cards) */}
        <div className="max-w-3xl text-sm sm:text-base text-muted-foreground space-y-4">
          <p>
            {siteName} помогает покупателям быстро находить мерч и лимитированные дропы от независимых брендов, а брендам — иметь
            аккуратную витрину и удобный путь до покупки.
          </p>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Если у вас есть вопрос или что-то работает не так — напишите нам через поддержку ниже.
          </p>
        </div>

        {/* Support card pinned at the bottom */}
        <div className="mt-10 sm:mt-14">
          <Card className="rounded-2xl">
            <CardHeader className="flex flex-row items-center justify-between gap-3">
              <CardTitle className="text-base">Поддержка</CardTitle>
              <SupportDialog
                trigger={
                  <Button variant="outline" className="h-9 px-3 rounded-xl">
                    Написать
                  </Button>
                }
              />
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground pt-0">
              Напишите нам, если что-то пошло не так. Сообщение попадёт администратору и появится в админ‑панели.
            </CardContent>
          </Card>
        </div>
      </div>
    </motion.div>
  );
}

