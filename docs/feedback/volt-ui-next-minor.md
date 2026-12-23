# Volt UI: findings from a full adoption on Quartz

Written after migrating the portfolio to `@voltui/components/quartz` 1.8.0 with
`@quartz-headless/*` 0.19 (OpenSpec change `volt-ui-adoption`). Everything below was checked in the
published 1.8.0 package or in a browser. Paste the prompt into an agent session **inside the Volt UI
repository**.

What worked without changes: Tabs, Form Field, Label, Input, Textarea, Alert, Dropdown Menu, focus
trap, inert background, Escape and focus return. The Quartz import needed no template changes.

---

## Prompt

You are working in the Volt UI monorepo (`@voltui/components`, both engines). A consumer replaced all
its hand-written atoms with Volt on the Quartz entry and hit the problems below. Follow this repo's
`AGENTS.md` and `SDD.md`: write the spec first, keep both engines at parity
(`contract-exceptions.json`), add tests to the shared contracts, and update docs, the MCP registry
and the agent skills with each change. Keep everything additive unless marked **fix**. Reproduce each
fix with a failing test before changing code. Verify every claim against the current source; if one
is wrong or already solved, say so and skip it.

Deliver in this order, one PR per numbered group.

### 1. Fixes: things that are wrong today

1.1 **fix: overlays do not animate in a consumer app, and transition everything instead.**
`VoltDialogContent`, `VoltDialogOverlay`, `VoltDrawerContent` and `VoltDrawerOverlay` use `animate-in`,
`fade-in-0`, `zoom-in-95`, `slide-in-from-*` and `data-[exit]:animate-out`. Those utilities come from
`tailwindcss-animate`, which only this repo's own apps load (`packages/shared/styles/site.css`).
Neither the package CSS nor the install docs provide it, so consumers get no enter or exit
animation. The leftover bare `duration-200` / `duration-300` then sets `transition-duration` while
`transition-property` keeps its initial value, `all`, so any later style change on the panel animates,
also under `prefers-reduced-motion`.
*Do:* ship the keyframes from the package's own CSS (`tokens.css`), with no plugin, and disable
them there for reduced motion. Do not leave a bare `duration-*` on an element without a
`transition-*` property.
*Accept:* the packed-consumer tests, which must not load the plugin, see a running animation on open
and on close, none under reduced motion, and `transition-property` is not `all`.

1.2 **fix: `color-mix(in oklch, …)` tints neutral palettes.** In `packages/volt/src/themes/tokens.css`:
`--color-card`, `--color-border`, `--color-input`, the three `--scrollbar-*` tokens, `--track` and
`--surface-elevated`. With achromatic colours the hue is undefined and the mix renders with a maroon
cast. *Do:* mix in `oklab`. *Accept:* with a grey-only palette, the computed chroma of each is about 0;
visual baselines of the presets reviewed.

1.3 **fix: a style that was never loaded fails silently.** `themes.css` contains only `volt-sharp`, yet
`provideVoltTheme({ style: 'soft' })` sets `data-style="soft"` and looks accepted. The portfolio went to
production with sharp corners while asking for soft. *Do:* in dev mode, warn when the requested
colour or style has no matching rules, naming the preset file to import; say it in the install docs
and the `volt-ui-styling` and `volt-ui-distribution` skills.

1.4 **fix: `img[voltAvatarImage]` is invisible in server-rendered HTML.** The status starts at `loading`,
so SSR/SSG output clips the image to 1 px until hydration. That hides a logo or an author photo and
can hurt LCP. *Do:* render it visible by default and hide it only on error, or while loading when a
fallback is present. Seen in the Quartz source; check the default engine too.

1.5 **fix: `volt-drawer-close` is a `role="button"` host.** Volt's own guidance asks for real buttons.
*Do:* add `button[voltDrawerClose]` and `button[voltDialogClose]`, usable together with `voltButton`;
keep the element for compatibility.

1.6 **fix: Alert `warning` does not colour its icon**, unlike `info`, `success` and `destructive`.

### 2. Dialog and Drawer

2.1 **Custom and JavaScript exit animations.** To fly a dialog back into the card it came from, the
consumer had to watch `data-exit` with a `MutationObserver`, start its animation within two frames
and finish in 400 ms, the hard timeout in `waitForExit`. *Do:* expose the closing phase on
`VoltDialogRef` (a `state` signal: `opening | open | closing | closed`) plus an output on
`voltDialogRoot`, and accept an async hook (`beforeClose` / `exit: () => Promise<void>`) that Volt
awaits for every dismissal path. Closing twice must stay safe, and the hook must not be able to
leave the page inert: keep a configurable upper bound.

2.2 **Unpositioned content.** Placing the panel ourselves meant undoing
`left-1/2 top-1/2 -translate-* max-w-lg p-card`. *Do:* `placement="center" | "none"` (or `unstyled`)
on `voltDialogContent`.

2.3 **Controlled drawer.** `voltDrawer` needs a trigger. A sheet opened from application state has to put
drawer parts inside `voltDialogRoot`. *Do:* add `ng-template[voltDrawerRoot]` with `[(open)]`, matching
`voltDialogRoot`, or document the combination as supported.

2.4 **Content-sized top and bottom drawers.** They are fixed at `h-[300px]`. *Do:* a `size` input with
`auto` (up to `max-h-[85vh]`) for those sides.

**Drag to dismiss** for the bottom side: follow the pointer from a handle, spring back or close on
release by projected velocity, fade the overlay with the distance, and keep the close button as the
equivalent. The consumer's version is `ui/sheet-drag.ts` with tests in `tests/fluid-ui.spec.ts`. Capture
the pointer on press: a fast mouse flick leaves the handle before its first move event.

2.5 **(Quartz) `role="dialog"` is on a full-screen wrapper**, so consumers cannot bind `aria-busy` on the
dialog, and tests that measure `getByRole('dialog')` get the viewport. *Do:* put the role and ARIA on
the content element as the default engine does, or list the difference in `docs/headless-backends.md`
and provide an `ariaBusy` option.

### 3. Atoms that are missing or too narrow

3.1 **Card.** Variants (`outline` as today, `muted`, `ghost`), `padding` (`none | sm | md`) and an
**interactive card**: `a[voltCard]` / `button[voltCard]` with hover, press and focus ring, plus a
stretched-link pattern for cards that hold more than one link. We wrapped `volt-card` in our own
`<button>` and stretched links with `after:absolute after:inset-0`.

3.2 **Item** (new): a row with `leading`, title, description and `trailing`, also as `a` / `button`.
It was the most repeated hand-written markup on the site.

3.3 **Icon tile** (new): a decorative icon on a tinted rounded square; `variant` = `primary`, `secondary`,
`info`, `success`, `warning`, `muted`; `size` = `sm`, `md`, `lg`. Contrast-checked against every
preset. The consumer keeps a local copy (`app-icon-tile`) until this exists.

3.4 **Badge.** `size` (`sm | md | lg`) and `leading` / `trailing` slots; `secondary` needs to stay visible
on a `muted` surface, where it currently disappears.

3.5 **Input and Textarea.** `leading` / `trailing` slots (icon, unit, button) with correct padding and
focus ring; native `maxlength`, `minlength`, `inputmode` and `pattern`, which today do not reach the
native control; an optional character counter announced politely near the limit.

3.6 **Text link.** `variant="link"` keeps the control's height and padding, so inline links need
`h-auto px-0`. Add `size="inline"`.

3.7 **Tabs.** `size` with a touch size of at least 44 px, `fullWidth`, and a documented sticky list inside
a scrolling dialog.

Also a `segmented` look: a thumb that slides between equal tabs. The active style is a border and a
background on the trigger itself, so the consumer had to remove both and add its own thumb.

3.8 **Headings.** `volt-card-title` and `volt-alert-title` have no heading semantics. Add attribute forms
(`h3[voltCardTitle]`, `h3[voltAlertTitle]`) so the author picks the level.

`volt-card-title` also forces `tracking-tight`; let the theme or the consumer's heading font decide.

3.9 **Skeleton.** Stop the pulse under reduced motion, and raise its contrast on `muted` and `card`.

3.10 **Button `soft` / `muted` variant.** A quiet filled button (`bg-muted`, stronger on hover) for close
buttons, toolbars and secondary links. `ghost` has no fill and `outline` is too loud next to content;
the consumer repeats `ghost` + `bg-muted hover:bg-foreground/12` in nine places.

3.11 **Radius scale of `soft`.** `rounded-xl` is 1.25rem, more than half of a 36 px box, so small
squares become circles. Offer named, nesting radii (surface, cell, control) or cap by size.

3.12 **Affordance and grabber.** Two more decorative atoms the consumer draws by hand: the round arrow that
says a card or row opens (reacts to its group's hover and focus), and the grabber bar of a sheet.

### 4. Agent and docs

4.1 For "inline text link" and "icon in a tinted rounded square", `find_components` returned unrelated
components (Combobox, Search) marked `low`. When everything is `low`, return an explicit "Volt has no
atom for this" and the closest composition instead.

4.2 The `volt-ui` skill describes the library as ng-primitives and `volt-ui-distribution` says
`Quartz 0.17`, while the peer range is `^0.19.0`. Let `npx @voltui/agent --backend=quartz` write the
`@voltui/components/quartz` import into the installed skills.

4.3 Docs for Quartz package mode: one complete install block with the two peers, the theme preset
import and `provideVoltTheme` from the Quartz entry.

### Out of scope

No breaking renames, no new runtime dependencies, no change to the default engine. At the end, report
per item: done, already existed, or rejected and why, with the tests that prove it.

---

## Local workarounds to delete when these ship

| Item | Where in the portfolio |
| --- | --- |
| 1.1 | `transition-none` in `portfolio-modal.ts` and `about-drawer.ts`; `BACKDROP` in `ui/overlay-motion.ts` |
| 1.2 | the re-declared tokens at the top of `src/styles.css` |
| 1.4 | plain `<img>` inside `volt-avatar` in `navbar.ts` |
| 2.1 | `onOverlayExit` in `ui/overlay-motion.ts` |
| 2.2, 2.3, 2.4 | class overrides in `portfolio-modal.ts` and `about-drawer.ts` |
| 3.1, 3.2 | `row` in `card-content.ts`, the `<button>` in `portfolio-card.ts`, stretched links in `modal-details.ts` |
| 2.4 | `ui/sheet-drag.ts`, `ui/gesture.ts` |
| 3.7 | the sliding thumb in `modal-details.ts` |
| 3.10 | `bg-muted hover:bg-foreground/12` on ghost buttons |
| 3.3 | `ui/icon-tile.ts` |
| 3.5 | the overlaid icons and the counter in `social-panel.ts` |
