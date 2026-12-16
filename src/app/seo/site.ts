/**
 * The production origin. `andriipap.dev` redirects here, so this is the URL search engines
 * should index. Canonical and hreflang (Etyma) and Open Graph/JSON-LD (SeoService) use it.
 */
export const SITE_ORIGIN = 'https://www.andriipap.dev';

export const SITE_NAME = 'Andersseen Dev';
export const OG_IMAGE = `${SITE_ORIGIN}/og-image.png`;

/** `og:locale` per locale (Glossa's `uk` is the site's Ukrainian). */
export const OG_LOCALE: Record<string, string> = {
  en: 'en_US',
  es: 'es_ES',
  uk: 'uk_UA',
};

export const SAME_AS = [
  'https://github.com/Andersseen',
  'https://gitlab.com/Andersseen',
  'https://medium.com/@andriipap',
];
