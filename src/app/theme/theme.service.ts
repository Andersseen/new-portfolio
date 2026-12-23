import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { afterNextRender, Injectable, PLATFORM_ID, inject, signal } from '@angular/core';

import { MoveAnimator } from 'angular-movement';

import {
  getTheme,
  type ThemeApiSuccessResponse,
  type ThemeHarmony,
  type ThemeMode,
} from './theme-api';
import { toVars } from './palette-vars';
import {
  originFromEvent,
  runThemeTransition,
  type TransitionKind,
  type TransitionOrigin,
} from './theme-transition';

/** Same key and shape as the Astro site, so saved themes survive the migration. */
const STORAGE_KEY = 'portfolio:theme';
/** Bumped when `vars` changes meaning: v1 held `--color-*`, v2 holds Volt's tokens. */
const STORAGE_VERSION = 2;
const DEFAULT_HARMONY: ThemeHarmony = 'triadic';
/** How long a toggle waits for an uncached palette before using static colors. */
const TOGGLE_PALETTE_WAIT_MS = 1500;

/** Volt UI tokens a generated palette overrides; everything else stays static. */
const PALETTE_VARS = [
  '--background',
  '--foreground',
  '--surface',
  '--surface-foreground',
  '--muted',
  '--muted-foreground',
  '--border',
  '--input',
  '--ring',
  '--primary',
  '--primary-foreground',
  '--secondary',
  '--secondary-foreground',
] as const;

interface Palette {
  baseHue: number;
  harmony: ThemeHarmony;
}

interface StoredTheme {
  v?: number;
  mode: ThemeMode;
  /** True once the user picked a mode; system changes are ignored after that. */
  userSetMode: boolean;
  palette?: Palette;
  /** Volt token values of `palette` for `mode`. */
  vars?: Record<string, string>;
}

/**
 * Single owner of the page theme: light/dark mode plus an optional generated
 * palette from the Palette Crafter API.
 *
 * Every user action (toggle, randomize, system change) bumps a generation
 * counter; async work that finishes after a newer action is discarded, so a
 * slow API response can never paint colors for a mode the user already left.
 * Mode and colors are always committed together inside one view transition.
 *
 * A palette is identified by `{ baseHue, harmony }` rather than a seed, so the
 * same palette can be requested for the other mode and survives toggling. State
 * lives in localStorage (synchronous) so the inline script in `index.html` can
 * restore it before first paint.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly animator = inject(MoveAnimator);

  /** Current mode. Light until the browser reads what `index.html` painted. */
  readonly mode = signal<ThemeMode>('light');
  /** True while a randomized palette is being requested. */
  readonly randomizing = signal(false);

  private userSetMode = false;
  private palette: Palette | undefined;
  private vars: Record<string, string> | undefined;
  private generation = 0;
  private readonly paletteCache = new Map<string, Promise<Record<string, string>>>();

  constructor() {
    const browser = isPlatformBrowser(inject(PLATFORM_ID));
    // Reads the DOM and storage, so it only runs in the browser.
    afterNextRender(() => {
      if (browser) this.init();
    });
  }

  toggle(event?: Event): void {
    this.userSetMode = true;
    void this.setMode(this.mode() === 'dark' ? 'light' : 'dark', event && originFromEvent(event));
  }

  async randomize(event?: Event, harmony: ThemeHarmony = DEFAULT_HARMONY): Promise<void> {
    const gen = ++this.generation;
    const requestedMode = this.mode();
    // Read the origin now: `currentTarget` is cleared once the event has finished dispatching.
    const origin = event && originFromEvent(event);
    this.randomizing.set(true);
    try {
      const payload = await getTheme({
        mode: requestedMode,
        seed: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
        harmony,
      });
      if (gen !== this.generation) return;

      this.palette = { baseHue: payload.meta.baseHue, harmony: payload.meta.harmony };
      const vars = toVars(payload);
      this.paletteCache.set(this.cacheKey(requestedMode, this.palette), Promise.resolve(vars));
      await this.commit(requestedMode, vars, origin, 'fade');
    } catch (error) {
      // Keep whatever is on screen; never fall back to another mode's palette.
      console.warn('Could not generate a new theme:', error);
    } finally {
      if (gen === this.generation) this.randomizing.set(false);
    }
  }

  private get root(): HTMLElement {
    return this.document.documentElement;
  }

  private init(): void {
    const stored = this.readStored();
    if (stored) {
      this.userSetMode = stored.userSetMode;
      this.palette = stored.palette;
    }

    const initialMode = stored?.userSetMode ? stored.mode : this.systemMode();
    this.mode.set(initialMode);

    const usable = stored?.v === STORAGE_VERSION && stored.vars && stored.mode === initialMode;
    if (usable) {
      // The <head> script already painted this; make sure the DOM agrees.
      this.vars = stored.vars;
      this.paint(initialMode, this.vars);
      this.persist();
      this.prefetchOppositeMode();
    } else {
      // First visit, a v1 save from the Astro site, or the system mode changed:
      // paint the static tokens now and bring the palette in silently.
      this.vars = undefined;
      this.paint(initialMode, undefined);
      this.persist();
      if (this.palette) {
        const gen = this.generation;
        this.fetchPalette(initialMode, this.palette)
          .then((vars) => (gen === this.generation ? this.commit(initialMode, vars) : undefined))
          .catch(() => {
            this.palette = undefined;
            this.persist();
          });
      }
    }

    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (event) => {
      if (!this.userSetMode) void this.setMode(event.matches ? 'dark' : 'light');
    });
  }

  private async setMode(next: ThemeMode, origin?: TransitionOrigin | null): Promise<void> {
    const gen = ++this.generation;
    // Track the requested mode right away so rapid toggles flip from the latest intent.
    this.mode.set(next);

    let vars: Record<string, string> | null = null;
    if (this.palette) {
      try {
        vars = await this.within(this.fetchPalette(next, this.palette), TOGGLE_PALETTE_WAIT_MS);
      } catch (error) {
        console.warn('Palette unavailable for this mode; using default colors.', error);
        this.palette = undefined;
      }
    }

    if (gen !== this.generation) return;
    await this.commit(next, vars, origin);
  }

  private async commit(
    next: ThemeMode,
    vars: Record<string, string> | null,
    origin?: TransitionOrigin | null,
    kind: TransitionKind = 'drop',
  ): Promise<void> {
    // State is updated before the transition: its update callback runs a frame later,
    // and persisting must not record the previous colors.
    this.mode.set(next);
    this.vars = vars ?? undefined;
    const painted = this.vars;
    const transition = runThemeTransition(this.animator, () => this.paint(next, painted), origin, kind);
    this.persist();
    this.prefetchOppositeMode();
    await transition;
  }

  /** Paints `mode` with `vars` (or the static tokens) in one go. */
  private paint(mode: ThemeMode, vars: Record<string, string> | undefined): void {
    const root = this.root;
    for (const prop of PALETTE_VARS) root.style.removeProperty(prop);
    if (vars) {
      for (const [prop, value] of Object.entries(vars)) root.style.setProperty(prop, value);
    }
    root.setAttribute('data-theme', mode);
    // Volt UI keys its dark palette off the `.dark` class.
    root.classList.toggle('dark', mode === 'dark');
    root.style.colorScheme = mode;
  }

  private cacheKey(mode: ThemeMode, palette: Palette): string {
    return `${mode}:${palette.baseHue}:${palette.harmony}`;
  }

  private fetchPalette(mode: ThemeMode, palette: Palette): Promise<Record<string, string>> {
    const key = this.cacheKey(mode, palette);
    let pending = this.paletteCache.get(key);
    if (!pending) {
      pending = getTheme({ mode, baseHue: palette.baseHue, harmony: palette.harmony }).then(toVars);
      pending.catch(() => this.paletteCache.delete(key));
      this.paletteCache.set(key, pending);
    }
    return pending;
  }

  /** Warms the cache for the other mode so the next toggle is instant. */
  private prefetchOppositeMode(): void {
    if (this.palette) {
      this.fetchPalette(this.mode() === 'dark' ? 'light' : 'dark', this.palette).catch(
        () => undefined,
      );
    }
  }

  private within<T>(promise: Promise<T>, ms: number): Promise<T> {
    return Promise.race([
      promise,
      new Promise<T>((_, reject) => setTimeout(() => reject(new Error('timeout')), ms)),
    ]);
  }

  private systemMode(): ThemeMode {
    return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  private persist(): void {
    const stored: StoredTheme = {
      v: STORAGE_VERSION,
      mode: this.mode(),
      userSetMode: this.userSetMode,
      palette: this.palette,
      vars: this.vars,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
    } catch {
      // Storage blocked (private mode): the theme still works for this visit.
    }
  }

  private readStored(): StoredTheme | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? (JSON.parse(raw) as StoredTheme) : null;
      return parsed && (parsed.mode === 'light' || parsed.mode === 'dark') ? parsed : null;
    } catch {
      return null;
    }
  }
}
