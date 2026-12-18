## Why

The existing Worker already serves the portfolio, but production DNS still targets Vercel and deployments are manual. Make Cloudflare the sole production host with a least-privilege GitHub Actions deployment pipeline.

## What changes

- Validate pull requests and main before deploying the existing Worker with project-local Wrangler.
- Move the canonical www hostname and apex redirect to Cloudflare after a successful deployment.
- Retire Vercel integration and live configuration only after production verification.
- Update active deployment documentation.

## Non-goals

No UI, i18n, accessibility, theme, dependencies, contact provider, or unrelated DNS changes. Preserve existing SEO routes and headers.
