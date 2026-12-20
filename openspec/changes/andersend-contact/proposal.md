## Why

The contact form sends through Resend. The author's own transactional email API, Andersend
(`api.mail.andersseen.dev`), is meant to replace it, and the public endpoint also lacks abuse
protection (no rate limit, no honeypot, no duplicate-submission guard).

## What Changes

- `/api/send-email` keeps its URL, JSON, validation and error shape, and gains a bounded body,
  a hidden honeypot field (`website`), a per-visitor rate limit (`CONTACT_LIMITER` binding) and a
  provider switch `CONTACT_EMAIL_PROVIDER` (`andersend` in production, `resend` as rollback).
- Andersend is called with a small `fetch` client (`createAndersendSender`) that mirrors the
  `@andersseen/andersend` SDK's request and error classification, because the SDK is not on npm
  yet. A stable, hashed idempotency key per submission makes retries safe; an ambiguous outcome is
  never retried through Resend.
- Based on the reviewed patch in the Andersend repo (`docs/portfolio-migration/`).

## Capabilities

### New Capabilities

- `contact-provider`: the contact form sends through exactly one configured provider.

## Impact

- `src/server/routes/api/send-email.post.ts`, `src/server/utils/contact.ts` (+ spec)
- `src/app/portfolio/social-panel.ts` — honeypot input
- `wrangler.jsonc` — vars and `ratelimits` binding
- Docs: README, ARCHITECTURE, CONTEXT, AGENTS, STATE
