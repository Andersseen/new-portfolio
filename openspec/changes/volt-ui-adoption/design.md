## Decisions

1. **One backend.** Everything imports from `@voltui/components/quartz`. Services and the theme scope
   are separate instances per entry point, so a single stray `@voltui/components` import would break
   theming in overlays. A unit test fails if one appears.
2. **Dialogs belong to Volt, the flight belongs to us.** Volt only keeps an element in the DOM while
   an animation is already running on `[voltDialogContent]`, for at most 400 ms, starting two frames
   after the close. It exposes no "closing" event, so `OverlayExit` (`src/app/ui`) watches the
   `data-exit` attribute Volt writes and starts the Angular Movement animation then. The exit is
   therefore a single 340 ms movement instead of a 160 ms fade followed by a 336 ms flight.
3. **`role="dialog"` is on Volt's full-screen panel**, not on the visible surface. `aria-busy` goes on
   the surface, and tests measure `[data-volt-dialog-content]`.
4. **Overlay animations use Movement.** Volt's `animate-in` classes need the `tailwindcss-animate`
   plugin, which this site does not have; we do not add it.
5. **Tiles stay native buttons around a `volt-card`.** Volt has no interactive card.
6. **One local stand-in:** `app-icon-tile` (`src/app/ui`), the tinted icon square repeated across
   tiles and cards. Volt has no such atom. It is to be deleted when it does.
7. **Honeypot, globe canvas and `<img>` stay native**: Volt has no equivalent, or none is wanted.

## Risks / rollback

Quartz is marked experimental by Volt. Rolling back is changing the import path to
`@voltui/components`; the templates are the same.
