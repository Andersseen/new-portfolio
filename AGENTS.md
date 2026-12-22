# Agent Operating Guide — Andersseen Portfolio

You are working on a personal portfolio built with AnalogJS (Angular). This file is your
entry point. Read it fully before touching code.

## Session bootstrap (do this first, every session)

1. Read [docs/CONTEXT.md](docs/CONTEXT.md) — what this project is and why it exists.
2. Read [docs/STATE.md](docs/STATE.md) — where the project is right now.
3. For any non-trivial task (new feature, refactor, anything touching >2 files),
   follow the OpenSpec workflow in [docs/SDD.md](docs/SDD.md). Create and review
   proposal/spec/design/tasks artifacts before writing implementation code.
4. Before writing code, read [docs/CONVENTIONS.md](docs/CONVENTIONS.md) and the
   relevant sections of [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Project snapshot

- **What:** Personal portfolio (iCloud-style bento grid whose cards expand into modals), live at https://www.andriipap.dev/
- **Stack:** AnalogJS 2.8 + Angular 21.2 (zoneless, SSR, prerendered) + Vite 8 + Nitro (Cloudflare module preset) + Tailwind CSS v4
- **Dogfooding:** the UI is built with the author's own libraries — Volt UI (`@voltui/components/quartz`), Angular Movement (`angular-movement`), Lumen Icons (`lumen-icons`) and Etyma (`@etyma/*`) for i18n. Prefer them over new dependencies.
- **Package manager:** pnpm (Node >= 22.22). Never use npm or yarn.
- **i18n:** `en` (default, `/`), `es` (`/es`), `uk` (`/uk`) — catalogs live in Glossa, typed by Etyma.
- **Tests:** Vitest (unit, `src/**/*.spec.ts`) and Playwright (e2e, `tests/`).

## Commands

| Command                  | What it does                                                    |
| ------------------------ | --------------------------------------------------------------- |
| `pnpm dev`               | Dev server at localhost:5173                                    |
| `pnpm check`             | Glossa key parity check + TypeScript (`tsc -p tsconfig.app.json`) |
| `pnpm check:i18n`        | Key parity check of the Glossa catalogs                         |
| `pnpm build`             | Production build + prerender of `/`, `/es`, `/uk`               |
| `pnpm test`              | Vitest unit tests                                               |
| `pnpm test:e2e`          | Playwright (starts the dev server on 4324; `PW_CHANNEL=chrome` uses installed Chrome) |
| `pnpm openspec:status`   | List active OpenSpec changes                                    |
| `pnpm openspec:validate` | Validate every OpenSpec spec/change                             |

## Hard rules (violating these breaks the build or the site)

1. **Components are standalone Angular, zoneless, `OnPush`, signals-first.** No NgModules,
   no `zone.js`, no React/Preact/Lit. New UI uses Volt UI components, imported **only** from
   `@voltui/components/quartz` (never the default entry, a unit test enforces it), Angular Movement for
   motion and Lumen icons (per-icon subpath imports, e.g. `lumen-icons/sun`; sizes are
   limited to 12/14/16/20/24/32).
2. **Translations live only in Glossa** (project `portfolio`; the site's `uk` is the
   Ukrainian locale and its URL is `/uk`). There are no locale files in the repo. Etyma
   generates the typed contract `src/app/i18n/etyma.generated.ts` from the source catalog
   during `vite` runs, so `i18n.t('some.key')` is a compile error when the key is missing.
   Every new key goes into Glossa for all three locales; `pnpm check:i18n` checks parity.
   The build fails if Glossa is unreachable.
3. **Pages are files:** `src/app/pages/*.page.ts` (default-export component). Routes are
   localized by `withLocalizedRoutes()`; build links with `i18n.path(...)`, never by hand.
4. **API routes** are Nitro/H3 handlers in `src/server/routes/api/` (`name.method.ts`).
   Secrets come from `process.env` (`RESEND_API_KEY`, `ANDERSEND_API_KEY`, `THEME_API_BASE_URL`).
5. **Tailwind v4:** there is NO `tailwind.config.js`. Tokens are Volt's unprefixed CSS
   variables (`--background`, `--surface`, `--primary`, …) mapped in `src/styles.css`.
   Use semantic utilities (`bg-surface`, `text-foreground`, `text-muted-foreground`,
   `border-border`, …), never hardcoded colors — the runtime theme randomizer overrides
   these variables and dark mode is keyed on the `.dark` class (plus `data-theme`).
6. **Never import from `react`/`preact`; never add dependencies without a reason** that
   the dogfooded libraries cannot cover.
7. **Never commit `.env`** (contains `THEME_API_BASE_URL`, `RESEND_API_KEY`, `GLOSSA_TOKEN`).

## Definition of done (check before reporting a task complete)

- [ ] `pnpm check` passes (Glossa parity + TypeScript).
- [ ] `pnpm build` passes.
- [ ] `pnpm test` and the relevant `pnpm test:e2e` specs pass.
- [ ] Verified visually/behaviorally in `pnpm dev` (light and dark if UI changed; all 3 locales if text changed).
- [ ] New UI is keyboard-operable with proper ARIA (project standard).
- [ ] [docs/STATE.md](docs/STATE.md) updated with what changed.
- [ ] Relevant OpenSpec change tasks are complete and validation passes.

## Agent harness (Agentyx)

Project-local Skills and MCP servers are managed by
[Agentyx](https://github.com/Andersseen/agentyx) from `.agentyx.json`. Skills live in
`.claude/skills/` and `.agents/skills/`; MCP servers in `.mcp.json` and
`.codex/config.toml`. Do not hand-edit generated Skills — change `.agentyx.json` and run
`pnpm dlx @agentyx/cli@0.24.0 install`, then commit the updated `.agentyx.lock.json`.
The OpenSpec skills in `.codex/skills/` are separate and not managed by Agentyx.
The `volt-ui*` skills and the `volt-ui` MCP entry come from Volt's own installer: update them with
`pnpm dlx @voltui/agent claude codex --yes`. They describe the default engine, so read their imports as
`@voltui/components/quartz`.
`.claude/skills/apple-fluid-ui/` is hand-written for this repo (adapted from an MIT skill) and is
also not managed by Agentyx: edit it directly.

## Git workflow

- Branch from `main` as `feature/<name>`, merge via PR.
- Commit style: `feat: ...`, `refactor: ...`, `fix: ...` (imperative, lowercase prefix).
- Never commit directly to `main` unless explicitly asked.

## Documentation map

| File                                         | Read when                                        |
| -------------------------------------------- | ------------------------------------------------ |
| [docs/CONTEXT.md](docs/CONTEXT.md)           | Start of session — purpose and goals             |
| [docs/STATE.md](docs/STATE.md)               | Start of session — current status; update at end |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Before modifying any subsystem                   |
| [docs/CONVENTIONS.md](docs/CONVENTIONS.md)   | Before writing any code                          |
| [docs/SDD.md](docs/SDD.md)                   | Before starting a non-trivial task               |
| [openspec/](openspec/)                       | Canonical current specs and change artifacts      |
| [docs/specs/](docs/specs/)                   | Historical pre-OpenSpec change records only       |
