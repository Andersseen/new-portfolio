# Design

- **Separate Worker, same config.** `wrangler deploy --name andriipap-dev-preview` reuses `wrangler.jsonc`, so preview and production cannot drift. Preview versions of the production Worker were rejected because they would share its email secret.
- **One shared URL.** It shows the last pull request deployed. A concurrency group serialises deployments. Per-PR Workers would need cleanup and are not needed by a single maintainer.
- **Same artifact.** The job deploys the build that passed the tests.
- **No email secret.** The contact form renders and validates but cannot send.
- **Forks and Dependabot** get no secrets, so the job is skipped for them.
- **Missing credentials fail the job** with a message naming the secrets, rather than passing without a preview.
