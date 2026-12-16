/** Glossa project `portfolio` is the only source of copy; the site's `ua` is Glossa's `uk`. */
export const I18N_PROJECT = {
  remote: 'https://glossa.andersseen.dev/i18n/portfolio/{locale}.json',
  locales: ['en', 'es', 'uk'],
  sourceLocale: 'en',
} as const;

export const catalogUrl = (locale: string): string =>
  I18N_PROJECT.remote.replace('{locale}', locale);
