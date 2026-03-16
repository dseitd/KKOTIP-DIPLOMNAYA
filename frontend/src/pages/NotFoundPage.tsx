import { motion } from 'framer-motion';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';

export function NotFoundPage() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center px-6"
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.5 }}
        className="text-center"
      >
        <h1
          className="text-8xl md:text-9xl font-black text-primary"
          style={{ textShadow: '0 0 80px rgba(229,255,27,0.5)' }}
        >
          404
        </h1>
        <p className="text-xl text-muted-foreground mt-4">
          Страница не найдена
        </p>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-10"
        >
          <Button asChild size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold">
            <Link to="/">На главную</Link>
          </Button>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
