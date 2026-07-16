# Tobias Woelk — Portfolio

Bilingual (DE/EN) portfolio website for Tobias Woelk, Senior Software Engineer / Technical Lead / IT Consultant. Built with [Astro](https://astro.build), Tailwind CSS 4, and Three.js.

## Features

- 🇩🇪/🇬🇧 JSON-based i18n — German at `/`, English at `/en/`, with `hreflang` alternates and a page-preserving language toggle
- 🌗 Dark engineering aesthetic with light mode (system preference + manual toggle)
- 🕸️ Decorative Three.js particle-network hero (respects `prefers-reduced-motion`, degrades gracefully without WebGL)
- 🗂️ Chronological project timeline; each project has a subpage with a Three.js visualization scaffold (project-specific scenes TBD)
- ♿ Accessibility: skip link, semantic landmarks, keyboard focus styles, ARIA labels
- 🔍 SEO: canonical URLs, Open Graph, JSON-LD Person schema, sitemap, robots.txt
- ⚡ Fully static output, self-hosted fonts, no external requests at runtime

## Development

```bash
pnpm install
pnpm dev        # http://localhost:4321/turbodev-portfolio
pnpm build      # static build into dist/
pnpm preview    # preview the production build
pnpm check      # astro type check
```

## Content

- Copy/translations: `src/i18n/de.json`, `src/i18n/en.json`
- Project/experience data: `src/data/projects.ts`
- Per-project Three.js scenes: register builders in `src/scripts/project-scene.ts` (`sceneBuilders`)
- Legal placeholders: `src/components/LegalPage.astro` — complete all `[TODO]` fields before go-live
- Contact email: `src/components/Contact.astro`

## Deployment (GitHub Pages)

Pushes to `main` deploy automatically via `.github/workflows/deploy.yml`.

One-time setup: in the repository settings, set **Settings → Pages → Source** to **GitHub Actions**.

The site is built for `https://saibottig.github.io/turbodev-portfolio`. For a custom domain, set the
`SITE` and `BASE` environment variables at build time (see `astro.config.mjs`), e.g.
`SITE=https://example.com BASE=/ pnpm build`.
