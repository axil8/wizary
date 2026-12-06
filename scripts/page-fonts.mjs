// Copies the two IBM Plex Sans Arabic weights the public question pages use (pages.css) to stable
// names under apps/web/public/fonts/, so the Worker-rendered pages can link them without the Vite hash.
// Runs before the web build; the output folder is git-ignored.
import { copyFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

const require = createRequire(import.meta.url);
const root = join(import.meta.dirname, '..');
const src = join(dirname(require.resolve('@fontsource/ibm-plex-sans-arabic/package.json', { paths: [join(root, 'apps/web')] })), 'files');
const out = join(root, 'apps/web/public/fonts');
mkdirSync(out, { recursive: true });
for (const script of ['arabic', 'latin']) {
  for (const w of [400, 700]) copyFileSync(join(src, `ibm-plex-sans-arabic-${script}-${w}-normal.woff2`), join(out, `plex-${script}-${w}.woff2`));
}
console.log('page fonts copied to apps/web/public/fonts');
