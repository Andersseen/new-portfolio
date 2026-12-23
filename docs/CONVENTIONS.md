# Conventions & Best Practices

"MUST" rules break the build or the site if violated; "SHOULD" rules keep the codebase
consistent.

## Components

- Standalone, `ChangeDetectionStrategy.OnPush`, zoneless-safe (signals, `computed`,
  `effect`; no reliance on zone.js).
- `input()`, `output()`, `viewChild()` and `inject()` — no decorators for those, no
  constructor injection. Control flow with `@if/@for/@switch`.
- Every atom Volt UI has (card, tabs, badge, button and link, field, alert, dialog, drawer…) is
  Volt's, imported from `@voltui/components/quartz` and adjusted through `class`. If Volt lacks it,
  keep one stand-in in `src/app/ui/` and add it to `docs/feedback/volt-ui-next-minor.md`.
- Links and buttons are native elements with `voltButton`. Dialogs are `voltDialogRoot`; do not write
  focus traps, Escape handlers or scroll locks. Animate their exit with `onOverlayExit`
  (`src/app/ui/overlay-motion.ts`), within 400 ms.
- Motion comes from Angular Movement (`MoveAnimator` or
  the `move*` directives, which already respect `prefers-reduced-motion` — when animating
  with `MoveAnimator`, commit the end state yourself because a skipped animation does not);
  icons from Lumen (`lumen-icons/<name>`, one import per icon).
- Volt's `volt-button` takes its accessible name from the `aria-label` alias: bind
  `[aria-label]="…"`, not `[ariaLabel]`.
- Browser-only work (IndexedDB, `matchMedia`, `window`) is guarded with
  `isPlatformBrowser`; `afterNextRender` also runs during SSR in this setup.
- Tile and modal strings come from `getPortfolioItems(tr)` in `src/app/data/portfolio.ts`;
  never hardcode display text in components.

## TypeScript

- `strict`, `noPropertyAccessFromIndexSignature`, `noImplicitOverride`. Keep new code
  `any`-free; narrow `PortfolioItem.details` in the view that consumes it.
- Import via `@/` (→ `src/app/`) or short relative paths. Types live next to their owner.

## Styling

- Tailwind v4 utilities with **semantic tokens only**: `bg-background` (page),
  `bg-surface` (tiles and dialogs), `bg-muted`, `text-foreground`, `text-muted-foreground`,
  `text-primary`, `border-border`, `text-danger`, …
- MUST NOT hardcode colors in components — the theme randomizer rewrites the variables.
- Palette overrides live in `src/styles.css` under `:root[data-theme='…'][data-color]`
  (specificity must beat Volt's presets). Keep text/background pairs at WCAG AA — the
  Playwright a11y audit checks contrast in both themes.
- Radii: `rounded-(--radius-tile)`, `-(--radius-cell)`, `-(--radius-icon)`, nested in that order.
  Write them in this form: Volt's class merge recognises it and drops its own radius.
- Inside a tile use container variants (`@xl:`), never viewport ones: a tile can be in any slot.
- Every icon is Lumen's; no icon CDNs. Lumen has no brand marks except GitHub, so a technology or a
  profile gets a glyph for what it is, always next to its written name. Icons named
  in data go through `app-glyph`.
- Tighten tracking only on Outfit at `text-3xl` and up; smaller, its word spaces close.
- Fonts: Inter (`font-sans`), Outfit (`font-heading`) via @fontsource in `styles.css`.

## i18n (applies to every user-visible string)

1. Add the key in Glossa (project `portfolio`) for `en` first, via the `glossa` MCP server
   or the Glossa UI.
2. Add the SAME key for `es` and `uk` with real translations.
3. Run `pnpm check:i18n`; `vite` regenerates the typed contract.
4. Use `i18n.t('portfolio.section.key')`; key naming is dot-nested, camelCase leaves.

## Accessibility (non-negotiable)

- Everything is keyboard-operable with visible focus; use native elements first.
- Dialogs: `role="dialog"`, `aria-modal`, `aria-labelledby`, focus moves in, is trapped,
  Escape closes, focus returns to the opener, body scroll is locked while open.
- Icon-only controls have an accessible name; decorative icons are `aria-hidden`.
- Respect `prefers-reduced-motion`.

## Testing

- Unit tests (`*.spec.ts` next to the code) for pure logic; Vitest runs through the Analog
  plugin, so keep logic that needs no Angular in plain files (see `palette-vars.ts`).
- Playwright specs in `tests/` cover critical flows; use `data-testid` and roles.

## Git

`feat:`, `fix:`, `refactor:`, `docs:` prefixes, imperative and lowercase; feature branches
off `main`, merged via PR; never commit `.env`.
