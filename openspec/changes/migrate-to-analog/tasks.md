## 1. Prerequisites
- [x] 1.1 Decide versions: Analog 2.8 + Angular 21.2 (Analog 3 support in `@etyma/analog` is a separate Etyma task: it imports the removed `routes` export)
- [ ] 1.2 Add the MessageFormat 2 and ecosystem-showcase keys to Glossa (en, es, uk)
- [ ] 1.3 Record a parity baseline: screenshots per theme/locale, Lighthouse scores

## 2. Scaffold
- [x] 2.1 Branch; add Analog 2.8, Angular 21.2, Vite 8, Tailwind v4, Vercel preset
- [x] 2.2 Port global styles, tokens, fonts, head script, `index.html`
- [x] 2.3 Wire Etyma with the Glossa loaders and contract; locale routes
- [x] 2.4 Port `/api/send-email` to H3 (`/api/theme` done)

## 3. Shell
- [x] 3.1 Layout, footer, about drawer, loader, 404 (navbar, language selector with Volt dropdown, Lumen icons)
- [x] 3.2 SEO (origin `https://www.andriipap.dev`; open question: confirm canonical host): meta, canonical, hreflang, JSON-LD, sitemap, `/ua/*` redirect
- [x] 3.3 Theme toggle and randomizer (`ThemeService`, Volt tokens, `/api/theme` H3 proxy; verified in browser: toggle, randomize, persistence across reload, `v: 2` storage)

## 4. Grid and modals
- [x] 4.1 Cards and grid with Swapy and saved order
- [x] 4.2 Modal store and card-to-modal morph with focus management
- [x] 4.3 Projects, stack, services, articles, community and GitHub details
- [x] 4.4 Social modal: globe and contact form
- [x] 4.5 Ecosystem showcase card with Volt UI

## 5. Libraries polish
- [ ] 5.1 Map Volt tokens; check randomized palettes for contrast
- [ ] 5.2 Replace all icons with `lumen-icons`
- [ ] 5.3 Apply `angular-movement`; spike `moveLayout` for the morph

## 6. Cleanup and verification
- [x] 6.1 Delete Astro, Preact, Lit code and unused dependencies
- [x] 6.2 Port Playwright and Vitest tests; CSP update (glossa in connect-src done; e2e green locally with Chrome)
- [x] 6.3 Rewrite AGENTS.md, docs and `openspec/config.yaml`
- [ ] 6.4 `pnpm check`, `pnpm build`, `pnpm test:e2e`, `pnpm openspec:validate`, manual theme/locale/keyboard pass on a preview
- [x] 6.5 Update `docs/STATE.md`

## 7. Cutover
- [ ] 7.1 Merge; verify production
- [ ] 7.2 Rename the repository; update remote, package name and links
