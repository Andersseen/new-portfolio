## 1. Root-cause fixes
- [x] 1.1 Skeleton visible from the first frame; dialog sized to content
- [x] 1.2 Re-declare Volt card/border/input colour tokens without oklch mix
- [x] 1.3 Navbar top marker + scroll restore on locale switch

## 2. Redesign and motion
- [x] 2.1 Contact/social modal redesign (states: focus, invalid, sending, success, error)
- [x] 2.2 Details reveal stagger, image placeholders, height follow, exit to live card rect
- [x] 2.3 Card entrance and open affordance

## 3. Verification
- [x] 3.1 Playwright regressions (`tests/modal.spec.ts`, `tests/navigation.spec.ts`)
- [x] 3.2 Visual pass on the production build (wrangler dev), light/dark, desktop/mobile
- [x] 3.3 `pnpm check`, `pnpm build`, `pnpm test`, `pnpm test:e2e`, `docs/STATE.md`
