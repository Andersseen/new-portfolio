import {
  createError,
  defineEventHandler,
  getHeader,
  readRawBody,
  setResponseHeader,
  setResponseStatus,
} from 'h3';
import {
  MAX_BODY_BYTES,
  buildMessage,
  createAndersendSender,
  createMemoryLimiter,
  sendViaAndersend,
  submissionKey,
  validateContact,
} from '../../utils/contact';

/**
 * Sends a contact email from the portfolio form.
 *
 * - Input is validated (types, lengths, email format) and HTML-escaped before interpolation.
 * - Body size is bounded, a hidden honeypot field drops most bots silently, and requests are
 *   rate limited per visitor identity taken from the Cloudflare execution context (never from
 *   client-supplied forwarding headers). Andersend's per-key limit is only a second line.
 * - The destination is server-side configuration; visitors cannot choose recipients.
 * - Provider is chosen BEFORE sending by CONTACT_EMAIL_PROVIDER (`resend` default = previous
 *   behaviour, `andersend`). A message is never sent through both, and an ambiguous Andersend
 *   outcome never falls back to Resend.
 */
const DEFAULT_TO = 'andriipap01@gmail.com';
const memoryLimiter = createMemoryLimiter(5, 10 * 60_000);

interface CloudflareContext {
  request?: Request;
  env?: {
    CONTACT_LIMITER?: {
      limit(options: { key: string }): Promise<{ success: boolean }>;
    };
  };
}

export default defineEventHandler(async (event) => {
  const fail = (status: number, error: string) => {
    setResponseStatus(event, status);
    return { error };
  };

  // 1. Bounded body, parsed only after the size is known.
  const declared = Number(getHeader(event, 'content-length') ?? 0);
  if (declared > MAX_BODY_BYTES) return fail(413, 'Request body too large');
  const raw = (await readRawBody(event, 'utf8').catch(() => undefined)) ?? '';
  if (raw.length > MAX_BODY_BYTES) return fail(413, 'Request body too large');
  let body: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(raw || '{}');
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error();
    body = parsed as Record<string, unknown>;
  } catch {
    return fail(400, 'Invalid JSON body');
  }

  // 2. Validation (identical rules and messages to the previous route).
  const validation = validateContact(body);
  if (!validation.ok) return fail(validation.status, validation.error);
  // Honeypot: pretend success, send nothing, reveal nothing.
  if (validation.spam) return { message: 'Message accepted for delivery' };
  const { input } = validation;

  // 3. Visitor rate limit. Identity comes from Cloudflare's trusted context only.
  const cf = (event.context as { cloudflare?: CloudflareContext }).cloudflare;
  const identity = cf?.request?.headers.get('cf-connecting-ip') ?? 'shared';
  const allowed = cf?.env?.CONTACT_LIMITER
    ? (await cf.env.CONTACT_LIMITER.limit({ key: identity })).success
    : memoryLimiter.allow(identity);
  if (!allowed) {
    setResponseHeader(event, 'Retry-After', 60);
    return fail(429, 'Too many messages right now. Please try again later.');
  }

  const provider = (process.env['CONTACT_EMAIL_PROVIDER'] ?? 'resend').trim().toLowerCase();
  const to = process.env['CONTACT_TO']?.trim() || DEFAULT_TO;

  // 4a. Andersend (SDK used server-side only).
  if (provider === 'andersend') {
    const apiKey = process.env['ANDERSEND_API_KEY'];
    const baseUrl = process.env['ANDERSEND_API_URL'];
    const from = process.env['CONTACT_FROM'];
    if (!apiKey || !baseUrl || !from) return fail(500, 'Email service is not configured');
    const sender = createAndersendSender({ apiKey, baseUrl, timeoutMs: 8000 });
    const outcome = await sendViaAndersend(sender, input, {
      from,
      to,
      idempotencyKey: await submissionKey(input, Date.now()),
    });
    if (outcome.retryAfterSeconds)
      setResponseHeader(event, 'Retry-After', outcome.retryAfterSeconds);
    setResponseStatus(event, outcome.status);
    return outcome.body;
  }

  // 4b. Previous behaviour (Resend) - temporary rollback path, remove once the pilot is approved.
  const apiKey = process.env['RESEND_API_KEY'];
  if (!apiKey) return fail(500, 'RESEND_API_KEY is not configured');
  try {
    const message = buildMessage(input);
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Portfolio Contact <onboarding@resend.dev>',
        to: [to],
        subject: message.subject,
        reply_to: input.email,
        html: message.html,
        text: message.text,
      }),
    });
    const result = (await response.json().catch(() => ({}))) as { id?: string };
    if (!response.ok) {
      console.error('Resend rejected the message', response.status);
      return fail(500, 'Email provider error');
    }
    return { message: 'Message accepted for delivery', id: result.id };
  } catch {
    throw createError({
      statusCode: 500,
      statusMessage: 'Internal Server Error',
    });
  }
});
