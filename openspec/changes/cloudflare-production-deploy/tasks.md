## 1. Prepare

- [x] Inventory existing Worker, DNS, routes, headers, and hosting configuration.
- [ ] Create restricted Worker token and configure production GitHub credentials.

## 2. CI/CD

- [ ] Add validation and main-only deployment workflow.
- [ ] Update active deployment docs and project state.
- [ ] Verify pnpm check, build, unit tests, Playwright and Wrangler dry-run in CI.
- [ ] Validate OpenSpec change.
- [ ] Verify successful production deployment and Worker URL smoke checks.

## 3. Cutover

- [ ] Migrate www and apex redirect, verify HTTPS, locales, legacy redirects, 404, APIs and visual behavior.
- [ ] Disconnect Vercel project and remove legacy live deployment configuration.
- [ ] Update state, sync and archive verified requirements.
