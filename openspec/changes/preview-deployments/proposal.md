# Preview deployments for pull requests

## Why

A pull request can only be reviewed visually by running it locally. Visual changes need a URL that can be opened on any device before they reach production.

## What Changes

- Deploy each validated pull request to a separate Worker, `andriipap-dev-preview`, through the GitHub environment `Preview`.
- Share the post-deploy smoke checks between preview and production.
- Keep the preview host out of search results.

## Impact

`.github/workflows/cloudflare.yml`, `.github/scripts/smoke.sh`, `public/_headers`, docs. The production job deploys the same Worker with the same checks. This replaces the rule in `cloudflare-production-deploy` that pull requests use no deployment credentials.
