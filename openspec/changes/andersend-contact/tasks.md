## 1. Code

- [x] Apply the Andersend portfolio patch (validation, honeypot, limiter, provider switch).
- [x] Replace the SDK import with a fetch client and unit-test it.
- [x] Add vars and the `CONTACT_LIMITER` binding to `wrangler.jsonc`; update docs.
- [x] `pnpm check`, `pnpm test`, `pnpm build`, contact e2e.

## 2. Rollout (owner)

- [ ] Andersend production ready (new API deployed, migrations, Email Sending verified, `portfolio` key).
- [x] `CONTACT_EMAIL_PROVIDER=andersend` in `wrangler.jsonc`.
- [ ] `ANDERSEND_API_KEY` secret on the Worker; deploy.
- [ ] Inbox-verified send from the live form; then remove the Resend path in a separate change.
