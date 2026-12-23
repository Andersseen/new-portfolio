## Why

The site presents itself as built with the author's own libraries, but three visual pieces came from
elsewhere (Swapy for reordering, Simple Icons' CDN for logos, raw Web Animations and CSS for some
motion). Angular Movement 1.8 now covers the motion, and Lumen Icons covers every icon.

## What Changes

- Tiles are reordered with Angular Movement's `moveDrag`; Swapy is removed.
- Every icon is a Lumen icon. Lumen has no brand marks except GitHub, so technologies and profiles get
  a glyph for what they are, always next to their written name. The Simple Icons CDN leaves the CSP.
- `angular-movement` 1.7 → 1.8. The theme reveal, the screenshots' fan, the tabs' thumb, the image
  and dialog fades and the palette pulse are played by Angular Movement.
- Tiles give press feedback to Enter and Space too.
- The Stack and Social cells in the tiles are Volt cards.
- `@angular/animations`, which nothing imported, is removed.

## Non-goals

- `cobe` stays: the globe is a 3D model, not something a UI library covers.
- Colour and small arrow changes on hover stay in CSS.
- Atoms Volt does not have yet stay local (`docs/feedback/volt-ui-next-minor.md`).
- No new visible text, so no Glossa keys.

## Impact

- **Code:** `src/app/portfolio/*`, `src/app/ui/*`, `src/app/theme/*`, `src/app/shell/*`, data, CSP.
- **Dependencies:** minus `swapy` and `@angular/animations`; `angular-movement` ^1.8.0.
- **Accessibility:** names are visible wherever a logo used to stand alone.
- **i18n / SEO / server:** none, except the CSP header.
