import { describe, expect, it } from 'vitest';

import { toVars } from './palette-vars';

const scale = (hex: string) => ({ DEFAULT: hex, foreground: '#ffffff' }) as never;

describe('toVars', () => {
  const vars = toVars({
    ok: true,
    theme: { bg: '#fafafa', fg: '#141418', primary: scale('#3344cc'), secondary: scale('#cc3388') },
    meta: {},
  } as never);

  it('maps the palette onto Volt semantic tokens', () => {
    expect(vars['--surface']).toBe('#fafafa');
    expect(vars['--foreground']).toBe('#141418');
    expect(vars['--primary']).toBe('#3344cc');
    expect(vars['--secondary']).toBe('#cc3388');
    expect(vars['--ring']).toBe('#3344cc');
  });

  it('derives page and muted surfaces from background and foreground', () => {
    expect(vars['--background']).toContain('#fafafa 94%');
    expect(vars['--muted-foreground']).toContain('#141418 70%');
  });

  it('only sets unprefixed Volt tokens', () => {
    expect(Object.keys(vars).every((key) => key.startsWith('--') && !key.startsWith('--color-'))).toBe(true);
  });
});
