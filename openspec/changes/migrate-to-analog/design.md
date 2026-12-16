## Context

Astro 5 site: 3 prerendered locale pages, 404, two API routes, one Preact grid
island with shared-element modals, a few Angular components. `estetica-pm` is an
existing Analog 3 + Angular 22 app by the same author and is the setup
reference.

## Goals / Non-Goals

Goals: visual and behavioural parity, one UI framework, the author's libraries,
no loss of saved theme or grid order. Non-goals: see proposal.

## Decisions

| Topic | Decision | Alternative rejected |
| --- | --- | --- |
| Repository | Same repo, branch `feature/analog-migration`, rename last. Keeps history and the Vercel project. | New repository. |
| Versions | The range every author-owned lib supports, not the newest: Analog 2.8.x + Angular 21.2.x + Vite 8, Node >=22.22, pnpm. Etyma verifies Analog 2.6-2.8 on Angular 21; Volt UI, Angular Movement and Lumen accept 21.2 and 22. Move up when Etyma ships Analog 3 support. | Analog 3 + Angular 22: needs an Etyma rewrite first. |
| Etyma | Use `@etyma/{core,angular,analog}` 1.1.0 as published. Analog 3 support is a separate Etyma task. | Blocking the migration on it. |
| Rendering | Prerender all locale routes; `/api/theme` and `/api/send-email` become H3 routes. Medium and GitHub data stay build-time. | Full SSR. |
| Hosting | Vercel Nitro preset; headers stay in `vercel.json`. | Cloudflare: separate change. |
| i18n | `defineRemoteI18n` with HTTP loaders for Glossa `en`/`es`/`uk` and a generated typed contract (`etymaRemoteContract`, `etymaRemoteValidation` replaces `check:i18n`). | Local JSON files. |
| Locale URLs | `/`, `/es`, `/uk`; 308 from `/ua/*`; trailing-slash policy set once and mirrored in canonical, hreflang and sitemap. | Path alias for `ua`: not found in `@etyma/analog`. |
| Volt UI | Package mode, used for buttons, badges, tabs, inputs, cards and dialog parts wherever it has them. Map Volt color tokens onto the portfolio's semantic tokens so the theme randomizer drives both. | Copy-and-own: not needed yet. |
| Motion | `angular-movement` drives all motion, including the card-to-modal expansion (`moveLayout`, experimental, with the FLIP approach as fallback if it cannot reach parity). The point is dogfooding. | Porting the hand-written FLIP code untouched. |
| Icons | `lumen-icons/<name>` subpaths. Brand marks it lacks (e.g. LinkedIn, Medium) become local SVG components. | Keeping lucide. |
| Kept as-is | Swapy, cobe, idb, theme-controller and theme-transition scripts, `@andersseen/layout`, Tailwind v4. | |
| Removed | Preact, Nanostores, Lit, `@andersseen/{web-components,icon,motion}`, lucide, `motion`, React aliases. | |

Every new component is a standalone, OnPush, signal-based Angular component.
Modal state moves from Nanostores to an injectable signal store with the same
phases (`closed`, `entering`, `open`, `exiting`).

## Contracts to preserve

- `localStorage` key `portfolio:theme` and the synchronous head script that
  restores it (moves to `index.html`).
- IndexedDB grid order: same database, store and item ids.
- Modal focus entry, trap, Escape and restoration.
- Analytics (Vercel and Umami) and JSON-LD.

## Risks / Trade-offs

- Hydration versus Swapy DOM mutation and canvas/WebGL → initialise in
  `afterNextRender`.
- Glossa unreachable breaks the build (as today) → keep retries.
- Client locale switch fetches Glossa → add it to CSP `connect-src`.
- MessageFormat 2 reads `{name}` as a literal, not a variable →
  `a11y.currentLanguage` needs `{$name}`; add it under a new key so the live
  Astro site keeps working until cutover.
- Larger client bundle than Astro islands → set a Lighthouse budget equal to
  today's local scores (Performance 93, Accessibility 100).

## Migration Plan

Build on the branch, verify on a Vercel preview, merge, then rename the
repository and update the local remote and links. Rollback: revert the merge or
promote the previous Vercel deployment; `main` is untouched until merge.

## Open Questions

- Repository name: `andriipap.dev` proposed (`portfolio` is already taken).
- Canonical host: config says `andriipap.dev`, which redirects to
  `www.andriipap.dev`; `AGENTS.md` still says `andersseen.dev`, which now serves
  the blog.
