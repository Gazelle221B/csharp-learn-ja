import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const rootDir = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  root: resolve(rootDir, 'src/viz/unity/dev'),
  base: './',
  build: {
    outDir: resolve(rootDir, 'dist/viz-unity-dev'),
    emptyOutDir: true,
  },
  server: {
    port: 4173,
    strictPort: false,
  },
});
