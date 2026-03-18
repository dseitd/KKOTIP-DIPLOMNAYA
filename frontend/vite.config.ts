import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    // 'localhost' avoids uv_interface_addresses error after reboot; use true for network access
    host: 'localhost',
    port: 5173,
    strictPort: true,
    // Allow public tunnel hosts (Tunnelmole) + local dev
    allowedHosts: ['.tunnelmole.net', 'localhost', '127.0.0.1'],
    hmr: {
      overlay: true,
      clientPort: 5173,
    },
    watch: {
      usePolling: true,
      interval: 200,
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
  build: {
    target: 'es2022',
    sourcemap: false,
    cssMinify: 'lightningcss',
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks: {
          'react-core': ['react', 'react-dom'],
          'react-router': ['react-router'],
          'framer': ['framer-motion'],
          'query': ['@tanstack/react-query'],
          'state': ['zustand'],
          'icons': ['lucide-react'],
        },
      },
    },
  },
});
