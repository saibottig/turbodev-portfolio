// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// GitHub Pages project site by default; override via env for a custom domain,
// e.g. SITE=https://tobiaswoelk.de BASE=/
const site = process.env.SITE ?? 'https://saibottig.github.io';
const base = process.env.BASE ?? '/turbodev-portfolio';

export default defineConfig({
  site,
  base,
  trailingSlash: 'ignore',
  output: 'static',
  i18n: {
    defaultLocale: 'de',
    locales: ['de', 'en'],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  integrations: [
    sitemap({
      i18n: {
        defaultLocale: 'de',
        locales: { de: 'de-DE', en: 'en-US' },
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
