# Project Context

## What this is

The personal portfolio of **Andrii Pap (Andersseen)**, a frontend developer.
Live at **https://www.andriipap.dev/**. It presents client work, open-source
projects, technical articles (Medium), services, tech stack and a design-system
ecosystem — all inside a single-page **interactive bento grid**.

## Why it exists

1. **Professional showcase** — the primary channel for potential clients and
   employers to evaluate Andrii's work. Quality bar is high: this site *is* the
   proof of skill.
2. **Dogfooding** — the site is built with Andrii's own Angular ecosystem, so it is
   the first real consumer of every release: Volt UI (`@voltui/components`),
   Angular Movement (`angular-movement`), Lumen Icons (`lumen-icons`) and Etyma
   (`@etyma/*`) for i18n. The stack versions are the ones those libraries support
   (Analog 2.8, Angular 21.2), not necessarily the latest.
3. **Design-system showcase** — the design card presents the ecosystem packages;
   `@andersseen/layout` still provides attribute-driven layout.

## What it wants to achieve (goals, in priority order)

1. **Impress on first load** — smooth shared-element modal transitions,
   drag-and-drop grid reordering, dynamic theme randomization. Interactions
   must feel polished; janky animation is worse than no animation.
2. **Performance** — the three locale pages are prerendered; heavy libs (cobe) are
   dynamically imported; server endpoints only where needed.
3. **Accessibility** — cards and modals are keyboard-operable with focus
   management and ARIA. Every new interactive element must keep this bar.
4. **Multilingual reach** — full content parity in English, Spanish, Ukrainian.
5. **Personal brand consistency** — the theme system (oklab palettes from the
   Palette Crafter API, another of Andrii's projects) plus Inter/Outfit fonts.

## Non-goals

- No CMS, no database, no auth. Content is code (`src/app/data/portfolio.ts`); copy lives in Glossa.
- No SEO-driven blog inside this repo — articles live on Medium and the blog at andersseen.dev; this site links out.
- No other UI framework: no React/Preact/Lit.

## Key external services

| Service                 | Role                                              | Config                                     |
| ----------------------- | ------------------------------------------------- | ------------------------------------------ |
| Cloudflare Workers      | Static assets + API routes                        | Nitro `cloudflare_module` preset; Wrangler      |
| Palette Crafter API     | Generates harmonious color palettes for the theme randomizer (also Andrii's project) | `THEME_API_BASE_URL`, proxied via `/api/theme` |
| Resend / Andersend      | Contact email sending (`CONTACT_EMAIL_PROVIDER`)  | `RESEND_API_KEY` or `ANDERSEND_API_KEY`, used by `/api/send-email` |
| Medium RSS              | Latest articles, fetched at render time           | Feed of `@andriipap`                       |
| GitHub API              | README/activity data for the community card       | Public, unauthenticated                    |
| Glossa                  | Single source of all translations (also Andrii's project), loaded at build/render time | `src/app/i18n/project.ts` (Etyma loads the public catalogs; `GLOSSA_TOKEN` for tooling) |

## The one-paragraph mental model

An Analog page renders a bento `PortfolioGrid` whose items come from
`src/app/data/portfolio.ts`, translated through Etyma (catalogs in Glossa). On
desktop the grid is drag-reorderable (Angular Movement) with the order persisted in IndexedDB.
Activating a card opens a modal that is the card itself expanding (Angular Movement
animating the shell between the card rect and the dialog rect), driven by a signal
state machine in `ModalService`. Theming is Volt UI's CSS variables, which a
client-side randomizer can overwrite at runtime with palettes fetched from the
Palette Crafter API (persisted in localStorage, dark/light aware).
