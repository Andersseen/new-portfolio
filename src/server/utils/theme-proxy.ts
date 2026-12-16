import { createError, getRequestURL, readRawBody, setResponseHeader, setResponseStatus } from 'h3';
import type { H3Event } from 'h3';

const THEME_PATH = '/api/v1/theme';

function themeApiBaseUrl(): string {
  const base = String(process.env['THEME_API_BASE_URL'] ?? '')
    .trim()
    .replace(/\/+$/, '');
  if (!base) {
    throw createError({ statusCode: 500, statusMessage: 'Missing THEME_API_BASE_URL' });
  }
  return base;
}

/** Forwards the request to the Palette Crafter API and returns its JSON untouched. */
export async function proxyTheme(event: H3Event, method: 'GET' | 'POST') {
  try {
    const upstream = new URL(THEME_PATH, themeApiBaseUrl());
    upstream.search = getRequestURL(event).search;

    const response = await fetch(upstream, {
      method,
      headers: method === 'POST' ? { 'Content-Type': 'application/json' } : undefined,
      body: method === 'POST' ? ((await readRawBody(event)) ?? undefined) : undefined,
    });

    setResponseStatus(event, response.status);
    setResponseHeader(event, 'Content-Type', 'application/json');
    return await response.text();
  } catch (error) {
    console.error('Theme proxy error', error);
    setResponseStatus(event, 502);
    setResponseHeader(event, 'Content-Type', 'application/json');
    return JSON.stringify({ ok: false, error: 'Theme service is currently unavailable.' });
  }
}
