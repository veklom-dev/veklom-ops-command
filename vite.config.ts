import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 8500,
    strictPort: true,
    host: '127.0.0.1',
    proxy: {
      '/api/unified': {
        target: 'http://127.0.0.1:8450',
        changeOrigin: true,
      },
    },
  },
  preview: {
    port: 8500,
    strictPort: true,
    host: '127.0.0.1',
  },
});
