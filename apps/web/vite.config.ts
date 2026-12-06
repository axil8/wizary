import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { PRODUCT_NAME } from '../../packages/shared/src/brand';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    // The product name lives in packages/shared/src/brand.ts; index.html uses %PRODUCT_NAME%.
    { name: 'product-name', transformIndexHtml: (html: string) => html.replaceAll('%PRODUCT_NAME%', PRODUCT_NAME) },
  ],
  server: {
    port: 5173,
    // In dev the API Worker runs under `wrangler dev` on 8787; in production both share one origin.
    // In dev the Worker allows this origin through DEV_ORIGINS in apps/api/.dev.vars.
    proxy: { '/api': 'http://localhost:8787' },
  },
  build: { target: 'es2022', sourcemap: false },
  test: { include: ['test/**/*.test.ts'] },
} as any);
