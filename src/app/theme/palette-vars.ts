import type { ThemeApiSuccessResponse } from './theme-api';

const mix = (a: string, pct: number, b: string) => `color-mix(in oklab, ${a} ${pct}%, ${b})`;

/** Maps a Palette Crafter palette onto Volt's semantic tokens. */
export function toVars({ theme }: ThemeApiSuccessResponse): Record<string, string> {
  const { bg, fg, primary, secondary } = theme;
  return {
    '--background': mix(bg, 94, fg),
    '--foreground': fg,
    '--surface': bg,
    '--surface-foreground': fg,
    '--muted': mix(bg, 90, fg),
    '--muted-foreground': mix(fg, 70, bg),
    '--border': mix(bg, 84, fg),
    '--input': mix(fg, 45, bg),
    '--ring': primary.DEFAULT,
    '--primary': primary.DEFAULT,
    '--primary-foreground': primary.foreground,
    '--secondary': secondary.DEFAULT,
    '--secondary-foreground': secondary.foreground,
  };
}
