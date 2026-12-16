import { DOCUMENT } from '@angular/common';
import { Injectable, effect, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';

import { injectAppI18n } from '../i18n/inject';
import { OG_IMAGE, OG_LOCALE, SAME_AS, SITE_NAME, SITE_ORIGIN } from './site';

const JSON_LD_ID = 'portfolio-jsonld';

/**
 * Keeps title, description, Open Graph, Twitter and JSON-LD in step with the active locale.
 *
 * Canonical, hreflang and `<html lang>` are Etyma's (`provideEtymaAnalog`); this covers the
 * rest of the head. Runs during prerender, so each locale's HTML ships with its own tags.
 */
@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly document = inject(DOCUMENT);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly i18n = injectAppI18n();

  constructor() {
    effect(() => this.apply());
  }

  private apply(): void {
    const locale = this.i18n.locale();
    const title = this.i18n.t('site.title');
    const description = this.i18n.t('site.description');
    const path = locale === 'en' ? '/' : `/${locale}`;
    const url = `${SITE_ORIGIN}${path}`;

    this.title.setTitle(title);
    const tags: Record<string, string>[] = [
      { name: 'description', content: description },
      { name: 'robots', content: 'index, follow' },
      { property: 'og:type', content: 'website' },
      { property: 'og:url', content: url },
      { property: 'og:site_name', content: SITE_NAME },
      { property: 'og:locale', content: OG_LOCALE[locale] ?? 'en_US' },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:image', content: OG_IMAGE },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { property: 'og:image:alt', content: title },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: title },
      { name: 'twitter:description', content: description },
      { name: 'twitter:image', content: OG_IMAGE },
      { name: 'twitter:image:alt', content: title },
    ];
    for (const tag of tags) {
      this.meta.updateTag(tag, tag['name'] ? `name="${tag['name']}"` : `property="${tag['property']}"`);
    }

    this.writeJsonLd(locale, url, title, description);
  }

  private writeJsonLd(locale: string, url: string, title: string, description: string): void {
    const data = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebSite',
          name: SITE_NAME,
          url: `${SITE_ORIGIN}/`,
          description,
          inLanguage: locale,
        },
        {
          '@type': 'Person',
          name: SITE_NAME,
          url,
          jobTitle: title,
          inLanguage: locale,
          sameAs: SAME_AS,
        },
      ],
    };
    let script = this.document.getElementById(JSON_LD_ID);
    if (!script) {
      script = this.document.createElement('script');
      script.id = JSON_LD_ID;
      script.setAttribute('type', 'application/ld+json');
      this.document.head.appendChild(script);
    }
    // `<` is escaped so no string can close the script element early.
    script.textContent = JSON.stringify(data).replaceAll('<', '\\u003c');
  }
}
