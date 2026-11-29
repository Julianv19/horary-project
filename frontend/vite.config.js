import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// El frontend (SPA) se sirve en :5173 y delega /api al backend Express (:3000),
// así las cookies de sesión funcionan en mismo origen (sin CORS).
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': { target: 'http://localhost:3000', changeOrigin: true },
    },
  },
});
