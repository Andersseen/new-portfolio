## Why

The site presents itself as built with Volt UI, but only its buttons, badge, skeleton and language
menu were. Cards, tabs, chips, fields, alerts, separators, both dialogs and most links were
hand-written `div`s with Tailwind classes. That duplicates Volt, drifts from its theme, ships weaker
keyboard behaviour (the community tabs had no arrow keys and no `aria-controls`) and hides what
Volt is missing.

## What Changes

- Every atom that Volt owns is rendered by Volt: Card, Tabs, Badge, Button (also as a link), Form
  Field, Label, Input, Textarea, Alert, Separator, Avatar, Dialog and Drawer.
- Volt moves from 1.6 to 1.8 and from its default ng-primitives engine to its **Quartz** backend
  (`@voltui/components/quartz`). The two entry points are never mixed.
- Both hand-written dialogs drop their own focus trap, Escape handling, scroll lock and focus
  restore; Volt owns them. The card-to-modal flight stays, driven by Angular Movement.
- Volt's agent skills and MCP server are installed for Claude and Codex.
- What Volt could not do is written up as a ready-to-run prompt in `docs/feedback/`.

## Non-goals

- No visual redesign: that is the next change.
- No edits to the Volt UI repository.
- No new visible text, so no Glossa keys.

## Impact

- **Code:** `src/app/portfolio/*`, `src/app/shell/*`, the 404 page, `src/app/app.config.ts`, `tests/*`.
- **Dependencies:** `@voltui/components` ^1.8.0, `@quartz-headless/{core,primitives}` ^0.19.0 (both
  were already listed at 0.17 but unused).
- **Accessibility:** arrow keys on tabs, inert background behind dialogs, wired field errors.
- **Themes / responsive:** same tokens in light and dark; phones keep the bottom sheet.
- **i18n / SEO / server:** none.
