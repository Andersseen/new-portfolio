import { defineEventHandler, setHeader, setResponseStatus } from 'h3';

const FEED = 'https://medium.com/feed/@andriipap';
const LIMIT = 4;

const ENTITIES: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&#039;': "'",
};

const decode = (value: string): string => value.replace(/&(?:amp|lt|gt|quot|#0?39);/g, (m) => ENTITIES[m] ?? m);

/** Text of the first `<tag>` in `xml`, unwrapping CDATA. Empty string when the tag is absent. */
function tagText(xml: string, tag: string): string {
  const match = xml.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`));
  if (!match) return '';
  const cdata = match[1].match(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/);
  return cdata ? cdata[1] : decode(match[1]);
}

/**
 * Latest Medium articles. The site is static, so the page asks for these at runtime and falls
 * back to its built-in list when this fails. The CDN caches the answer for an hour.
 *
 * The feed is parsed by hand: `rss-parser` (xml2js) does not run on the Workers runtime.
 */
export default defineEventHandler(async (event) => {
  try {
    const response = await fetch(FEED, { headers: { Accept: 'application/rss+xml, application/xml' } });
    if (!response.ok) throw new Error(`Medium feed answered ${response.status}`);
    const xml = await response.text();

    const articles = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0, LIMIT).map(([, item]) => {
      const html = tagText(item, 'content:encoded') || tagText(item, 'description');
      const text = html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
      return {
        title: tagText(item, 'title') || 'Untitled',
        description: text.length > 100 ? `${text.slice(0, 100)}…` : text,
        url: tagText(item, 'link') || '#',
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
