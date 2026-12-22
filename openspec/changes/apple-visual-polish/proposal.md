## Why

The grid and its card-to-modal expansion work, but the visual layer undersells them. On the live
site today:

- Community, Social, Stack and Services tiles are mostly empty; no tile shows any actual work.
- The `soft` preset's radius scale turns 36 px icon squares and list rows into circles and pills.
- In light mode tiles (0.97) barely separate from the page (0.95).
- Near-black brand logos (Angular, Medium, Next.js, Nx, Express) disappear in dark mode.
- Every modal is the same stack of equally weighted bordered boxes, unrelated to its tile.
- Bottom sheets (phone modals, About) cannot be dragged away, which touch users expect.

## What Changes

- **One idea: a tile is an app's widget, the modal is that app opened.** Both share the same icon,
  accent and heading face, so the expansion reads as one object.
- Tiles show their content: project screenshots, an app-icon grid, brand logos, a lead article.
  They adapt to the slot they are dragged into (container queries).
- Modals get hierarchy: a featured project over a gallery, inset grouped lists, a sliding
  segmented control, a header whose hairline appears only once content scrolls under it.
- Bottom sheets follow the finger and are dismissed by a flick or a long drag.
- Calmer chrome: quiet navbar controls, stronger page/tile separation, nested radii.
- Theme-safe brand glyphs.

## Non-goals

- No change to the grid model, reordering, routes, server, SEO or locales.
- No new visible text: numbers and existing Glossa keys only.
- No new dependencies and no edits to Volt UI, Angular Movement or Lumen.

## Impact

- **Code:** `src/app/portfolio/*`, `src/app/shell/*`, `src/app/ui/*`, `src/app/data/portfolio*.ts`,
  `src/styles.css`, `index.html` (loader mirrors the grid), `tests/*`.
- **Dependencies:** none.
- **Accessibility:** the drag has equivalents (close button, Escape, backdrop); reduced motion,
  reduced transparency and more contrast are honoured.
- **i18n:** the tiles' text links ("Featured Work →", …) go away; their keys stay in Glossa, unused.
