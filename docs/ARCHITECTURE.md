# Architecture

AnalogJS (Angular 21.2, zoneless) app: file-based routes, SSR with prerendering of the
three locale pages, and Nitro server routes deployed on Cloudflare Workers.

```
index.html                 head script (theme restore before paint), page loader, <app-root>
src/main.ts, main.server.ts bootstrap (browser / server)
src/styles.css             Tailwind v4 + Volt themes + palette overrides + loader CSS
src/app/
  app.ts, app.config.ts    shell (navbar, router outlet, footer, about drawer) and providers
  pages/                   *.page.ts routes: index.page.ts, [...not-found].page.ts
  ui/                      stand-ins for atoms Volt lacks, sheet dragging and the dialogs' shared motion
  shell/                   navbar, footer, about-drawer
  portfolio/               grid, cards, card contents, modal, modal details, social panel, ModalService
  data/                    portfolio.ts (items from translations), types, IndexedDB order store
  i18n/                    Etyma definition + generated typed contract + injectAppI18n()
  theme/                   ThemeService, palette-vars, theme-api client, theme-transition
  seo/                     site origin constants and SeoService (head tags, JSON-LD)
src/server/                Nitro: routes/api/{theme,send-email}, utils/{theme-proxy,contact}
src/assets/projects/       project screenshots imported as URLs
public/                    static files, robots.txt, sitemap.xml, CV pdf
```

## i18n (Etyma + Glossa)

`src/app/i18n/project.ts` declares the Glossa project (`portfolio`, locales `en`/`es`/`uk`,
source `en`). `etymaRemoteContract` generates `etyma.generated.ts` (typed message ids and
params) and `etymaRemoteValidation` checks the remote catalogs while `vite` runs. At
runtime `provideEtyma` loads catalogs over HTTP from Glossa; `provideEtymaAnalog` makes the
URL decide the locale (`/`, `/es`, `/uk`) and writes `<html lang>`, canonical and hreflang
(origin: `SITE_ORIGIN`). Components call `injectAppI18n()` → `t`, `locale`, `locales`,
`setLocale`, `path`. Known catalog gotchas: MessageFormat 2 treats `{name}` as literal, use
`{$name}`.

## Theme

`ThemeService` is the single owner of light/dark and the optional generated palette.
`index.html` restores `portfolio:theme` (localStorage, `{v:2, mode, userSetMode, palette,
vars}`) before paint, setting `data-theme`, the `.dark` class and inline Volt token
overrides. Palettes come from Palette Crafter through the Nitro proxy `/api/theme`
(`THEME_API_BASE_URL`); `palette-vars.ts` maps a palette onto Volt tokens. Toggling uses a
generation counter so out-of-order responses never paint one mode with the other's palette.

## Grid and modal

`PortfolioGrid` renders the bento (`@andersseen/layout` attributes), loads the saved order
from IndexedDB (`portfolio-db`, store `kv`, key `card-order`) and, with a fine pointer on viewports
>= 768px, lets tiles be dragged to reorder with Angular Movement's `moveDrag`. A slot's place and width
depend only on its index, so tiles swap slots through CSS `order` while dragging and the DOM is
reordered on release (moving the dragged node would drop its pointer capture). `moveDrag` owns the
card's transform; the `[data-tile-shift]` wrapper absorbs the jump between slots.
Activating a card calls `ModalService.open(item, rect, opener)`; `PortfolioModal` animates
its shell from the card rect to the resting rect with Angular Movement's `MoveAnimator`
(and back on close). The
phases are `closed → entering → open → exiting`. Modal bodies live in `modal-details.ts`;
the social modal (`social-panel.ts`) holds the cobe globe and the contact form.

`PortfolioModal` and `AboutDrawer` are Volt UI dialogs (Quartz engine). Volt owns focus, Escape, the
backdrop click, the scroll lock and the inert background; `portfolio-modal-panel.ts` and `AboutSheet`
own geometry and motion. Volt removes a closing dialog when the animation on its content ends, or
after 400 ms, so exits start from `onOverlayExit` and last `OVERLAY_EXIT_MS`. `role="dialog"` is on
Volt's full-screen wrapper; the visible surface is `[data-volt-dialog-content]`.

Below 640 px the modal is a bottom sheet, like About. `SheetDrag` (`ui/sheet-drag.ts`) lets the header
pull it down; on release it springs back or calls `VoltDialogRef.close()`, and the exit then leaves
through the bottom (`leave()`) instead of flying to the card.

A tile and its dialog share an icon and an accent (`portfolio/identity.ts`). Tile content is laid out
with container queries (`@xl:` = a two-column slot), because reordering changes a tile's width.

## Server

- `POST /api/send-email` — bounded body, validation, honeypot (`website`), per-visitor rate limit
  (`CONTACT_LIMITER` binding), then one provider chosen by `CONTACT_EMAIL_PROVIDER`: Resend
  (`RESEND_API_KEY`, rollback / unset) or Andersend (production) (`ANDERSEND_API_KEY`, `ANDERSEND_API_URL`,
  `CONTACT_FROM`, stable idempotency key, no fallback). Logic in `src/server/utils/contact.ts`.
- `GET /api/articles` — latest Medium articles (Workers-compatible RSS parsing); `ArticlesService` fetches it in the browser.
- `GET|POST /api/theme` — proxies Palette Crafter (502 JSON on failure).

## SEO

`SeoService` keeps title, description, Open Graph, Twitter and JSON-LD in step with the
locale (prerendered per locale). `public/sitemap.xml` lists the three URLs with hreflang;
`public/_redirects` handles legacy locale redirects and `public/_headers` plus Nitro security middleware apply the CSP (including Glossa). Keep those header sources synchronized.

## Build

`pnpm build` runs Vite with the Analog plugin and the `cloudflare_module` Nitro preset, prerendering
`/`, `/es`, `/uk` and `/404`. Output goes to `dist/analog`, served by the existing Worker with static assets and API-first routing.
