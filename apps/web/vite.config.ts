import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { PRODUCT_NAME } from '../../packages/shared/src/brand';

// Weekly paper and offline mode (Z13): emits sw.js with every built file in its precache list, so the app
// opens in airplane mode. A new build gets a new version, and old copies are dropped.
const serviceWorker = {
  name: 'service-worker',
  apply: 'build' as const,
  generateBundle(this: any, _opts: unknown, bundle: Record<string, unknown>) {
    // Fonts: woff2 only (every phone we support reads it); .woff and .ttf copies are fallbacks for old browsers.
    const files = ['/', ...Object.keys(bundle).filter((f) => f !== 'index.html' && !/\.(woff|ttf)$/.test(f)).map((f) => `/${f}`), '/favicon.svg'];
    const version = createHash('sha256').update(files.join('\n')).digest('hex').slice(0, 12);
    const src = readFileSync(new URL('./sw.template.js', import.meta.url), 'utf8')
      .replace('__VERSION__', version)
      .replace('__PRECACHE__', JSON.stringify(files));
    this.emitFile({ type: 'asset', fileName: 'sw.js', source: src });
  },
};

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    // The product name lives in packages/shared/src/brand.ts; index.html uses %PRODUCT_NAME%.
    { name: 'product-name', transformIndexHtml: (html: string) => html.replaceAll('%PRODUCT_NAME%', PRODUCT_NAME) },
    serviceWorker,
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
