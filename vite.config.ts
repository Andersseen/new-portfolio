import analog from '@analogjs/platform';
import { etymaRemoteContract, etymaRemoteValidation } from '@etyma/tooling/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vitest/config';

import { catalogUrl, I18N_PROJECT } from './src/app/i18n/project';

export default defineConfig(({ mode }) => ({
  build: { target: ['es2022'] },
  resolve: { mainFields: ['module'] },
  // Lazy chunks are scanned too. Otherwise a cold dev server (CI) finds their dependencies on the
  // first visit and reloads the page in the middle of a test.
  optimizeDeps: { entries: ['src/main.ts', 'src/app/**/*.ts', '!src/**/*.spec.ts'] },
  plugins: [
    ...(mode === 'test'
      ? []
      : [
          etymaRemoteContract({
            source: catalogUrl(I18N_PROJECT.sourceLocale),
            output: 'src/app/i18n/etyma.generated.ts',
          }),
          etymaRemoteValidation({
            remote: I18N_PROJECT.remote,
            locales: I18N_PROJECT.locales,
            sourceLocale: I18N_PROJECT.sourceLocale,
          }),
        ]),
    tailwindcss(),
    analog({
      ssr: true,
      nitro: { preset: 'cloudflare_module' },
      // The whole site is static: one HTML file per locale, built once.
      prerender: { routes: ['/', '/es', '/uk', '/404'] },
    }),
  ],
  test: {
    globals: true,
    environment: 'jsdom',
    include: ['src/**/*.spec.ts'],
    reporters: ['default'],
  },
}));
