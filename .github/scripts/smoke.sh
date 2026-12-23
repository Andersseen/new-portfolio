#!/usr/bin/env bash
# Checks a deployed Worker. Usage: BASE_URL=https://... bash .github/scripts/smoke.sh
set -euo pipefail
for route in / /es /uk /robots.txt /sitemap.xml; do
  curl --fail --silent --show-error --retry 4 --retry-delay 3 --max-time 30 "$BASE_URL$route" -o /dev/null
done
test "$(curl -sS -o /dev/null -w '%{http_code}' "$BASE_URL/ua")" = 301
test "$(curl -sS -o /dev/null -w '%{http_code}' "$BASE_URL/en")" = 301
test "$(curl -sS -o /dev/null -w '%{http_code}' "$BASE_URL/__deployment_smoke_not_found__")" = 404
curl --fail --silent --show-error --retry 3 "$BASE_URL/" -D /tmp/portfolio-headers -o /dev/null
grep -qi '^content-security-policy:' /tmp/portfolio-headers
# A transient upstream Medium failure is supported; the Worker route must still respond with JSON.
curl -sS --max-time 30 "$BASE_URL/api/articles" | jq -e '.articles | type == "array"' > /dev/null
