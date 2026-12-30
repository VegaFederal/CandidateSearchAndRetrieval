import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  root: 'src/frontend/sandbox',
  publicDir: '../shared/public',
  plugins: [react(), tailwindcss()],
  build: { outDir: '../../../dist/sandbox', emptyOutDir: true },
});
