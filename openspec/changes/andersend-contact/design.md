## Decisions

- **fetch instead of the SDK.** `@andersseen/andersend` is unpublished; a `file:` or workspace
  dependency would break `pnpm install --frozen-lockfile` in CI. The client implements only
  `POST /v1/emails` and classifies errors with the SDK's `kind` values, so swapping in the SDK
  later is a one-line change in the route.
- **No fallback between providers.** A timeout may mean Andersend accepted the message; falling
  back to Resend could duplicate it. The visitor gets 503 and can retry safely.
- **Production uses `andersend`** (`wrangler.jsonc`); the route still treats an unset value as
  `resend`, which is the one-line rollback. The Worker has no `RESEND_API_KEY` today, so this does
  not make the form worse while Andersend production is being finished: until
  `ANDERSEND_API_KEY` is set the endpoint answers 500 "Email service is not configured".
- **Rate limit identity** comes from `cf-connecting-ip` in the Cloudflare context, never from
  client forwarding headers.
