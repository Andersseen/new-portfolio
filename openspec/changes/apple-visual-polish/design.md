## Decisions

1. **Shared identity.** `src/app/portfolio/identity.ts` maps each tile type to an accent and
   `app-type-icon` draws it. The tile and the dialog header both use it, in the same corner.
2. **Tiles respond to their slot, not the viewport.** Dragging puts any tile in a one- or two-column
   slot, so each tile is an `@container` and its content uses `@lg:` variants.
3. **The whole tile is the affordance.** A corner arrow is always visible, so touch users see it and
   tiles without a text link are no longer different. The text links are removed.
4. **Radii nest.** `--radius-tile` / `-cell` / `-icon` in `styles.css`, applied as
   `rounded-(--radius-cell)`: Volt's class merge recognises that form and drops its own radius.
5. **Sheet drag is a small class, `SheetDrag` (`src/app/ui/sheet-drag.ts`).** Angular Movement's
   `moveDrag` is experimental and drops the release velocity. Pure maths (projection, rubber band,
   velocity over the last 100 ms) lives in `gesture.ts` with unit tests. The handle is the sheet's
   header, so the body keeps native scrolling. `MoveAnimator.set()` follows the pointer; a critically
   damped spring returns it.
6. **A dragged sheet leaves through the bottom**, carrying the flick's speed; its tile is shown again
   at once. Every other close still flies back to the tile.
7. **Volt still owns closing.** The drag only calls `VoltDialogRef.close()`; the exit starts from
   `onOverlayExit` and stays within `OVERLAY_EXIT_MS`.
8. **Brand logos** go through `app-brand-icon` (`src/app/ui`): brand colour from the CDN, or a
   `currentColor` mask for logos that are nearly black. Lumen has no brand marks beyond GitHub.
9. **Segmented control.** Volt's tabs keep state, roles and keys; a decorative thumb slides behind
   them with a CSS transition, because the three tabs have equal width.

## Risks / rollback

- Fixed 320 px rows with richer content can clip in long locales: check `uk` and `es` at 768, 1024
  and 1280 px.
- Contrast under generated palettes: only existing token pairs are used; the a11y audit covers it.
- Rollback is reverting the change; no data or API is touched.
