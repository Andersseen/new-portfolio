<div align="center">

<img src="./public/og-image.png" alt="Andrii Pap — frontend developer portfolio" width="100%" />

<br />

# Andrii Pap · Portfolio

**An iCloud-style bento grid whose cards grow into modals — built with AnalogJS and the author's own Angular libraries.**

<br />

[![CI](https://img.shields.io/github/actions/workflow/status/Andersseen/new-portfolio/cloudflare.yml?branch=main&label=CI&style=flat-square&logo=githubactions&logoColor=white)](https://github.com/Andersseen/new-portfolio/actions/workflows/cloudflare.yml)
[![Angular 21.2](https://img.shields.io/badge/Angular-21.2-DD0031?style=flat-square&logo=angular&logoColor=white)](https://angular.dev)
[![AnalogJS 2.8](https://img.shields.io/badge/AnalogJS-2.8-C3002F?style=flat-square)](https://analogjs.org)
[![Tailwind v4](https://img.shields.io/badge/Tailwind-v4-38BDF8?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-F38020?style=flat-square&logo=cloudflare&logoColor=white)](https://workers.cloudflare.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-8B5CF6.svg?style=flat-square)](#-license)

**[🌐 Live site](https://www.andriipap.dev)** · **[🧭 Architecture](docs/ARCHITECTURE.md)** · **[📍 Project state](docs/STATE.md)** · **[🐛 Report a bug](https://github.com/Andersseen/new-portfolio/issues)**

</div>

---

## 💡 What is this?

The personal site of Andrii Pap, a frontend developer focused on Angular. Each card in the grid is a
piece of work — client projects, open-source libraries, articles, experience, contact — and opens
into a full modal in place, then shrinks back when you close it.

It is also a **dogfooding project**: the interface is built with the author's own libraries, so the
site doubles as their real-world test bed.

| Library                                                              | Used for                               |
| -------------------------------------------------------------------- | -------------------------------------- |
| [Volt UI](https://voltui.dev) (`@voltui/components`)                 | UI components and theme tokens         |
| [Angular Movement](https://www.npmjs.com/package/angular-movement)   | Card-to-modal and drawer motion        |
| [Lumen Icons](https://www.npmjs.com/package/lumen-icons)             | Icons (per-icon subpath imports)       |
| [Etyma](https://www.npmjs.com/package/@etyma/core) + Glossa          | Typed i18n with remote catalogs        |
| [Andersend](https://github.com/Andersseen/andersend)                 | Transactional email for the contact form |
| [Palette Crafter](https://palette-crafter.andersseen.dev)            | Runtime theme palettes                 |

## ✨ Features

|                                |                                                                                       |
| ------------------------------ | ------------------------------------------------------------------------------------- |
| 🧱 **Bento grid**              | Reorder cards on desktop; the order persists in IndexedDB.                            |
| 🪟 **Card-to-modal expansion** | The card itself grows into the dialog and returns to its slot on close.               |
| 🌍 **Three languages**         | English (`/`), Spanish (`/es`) and Ukrainian (`/uk`), with compile-time-checked keys. |
| 🎨 **Theme randomizer**        | Harmonious palettes on demand, in light and dark mode.                                |
| ✉️ **Contact form**            | Honeypot, per-visitor rate limit and delivery through Andersend.                      |
| ♿ **Accessible**              | Keyboard operable, focus trap and restore, ARIA, reduced-motion support.              |
| ⚡ **Fast by default**         | Zoneless Angular, SSR and prerendered pages served as static assets.                  |

## 🧰 Stack

- **Framework:** [AnalogJS](https://analogjs.org) 2.8 + Angular 21.2 (standalone, zoneless, signals, SSR, prerendering), Vite 8
- **Server:** Nitro (`cloudflare_module` preset) on Cloudflare Workers with static assets; API routes in `src/server/routes/api/`
- **Styling:** Tailwind CSS v4 on Volt's CSS variables — no `tailwind.config.js`
- **Drag & reorder:** [Swapy](https://swapy.framer.wiki/)
- **Quality:** TypeScript strict, Vitest, Playwright, [OpenSpec](openspec/) for spec-driven changes

## 🚀 Getting started

**Requirements:** Node.js 22.22+ and pnpm 10+.

```bash
git clone https://github.com/Andersseen/new-portfolio.git
cd new-portfolio
pnpm install
cp .env.example .env   # fill in what you need, see below
pnpm dev               # http://localhost:5173
```

The build loads translations from Glossa, so it needs network access to the catalog service.

## 📜 Scripts

| Command           | What it does                                                         |
| ----------------- | -------------------------------------------------------------------- |
| `pnpm dev`        | Dev server at `localhost:5173`                                       |
| `pnpm build`      | Production build and prerender of `/`, `/es`, `/uk` → `dist/analog` |
| `pnpm check`      | Glossa key-parity check + TypeScript                                 |
| `pnpm check:i18n` | Glossa key-parity check only                                         |
| `pnpm test`       | Vitest unit tests                                                    |
| `pnpm test:e2e`   | Playwright (`PW_CHANNEL=chrome` uses the installed Chrome)           |
| `pnpm cf:preview` | Build and run the Worker locally with Wrangler                       |
| `pnpm cf:deploy`  | Build and deploy the Worker (needs Cloudflare auth)                  |

## 🔐 Configuration

Non-secret runtime settings live in [`wrangler.jsonc`](wrangler.jsonc). Secrets are Worker secrets in
production (`pnpm wrangler secret put <NAME>`) and `.env` locally. Never commit `.env`.

| Name                     | Kind   | Purpose                                                                 |
| ------------------------ | ------ | ----------------------------------------------------------------------- |
| `THEME_API_BASE_URL`     | var    | Palette Crafter base URL, proxied by `/api/theme`                       |
| `CONTACT_EMAIL_PROVIDER` | var    | `andersend` (production) or `resend` (rollback; default when unset)     |
| `ANDERSEND_API_URL`      | var    | Andersend API base URL                                                  |
| `CONTACT_FROM`           | var    | Sender address; must be allowed by Andersend                            |
| `ANDERSEND_API_KEY`      | secret | Andersend sender key                                                    |
| `RESEND_API_KEY`         | secret | Only for the `resend` rollback path                                     |
| `GLOSSA_TOKEN`           | secret | Glossa tooling, only when public catalog delivery is disabled           |

The contact endpoint uses exactly one provider and never falls back to the other. If the selected
provider is not configured it answers with a 500 configuration error.

## 🗂️ Project structure

```text
src/
  app/
    pages/        File-based routes (*.page.ts), localized by withLocalizedRoutes()
    portfolio/    Grid, cards, modal service and the social / contact panel
    data/         Grid content; every label comes from Glossa
    theme/        Light/dark and palette randomization
    shell/, seo/  App shell (navbar, layout) and meta / JSON-LD
    i18n/         Etyma setup and the generated typed contract
  server/
    routes/api/   Nitro handlers: send-email, theme, articles
    utils/        Contact validation and Andersend client, theme proxy
tests/            Playwright specs
openspec/         Current specs and change proposals
docs/             Context, architecture, conventions and project state
```

## ☁️ Deployment

The site runs on the Cloudflare Worker `andriipap-dev` at **www.andriipap.dev** (the apex redirects
to `www`). The [Cloudflare CI and deploy](.github/workflows/cloudflare.yml) workflow validates every
pull request (check, unit tests, build, Wrangler dry run, e2e) and deploys passing commits on `main`
through the `production` environment, followed by a smoke test.

The workflow needs the `production` environment secrets `CLOUDFLARE_ACCOUNT_ID` and
`CLOUDFLARE_API_TOKEN` (a token scoped to Workers for this account). Redirects live in
[`public/_redirects`](public/_redirects) and headers in [`public/_headers`](public/_headers).

Passing pull requests are also deployed to a separate preview Worker, **[andriipap-dev-preview](https://andriipap-dev-preview.andriipap01.workers.dev)**,
through the `Preview` environment, which needs the same two secrets. It is one shared URL (the last
pull request deployed), hidden from search engines, and its contact form cannot send email.

## 🤝 Contributing

This is a personal site, but issues and suggestions are welcome. Changes follow the workflow in
[AGENTS.md](AGENTS.md): branch from `main` as `feature/<name>`, use OpenSpec for non-trivial work,
and make sure `pnpm check`, `pnpm build` and `pnpm test` pass before opening a pull request.

## 📄 License

MIT for the code — feel free to use the structure as inspiration. The personal content, photos, CV
and brand assets are not covered: replace them with your own.
