import { defineEventHandler, setHeader, setResponseStatus } from 'h3';
import Parser from 'rss-parser';

const FEED = 'https://medium.com/feed/@andriipap';
const LIMIT = 4;
const parser = new Parser();

/**
 * Latest Medium articles. The site is static, so the page asks for these at runtime and falls
 * back to its built-in list when this fails. The CDN caches the answer for an hour.
 */
export default defineEventHandler(async (event) => {
  try {
    const feed = await parser.parseURL(FEED);
    const articles = feed.items.slice(0, LIMIT).map((item) => {
      const html = item['content:encoded'] || item.content || item['description'] || '';
      const text = html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
      return {
        title: item.title || 'Untitled',
        description: text.length > 100 ? `${text.slice(0, 100)}…` : text,
        url: item.link || '#',
      };
    });
    setHeader(event, 'Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
    return { articles };
  } catch (error) {
    console.error('Medium feed error:', error);
    setResponseStatus(event, 502);
    return { articles: [] };
  }
});
