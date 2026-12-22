/// <reference types="vite/client" />

const sources = import.meta.glob<string>('./**/*.ts', {
  query: '?raw',
  import: 'default',
  eager: true,
});

// Volt's services and theme scope are separate instances per entry point, so one import from the
// other engine would quietly break overlays and theming.
describe('Volt UI engine', () => {
  const app = Object.entries(sources).filter(([path]) => !path.endsWith('.spec.ts'));

  it('uses only the Quartz entry point', () => {
    expect(app.length).toBeGreaterThan(10);
    const wrong = app
      .filter(([, code]) => /from\s+['"](?:@voltui\/components|ng-primitives[^'"]*)['"]/.test(code))
      .map(([path]) => path);
    expect(wrong).toEqual([]);
  });
});
