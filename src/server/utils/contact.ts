/**
 * Pure helpers for the public contact endpoint (`routes/api/send-email.post.ts`).
 * No framework access here and network only through an injectable `fetch`, so every rule is
 * unit-tested (`contact.spec.ts`).
 */

export const MAX_BODY_BYTES = 16 * 1024;

const escapeHtml = (value: string): string =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');

// Simple but practical email format check.
const isValidEmail = (email: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export interface ContactInput {
  name: string;
  email: string;
  message: string;
}

export type Validation =
  { ok: true; input: ContactInput; spam: boolean } | { ok: false; status: 400; error: string };

/** Same rules and messages as the original route, plus the honeypot (`website`). */
export function validateContact(body: Record<string, unknown>): Validation {
  const { name, email, message, website } = body;
  if (!name || !email || !message)
    return { ok: false, status: 400, error: 'Missing required fields' };
  if (typeof name !== 'string' || typeof email !== 'string' || typeof message !== 'string') {
    return { ok: false, status: 400, error: 'Invalid field types' };
  }
  if (name.length > 100)
    return {
      ok: false,
      status: 400,
      error: 'Name must be between 1 and 100 characters',
    };
  if (email.length > 254 || !isValidEmail(email)) {
    return { ok: false, status: 400, error: 'Invalid email address' };
  }
  if (message.length > 5000) {
    return {
      ok: false,
      status: 400,
      error: 'Message must be between 1 and 5000 characters',
    };
  }
  // Real visitors never see or fill the hidden `website` field; bots usually do.
  const spam = typeof website === 'string' && website.trim() !== '';
  return { ok: true, input: { name, email, message }, spam };
}

/** Header values must stay single-line: control characters and newlines never reach the subject. */
const oneLine = (value: string): string => value.replace(/[\u0000-\u001f\u007f]+/g, ' ').trim();

export function buildMessage({ name, email, message }: ContactInput) {
  const safeName = oneLine(name);
  return {
    subject: `New Contact from ${safeName}`,
    // Plain-text part: not HTML, so no escaping (it must stay readable).
    text: `New contact message\n\nName: ${safeName}\nEmail: ${email}\n\n${message}`,
    html: `
        <div style="font-family: sans-serif; padding: 20px; color: #333;">
          <h2 style="color: #000;">New Contact Message</h2>
          <p><strong>Name:</strong> ${escapeHtml(name)}</p>
          <p><strong>Email:</strong> ${escapeHtml(email)}</p>
          <div style="margin-top: 20px; padding: 15px; background: #f5f5f5; border-radius: 8px;">
            <p style="margin: 0; white-space: pre-wrap;">${escapeHtml(message)}</p>
          </div>
        </div>
      `,
  };
}

/**
 * Stable submission-level idempotency key: the same visitor content inside the same 10-minute
 * window (double click, network retry, reload-and-resubmit) always yields the same key, so
 * Andersend turns it into ONE logical email. Hashed, so the key never contains the content.
 * Limitation (documented): an identical resubmission after the window is a new message.
 */
export async function submissionKey(input: ContactInput, nowMs: number): Promise<string> {
  const bytes = new TextEncoder().encode(
    JSON.stringify([input.name.trim(), input.email.trim().toLowerCase(), input.message.trim()]),
  );
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  const hex = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
  return `portfolio-contact:${hex.slice(0, 40)}:${Math.floor(nowMs / 600_000)}`;
}

/**
 * Structural sender contract. `@andersseen/andersend`'s client satisfies it, and so does
 * `createAndersendSender` below, which talks to the API directly while the SDK is unpublished.
 */
export interface Sender {
  send(message: {
    to: string;
    subject: string;
    text: string;
    html?: string;
    from?: string;
    replyTo?: string;
    idempotencyKey?: string;
  }): Promise<{ id: string }>;
}

/** Error shape `sendViaAndersend` classifies; mirrors the SDK's stable `kind` values. */
export class AndersendSendError extends Error {
  constructor(
    readonly kind: 'rate_limit' | 'auth_config' | 'provider' | 'invalid_input',
    readonly status?: number,
    readonly retryAfterSeconds?: number,
  ) {
    super(`Andersend send failed (${kind}${status ? `, HTTP ${status}` : ''})`);
    this.name = 'AndersendSendError';
  }
}

const parseRetryAfter = (value: string | null): number | undefined => {
  if (!value) return undefined;
  const seconds = Number(value);
  if (Number.isFinite(seconds) && seconds >= 0) return Math.ceil(seconds);
  const at = Date.parse(value);
  return Number.isNaN(at) ? undefined : Math.max(0, Math.ceil((at - Date.now()) / 1000));
};

export interface AndersendSenderConfig {
  apiKey: string;
  baseUrl: string;
  timeoutMs?: number;
  fetch?: typeof fetch;
}

/**
 * Minimal `POST /v1/emails` client with the same request shape and error classification as the
 * `@andersseen/andersend` SDK's `send()` (swap it for the SDK once it is on npm). Never retries,
 * never logs, and never puts the key, recipients or bodies into errors.
 */
export function createAndersendSender(config: AndersendSenderConfig): Sender {
  const doFetch = config.fetch ?? fetch;
  const url = `${config.baseUrl.replace(/\/+$/, '')}/v1/emails`;
  return {
    async send(message) {
      const headers: Record<string, string> = {
        Authorization: `Bearer ${config.apiKey}`,
        'Content-Type': 'application/json',
      };
      if (message.idempotencyKey) headers['Idempotency-Key'] = message.idempotencyKey;
      const body = JSON.stringify({
        to: [message.to.trim()],
        subject: message.subject,
        text: message.text,
        ...(message.html !== undefined ? { html: message.html } : {}),
        ...(message.from !== undefined ? { from: message.from } : {}),
        ...(message.replyTo !== undefined ? { replyTo: message.replyTo } : {}),
      });

      let response: Response;
      try {
        response = await doFetch(url, {
          method: 'POST',
          headers,
          body,
          signal: AbortSignal.timeout(config.timeoutMs ?? 8000),
        });
      } catch {
        // Timeout or network failure: the message MAY have been accepted.
        throw new AndersendSendError('provider');
      }

      const { status } = response;
      if (response.ok) {
        const parsed = (await response.json().catch(() => undefined)) as { id?: unknown } | undefined;
        if (typeof parsed?.id !== 'string') throw new AndersendSendError('provider', status);
        return { id: parsed.id };
      }
      if (status === 429) {
        throw new AndersendSendError(
          'rate_limit',
          status,
          parseRetryAfter(response.headers.get('Retry-After')),
        );
      }
      if (status === 401 || status === 403 || status === 404) {
        throw new AndersendSendError('auth_config', status);
      }
      if (status >= 500 || status === 408) throw new AndersendSendError('provider', status);
      throw new AndersendSendError('invalid_input', status);
    },
  };
}

export interface Outcome {
  status: number;
  body: { message?: string; id?: string; error?: string };
  retryAfterSeconds?: number;
}

export interface SendConfig {
  from: string;
  to: string;
  idempotencyKey: string;
}

/**
 * Submits one contact message through Andersend. `202` from Andersend means ACCEPTED FOR
 * PROCESSING, not delivered to an inbox, and the wording says so. Provider/internal detail is never
 * returned. An ambiguous outcome (timeout, network) is NEVER followed by a second provider: the
 * visitor is told to retry, and the stable key makes that retry safe.
 */
export async function sendViaAndersend(
  sender: Sender,
  input: ContactInput,
  config: SendConfig,
): Promise<Outcome> {
  try {
    const result = await sender.send({
      ...buildMessage(input),
      to: config.to,
      from: config.from,
      replyTo: input.email,
      idempotencyKey: config.idempotencyKey,
    });
    return {
      status: 200,
      body: { message: 'Message accepted for delivery', id: result.id },
    };
  } catch (error) {
    // Duck-typed on the SDK's stable error fields (`kind`, `code`, `retryAfterSeconds`).
    const e = (error ?? {}) as {
      kind?: string;
      code?: string;
      retryAfterSeconds?: number;
    };
    if (e.kind === 'rate_limit') {
      return {
        status: 429,
        body: { error: 'Too many messages right now. Please try again later.' },
        retryAfterSeconds: e.retryAfterSeconds,
      };
    }
    if (e.kind === 'auth_config') {
      console.error('Andersend rejected the portfolio credentials or sender configuration');
      return { status: 500, body: { error: 'Email service is not available' } };
    }
    if (e.kind === 'provider') {
      // timeout / network_error / 5xx: the message MAY have been accepted. Never fall back to
      // another provider; the stable idempotency key makes the visitor's retry safe.
      return {
        status: 503,
        body: {
          error: 'The message could not be confirmed. Please try again in a moment.',
        },
      };
    }
    return { status: 502, body: { error: 'Email provider error' } };
  }
}

/**
 * Best-effort per-identity limiter used when the Cloudflare Rate Limiting binding is unavailable
 * (local dev, tests). Memory is per isolate, so this is NOT a global limit; the Cloudflare binding
 * is itself approximate and per location. Both are abuse brakes, not quotas.
 */
export function createMemoryLimiter(limit: number, windowMs: number, now: () => number = Date.now) {
  const hits = new Map<string, number[]>();
  return {
    allow(identity: string): boolean {
      const t = now();
      const recent = (hits.get(identity) ?? []).filter((at) => t - at < windowMs);
      if (recent.length >= limit) {
        hits.set(identity, recent);
        return false;
      }
      recent.push(t);
      hits.set(identity, recent);
      if (hits.size > 5000)
        for (const [key, list] of hits) if (!list.some((at) => t - at < windowMs)) hits.delete(key);
      return true;
    },
  };
}
