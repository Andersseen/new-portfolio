## Decisions

1. **Slots are fixed, tiles move.** A slot's place and width depend only on its index. While dragging,
   tiles change slot through CSS `order`; the DOM is reordered on release. Moving the dragged node
   earlier would release its pointer capture and cancel the gesture.
2. **Two layers per tile.** `moveDrag` owns the card's transform. The wrapper around it holds the offset
   that keeps the card under the pointer when its slot changes, and springs to zero with the same
   spring as the release. The displaced tile uses its wrapper the same way.
3. **Only for a fine pointer at 768 px and up.** `moveDrag` sets `touch-action: none`, which on a touch
   tablet would stop the page from scrolling.
4. **A drag is not a click.** The click that follows a drag is ignored.
5. **`moveDrag` is experimental**, so the range is the only place to check on the next minor.
6. **`SheetDrag` stays.** `moveDrag` has no handle: it would take over the scrolling body of the sheet.
7. **Icons live in the data** as `GlyphName`; `app-brand-icon` is deleted.
8. **The narrow Stack tile shows chips with names**, since a generic glyph alone says nothing.

## Risks / rollback

- Order, keyboard and focus: the DOM order always equals the visual order at rest.
- Saved orders keep their IndexedDB format. Rollback is reverting the change.
