// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import {
  buildMessage,
  createAndersendSender,
  createMemoryLimiter,
  sendViaAndersend,
  submissionKey,
  validateContact,
  type Sender,
} from './contact';

const input = {
  name: 'Ada <b>Lovelace</b>',
  email: 'ada@example.com',
  message: 'Hi <script>x</script>\n& bye',
};
const config = {
  from: 'Portfolio <no-reply@andersseen.dev>',
  to: 'owner@example.com',
  idempotencyKey: 'k1',
};
const err = (fields: Record<string, unknown>) =>
  Object.assign(new Error('internal secret detail'), fields);

describe('validateContact', () => {
  it('accepts a valid submission and keeps the previous messages for invalid ones', () => {
    expect(validateContact(input)).toMatchObject({ ok: true, spam: false });
    expect(validateContact({})).toEqual({
      ok: false,
      status: 400,
      error: 'Missing required fields',
    });
    expect(validateContact({ name: 1, email: 'a@b.co', message: 'x' })).toMatchObject({
      error: 'Invalid field types',
    });
    expect(validateContact({ name: 'a', email: 'nope', message: 'x' })).toMatchObject({
      error: 'Invalid email address',
    });
    expect(validateContact({ name: 'a'.repeat(101), email: 'a@b.co', message: 'x' })).toMatchObject(
      {
        error: 'Name must be between 1 and 100 characters',
      },
    );
    expect(
      validateContact({
        name: 'a',
        email: 'a@b.co',
        message: 'x'.repeat(5001),
      }),
    ).toMatchObject({
      error: 'Message must be between 1 and 5000 characters',
    });
  });
  it('flags the honeypot', () => {
    expect(validateContact({ ...input, website: 'http://spam' })).toMatchObject({
      ok: true,
      spam: true,
    });
    expect(validateContact({ ...input, website: '  ' })).toMatchObject({
      spam: false,
    });
  });
});

describe('buildMessage', () => {
  it('escapes HTML, provides plain text and keeps the subject single-line', () => {
    const m = buildMessage({ ...input, name: 'Ada\r\nBcc: evil@example.com' });
    expect(m.html).toContain('Hi &lt;script&gt;x&lt;/script&gt;');
    expect(m.html).not.toContain('<script>');
    expect(m.text).toContain('Hi <script>x</script>');
    expect(m.subject).not.toMatch(/[\r\n]/);
    expect(buildMessage(input).html).toContain('Ada &lt;b&gt;Lovelace&lt;/b&gt;');
  });
});

describe('submissionKey', () => {
  it('is stable inside a window, content-bound, and never contains the content', async () => {
    const t = Date.UTC(2026, 11, 19, 12, 0, 0);
    const a = await submissionKey(input, t);
    expect(await submissionKey({ ...input, email: ' ADA@example.com ' }, t + 60_000)).toBe(a);
    expect(await submissionKey({ ...input, message: 'other' }, t)).not.toBe(a);
    expect(await submissionKey(input, t + 11 * 60_000)).not.toBe(a);
    expect(a).not.toContain('Ada');
    expect(a.length).toBeLessThanOrEqual(255);
    expect(a).toMatch(/^[\x21-\x7e]+$/);
  });
});

describe('sendViaAndersend', () => {
  it('sends exactly once with reply-to, text+html and the stable key; says "accepted", not "delivered"', async () => {
    const send = vi.fn().mockResolvedValue({ id: 'email_1' });
    const out = await sendViaAndersend({ send } as Sender, input, config);
    expect(out).toEqual({
      status: 200,
      body: { message: 'Message accepted for delivery', id: 'email_1' },
    });
    expect(send).toHaveBeenCalledTimes(1);
    expect(send.mock.calls[0]![0]).toMatchObject({
      to: 'owner@example.com',
      from: config.from,
      replyTo: 'ada@example.com',
      idempotencyKey: 'k1',
    });
    expect(send.mock.calls[0]![0].text).toBeTruthy();
    expect(send.mock.calls[0]![0].html).toBeTruthy();
  });
  it.each([
    [{ kind: 'rate_limit', retryAfterSeconds: 42 }, 429],
    [{ kind: 'auth_config', status: 401 }, 500],
    [{ kind: 'provider', code: 'timeout' }, 503],
    [{ kind: 'provider', code: 'network_error' }, 503],
    [{ kind: 'invalid_input', status: 422 }, 502],
    [{}, 502],
  ])(
    'maps %j to HTTP %i without leaking detail and without a second send',
    async (fields, status) => {
      const send = vi.fn().mockRejectedValue(err(fields));
      const out = await sendViaAndersend({ send } as Sender, input, config);
      expect(out.status).toBe(status);
      expect(JSON.stringify(out)).not.toContain('secret');
      expect(send).toHaveBeenCalledTimes(1);
    },
  );
  it('carries Retry-After for 429', async () => {
    const send = vi.fn().mockRejectedValue(err({ kind: 'rate_limit', retryAfterSeconds: 42 }));
    expect((await sendViaAndersend({ send } as Sender, input, config)).retryAfterSeconds).toBe(42);
  });
});

describe('createMemoryLimiter', () => {
  it('allows the burst, rejects the excess and recovers after the window', () => {
    let now = 0;
    const limiter = createMemoryLimiter(2, 1000, () => now);
    expect([limiter.allow('a'), limiter.allow('a'), limiter.allow('a')]).toEqual([
      true,
      true,
      false,
    ]);
    expect(limiter.allow('b')).toBe(true);
    now = 1500;
    expect(limiter.allow('a')).toBe(true);
  });
});

describe('createAndersendSender', () => {
  const message = {
    to: ' me@example.com ',
    subject: 'Hi',
    text: 'Body',
    html: '<p>Body</p>',
    from: 'Portfolio <no-reply@andersseen.dev>',
    replyTo: 'ada@example.com',
    idempotencyKey: 'portfolio-contact:abc:1',
  };
  const json = (body: unknown, init: ResponseInit = {}) =>
    new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json' }, ...init });

  it('posts the SDK request shape and returns the accepted id', async () => {
    const fetchMock = vi.fn().mockResolvedValue(json({ id: 'email_1' }, { status: 202 }));
    const sender = createAndersendSender({
      apiKey: 'and_secret',
      baseUrl: 'https://api.mail.example.dev/',
      fetch: fetchMock,
    });
    await expect(sender.send(message)).resolves.toEqual({ id: 'email_1' });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://api.mail.example.dev/v1/emails');
    const headers = init.headers as Record<string, string>;
    expect(headers['Authorization']).toBe('Bearer and_secret');
    expect(headers['Idempotency-Key']).toBe('portfolio-contact:abc:1');
    expect(JSON.parse(init.body as string)).toEqual({
      to: ['me@example.com'],
      subject: 'Hi',
      text: 'Body',
      html: '<p>Body</p>',
      from: 'Portfolio <no-reply@andersseen.dev>',
      replyTo: 'ada@example.com',
    });
  });

  it.each([
    [429, 'rate_limit'],
    [401, 'auth_config'],
    [403, 'auth_config'],
    [404, 'auth_config'],
    [500, 'provider'],
    [408, 'provider'],
    [422, 'invalid_input'],
  ])('classifies HTTP %i as %s without leaking the key', async (status, kind) => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(json({ error: 'nope' }, { status, headers: { 'Retry-After': '30' } }));
    const sender = createAndersendSender({ apiKey: 'and_secret', baseUrl: 'https://x.dev', fetch: fetchMock });
    const error = await sender.send(message).catch((e: unknown) => e);
    expect(error).toMatchObject({ kind, status });
    expect(String(error)).not.toContain('and_secret');
    if (status === 429) expect(error).toMatchObject({ retryAfterSeconds: 30 });
  });

  it('treats network failures and unreadable 2xx bodies as ambiguous provider errors', async () => {
    const down = createAndersendSender({
      apiKey: 'k',
      baseUrl: 'https://x.dev',
      fetch: vi.fn().mockRejectedValue(new TypeError('fetch failed')),
    });
    await expect(down.send(message)).rejects.toMatchObject({ kind: 'provider' });
    const garbled = createAndersendSender({
      apiKey: 'k',
      baseUrl: 'https://x.dev',
      fetch: vi.fn().mockResolvedValue(new Response('ok', { status: 202 })),
    });
    await expect(garbled.send(message)).rejects.toMatchObject({ kind: 'provider', status: 202 });
  });

  it('end to end: a 503 from the API becomes a retryable 503 for the visitor', async () => {
    const sender = createAndersendSender({
      apiKey: 'k',
      baseUrl: 'https://x.dev',
      fetch: vi.fn().mockResolvedValue(json({}, { status: 503 })),
    });
    const out = await sendViaAndersend(sender, input, config);
    expect(out.status).toBe(503);
  });
});
