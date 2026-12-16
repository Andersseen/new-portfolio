## Why

Most of the author's work is in the Angular ecosystem, while the portfolio runs
on Astro with four UI runtimes. Rebuilding it on AnalogJS with the author's own
libraries turns the site itself into proof of that work.

## What Changes

- **BREAKING**: replace Astro with AnalogJS (Angular, file-based routing, SSG
  plus H3 server routes). Preact, Lit, React aliases and Astro islands go away.
- UI primitives from `@voltui/components`, motion from `angular-movement`,
  icons from `lumen-icons`.
- i18n through Etyma (`@etyma/core`, `@etyma/angular`, `@etyma/analog`) with
  Glossa remaining the only source of copy.
- **BREAKING**: Ukrainian URL moves from `/ua/` to `/uk/`, with permanent
  redirects.
- The design-system card showcases the Angular ecosystem instead of the Lit
  `<mock-ui-kit>`.
- Rename the GitHub repository (proposed `andriipap.dev`) after cutover.

This deliberately reverses the "multi-framework is a feature" goal recorded in
`docs/CONTEXT.md`; that document, `AGENTS.md`, `docs/ARCHITECTURE.md`,
`docs/CONVENTIONS.md` and `openspec/config.yaml` are rewritten as part of the
change.

## Non-goals

- No redesign of the concept: the iCloud-inspired bento grid and the card that
  expands into a modal stay. Colors and component details may follow Volt UI.
- No hosting move: stays on Vercel.
- No new content, CMS or database.

## Capabilities

### New Capabilities

- `analog-portfolio`: behaviour the site keeps or changes across the migration.

### Modified Capabilities

None. `attribute-driven-layout` keeps applying: `@andersseen/layout` is
framework-agnostic and stays.

## Impact

Affects i18n, accessibility, themes, responsive behaviour and dependencies.
All of `src/`, the build configuration, tests and documentation change. Versions are
the ones all the author's libs support (Analog 2.8, Angular 21.2); Etyma's
`@etyma/analog` 1.1.0 does not yet support Analog 3.
