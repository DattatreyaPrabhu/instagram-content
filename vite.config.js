import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

const r = (p) => fileURLToPath(new URL(p, import.meta.url));

// The Studio app lives in 07-creative-studio/ but reads brand, strategy, templates
// and media straight from the other numbered folders. It builds into dist/studio/;
// scripts/build-site.mjs then puts the website (index.html, assets/) at dist/.
export const alias = {
  '@brand': r('./01-brand-identity'),
  '@media': r('./02-media-library'),
  '@strategy': r('./03-content-strategy'),
  '@templates': r('./05-design-templates'),
  '@calendar': r('./06-content-calendar'),
};

export default defineConfig({
  root: r('./07-creative-studio'),
  base: './',
  envDir: r('.'),
  resolve: { alias },
  server: { port: Number(process.env.STUDIO_PORT) || 5173, fs: { allow: [r('.')] } },
  preview: { port: 4173 },
  build: { outDir: r('./dist/studio'), emptyOutDir: true, target: 'es2022', assetsInlineLimit: 0, chunkSizeWarningLimit: 900 },
});
