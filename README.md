# Andersseen Portfolio

Personal frontend portfolio built with AnalogJS (Angular). An iCloud-inspired bento grid whose cards expand into modals, showcasing client work, open-source projects, articles and the author's own Angular ecosystem.

Live site: [www.andriipap.dev](https://www.andriipap.dev/)

## Stack

- **Framework:** [AnalogJS](https://analogjs.org/) 2.8 + Angular 21.2 (zoneless, SSR, prerendered), Vite 8, Nitro on Cloudflare Workers
- **UI:** [Volt UI](https://www.npmjs.com/package/@voltui/components) components, [Angular Movement](https://www.npmjs.com/package/angular-movement) animations, [Lumen Icons](https://www.npmjs.com/package/lumen-icons)
- **i18n:** [Etyma](https://www.npmjs.com/package/@etyma/core) with catalogs served by Glossa (`/`, `/es`, `/uk`)
- **Styling:** Tailwind CSS v4 on Volt's CSS variables, with a runtime palette generator
- **Drag & reorder:** [Swapy](https://swapy.framer.wiki/) with IndexedDB persistence
- **Tests:** Vitest and Playwright

## Features

- **Interactive bento grid** — cards can be reordered on desktop and persist their order in IndexedDB.
- **Card-to-modal expansion** — the card itself grows into the dialog and shrinks back on close.
- **i18n** — English, Spanish and Ukrainian from Glossa, with typed message ids.
- **Theme randomizer** — harmonious palettes from a Palette Crafter proxy, with light/dark support.
- **Contact form and globe** — social modal with a cobe globe and an email endpoint (Andersend).
- **Accessible interactions** — keyboard operable, focus trapping and restoration, ARIA, reduced motion.

## Requirements

- Node.js 22.22+
- pnpm 10+

## Installation

```bash
pnpm install
```

## Available scripts

| Command            | Action                                              |
| :----------------- | :-------------------------------------------------- |
| `pnpm dev`         | Start the dev server at `localhost:5173`            |
| `pnpm build`       | Build and prerender; output in `dist/analog`     |
| `pnpm check:i18n`  | Validate that the Glossa catalogs have the same keys |
| `pnpm check`       | i18n validation + TypeScript check                  |
| `pnpm test`        | Vitest unit tests                                   |
| `pnpm test:e2e`    | Playwright (`PW_CHANNEL=chrome` uses installed Chrome) |

## Environment variables

Create a `.env` file at the project root with the variables you need:

### Theme API (required for theme randomizer)

```bash
THEME_API_BASE_URL=https://palette-crafter.andersseen.dev
```

`THEME_API_BASE_URL` is used server-side by the Nitro proxy at `/api/theme`; the browser only calls the same-origin endpoint.

### Email endpoint (optional)

The contact email endpoint at `/api/send-email` sends through one provider, chosen by
`CONTACT_EMAIL_PROVIDER` (a var in `wrangler.jsonc`):

- `andersend` (production; [Andersend](https://github.com/Andersseen/andersend), the author's own
  email API): needs the secret `ANDERSEND_API_KEY` plus the vars `ANDERSEND_API_URL` and
  `CONTACT_FROM` (must be in Andersend's `ALLOWED_SENDERS`). Set the secret with
  `pnpm wrangler secret put ANDERSEND_API_KEY`.
- `resend` (rollback, and the value when the var is unset, e.g. locally): needs `RESEND_API_KEY`.

Locally, put the secrets in `.env`. If the chosen provider is not configured, the endpoint
returns a 500 configuration error. There is never a fallback from one provider to the other.

## Validation

Before deploying, run the quality commands:

```bash
pnpm run check
pnpm run build
```

`pnpm run check` runs the Glossa key-parity check and the TypeScript check. Also run `pnpm test` and, for UI changes, `pnpm test:e2e`.

## Architecture notes

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the full picture. In short:

- `src/app/data/portfolio.ts` defines the grid data and takes a translate function, so every label comes from Glossa.
- `src/app/portfolio/` holds the grid, cards, modal (`ModalService` + Angular Movement) and the social panel.
- `src/app/theme/` handles light/dark and palette randomization; `src/server/` has the Nitro routes `/api/theme` and `/api/send-email`.

## Deploy

The existing Cloudflare Worker is `andriipap-dev`. Run `pnpm cf:preview` locally or `pnpm cf:deploy` for an authenticated manual deployment. GitHub Actions validates pull requests and deploys passing main commits through the `production` environment; a main-branch manual dispatch is also supported.

Configure the GitHub Actions secrets `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` (prefer production environment secrets). Create the token from the existing Worker's Settings > Builds > API token for external CI/CD, scoped to this Worker only. Never commit or log the token.

Runtime theme configuration comes from `wrangler.jsonc`; configure optional contact credentials as Worker secrets. During migration, preserve the existing Vercel configuration as rollback until Cloudflare CI and the canonical domain are verified. See the [migration plan](openspec/changes/cloudflare-production-deploy/design.md).

## License

MIT — feel free to use the structure as inspiration, but replace the personal content and brand assets with your own.
