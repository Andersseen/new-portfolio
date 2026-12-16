import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, afterNextRender, inject, signal } from '@angular/core';

import type { Article } from './portfolio.types';

/**
 * The latest Medium articles. Starts empty (the page then shows its built-in list, so
 * the prerendered HTML is complete) and is replaced once `/api/articles` answers.
 */
@Injectable({ providedIn: 'root' })
export class ArticlesService {
  readonly articles = signal<Article[]>([]);

  constructor() {
    const browser = isPlatformBrowser(inject(PLATFORM_ID));
    afterNextRender(async () => {
      if (!browser) return;
      try {
        const response = await fetch('/api/articles');
        if (!response.ok) return;
        const { articles } = (await response.json()) as { articles: Article[] };
        if (articles.length > 0) this.articles.set(articles);
      } catch (error) {
        console.error('Failed to load articles:', error);
      }
    });
  }
}
