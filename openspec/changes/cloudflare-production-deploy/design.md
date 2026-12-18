## Architecture

Analog/Nitro owns the API and prerendering; Cloudflare Workers serves static assets plus /api/* using the existing wrangler.jsonc, _headers and _redirects. No UI components or dependencies are added.

GitHub Actions uses Node 22.22+ and pnpm 10 with frozen lockfile. Pull requests validate without cloud credentials. Main pushes and explicit main dispatches deploy only after checks pass, using an account token scoped to andriipap-dev and production secrets. The workflow never deploys PRs or arbitrary branches. Serialise production deployment runs.

## Cutover and rollback

Keep Vercel configuration and its existing site live until a successful CI deployment and smoke checks on the Worker URL. Then attach www.andriipap.dev, preserve apex-to-www permanent redirect with path/query, verify TLS, locales, static assets, API and 404/legacy redirects. Preserve the unrelated hr subdomain and verification TXT records. Disconnect Vercel Git integration and remove obsolete config only after verification. If cutover fails, restore previous DNS targets and keep the prior Vercel deployment available. Roll back Worker code to its previous known-good version if required.

The optional contact secret is not present on either host. No provider change or secret migration is included here.
