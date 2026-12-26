import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';
// Preview-only build: everything in one HTML file (no service worker, no manifest).
export default defineConfig({
  plugins: [react(), viteSingleFile()],
  base: './',
  build: { outDir: '../../../tmp-single', emptyOutDir: true, assetsInlineLimit: 100000000 },
});
