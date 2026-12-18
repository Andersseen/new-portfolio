## ADDED Requirements

### Requirement: Validated automatic deployment

The pipeline SHALL validate all pull requests and main builds; production deployment SHALL use the existing Worker and a restricted credential only for main after successful validation.

#### Scenario: Pull request
- **GIVEN** a PR targeting main
- **WHEN** validation runs
- **THEN** no deployment credentials are used and production is unchanged.

#### Scenario: Main update
- **GIVEN** a successful main validation and configured production secrets
- **WHEN** a main push or main dispatch runs
- **THEN** Wrangler deploys the existing Worker and smoke checks verify the deployment.

### Requirement: Safe canonical domain migration

Cloudflare SHALL serve the canonical www hostname and redirect the apex while preserving locale routing, legacy redirects, security headers, API access and genuine 404 responses. Vercel SHALL be disconnected only after production verification.

#### Scenario: Cutover verification
- **GIVEN** a successful Worker deployment
- **WHEN** both domain paths and the API are checked
- **THEN** the canonical host works over HTTPS, the apex redirects, and unrelated DNS records remain unchanged.
