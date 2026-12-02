import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': path.resolve(import.meta.dirname, 'src') },
  },
  server: {
    // Same-origin /api in dev, mirroring the Vercel rewrite in production,
    // so the httpOnly auth cookie is always first-party.
    proxy: { '/api': 'http://localhost:4000' },
  },
});
