## Why

The first polish pass (#25) was not verified in a production build and the deployed site still
showed: modals with an empty body for seconds (the skeleton was invisible), a maroon tint on
Volt cards and hairlines, fixed-height modals with large empty areas, a plain contact form and
a navbar that went transparent over scrolled content when the language menu opened.

## What Changes

- The modal body shows its skeleton from the first frame; the dialog is sized to its content
  and follows it when the details replace the skeleton.
- Volt's `card`, `border` and `input` colour tokens are re-declared without the oklch mix that
  produced the maroon tint.
- The contact/social modal is redesigned (globe kept): labelled link pills, icon fields,
  sending/success/error states.
- The navbar derives its state from a top-of-page marker (IntersectionObserver) instead of
  `scrollY`, and a language switch keeps the reader's scroll position.
- Motion: details rise in with a stagger, images fade in over a placeholder, the dialog eases to
  its content height, the exit flies to the card's current position, cards enter on scroll and
  show an open affordance.
- Playwright regressions for all of the above.

## Impact

`src/app/portfolio/*`, `src/app/shell/navbar.ts`, `src/styles.css`, `tests/*`. No new
dependencies, no i18n keys, no server or deploy changes.
