import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    // Отключаем кэш в dev — браузер всегда тянет свежий код
    {
      name: 'no-cache-dev',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          const url = req.url ?? '';
          if (url === '/' || url === '/index.html' || url.includes('.html') || url.startsWith('/src/')) {
            res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
            res.setHeader('Pragma', 'no-cache');
          }
          next();
        });
      },
    },
    // При любом изменении в src/ — полная перезагрузка страницы в браузере (видишь изменения сразу)
    {
      name: 'force-reload-on-change',
      handleHotUpdate({ file, server }) {
        if (file.includes('src/')) {
          server.ws.send({ type: 'full-reload', path: '*' });
        }
      },
    },
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    hmr: {
      overlay: true,
    },
    watch: {
      // Опрос файлов раз в секунду — изменения подхватываются в любом редакторе/ОС
      usePolling: true,
      interval: 1000,
      ignored: ['**/node_modules/**', '**/dist/**'],
    },
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
      '/uploads': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
  optimizeDeps: {
    exclude: [],
  },
  build: {
    target: 'es2022',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router'],
          ui: ['framer-motion', '@tanstack/react-query', 'zustand'],
        },
      },
    },
  },
});
