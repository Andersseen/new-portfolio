import { createError, defineEventHandler, readBody, setResponseStatus } from 'h3';

const escapeHtml = (value: string): string =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');

// Simple but practical email format check.
const isValidEmail = (email: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

/**
 * Sends a contact email from the portfolio form.
 *
 * - All user input is HTML-escaped before it is interpolated into the email.
 * - Field types, lengths and the email format are validated.
 * - Only POST is routed (the `.post.ts` suffix).
 * - A public form would also want rate limiting, a honeypot or a CAPTCHA against spam.
 */
export default defineEventHandler(async (event) => {
  const fail = (status: number, error: string) => {
    setResponseStatus(event, status);
    return { error };
  };

  const apiKey = process.env['RESEND_API_KEY'];
  if (!apiKey) return fail(500, 'RESEND_API_KEY is not configured');

  let body: Record<string, unknown>;
  try {
    body = (await readBody(event)) ?? {};
  } catch {
    return fail(400, 'Invalid JSON body');
  }

  const { name, email, message } = body;
  if (!name || !email || !message) return fail(400, 'Missing required fields');
  if (typeof name !== 'string' || typeof email !== 'string' || typeof message !== 'string') {
    return fail(400, 'Invalid field types');
  }
  if (name.length > 100) return fail(400, 'Name must be between 1 and 100 characters');
  if (email.length > 254 || !isValidEmail(email)) return fail(400, 'Invalid email address');
  if (message.length > 5000) return fail(400, 'Message must be between 1 and 5000 characters');

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: 'Portfolio Contact <onboarding@resend.dev>',
        to: ['andriipap01@gmail.com'],
        subject: `New Contact from ${escapeHtml(name)}`,
        reply_to: email,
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
      }),
    });
    const result = (await response.json().catch(() => ({}))) as { id?: string; message?: string };

    if (!response.ok) {
      console.error('Resend Error:', result);
      return fail(500, result.message ?? 'Email provider error');
    }
    return { message: 'Email sent successfully', id: result.id };
  } catch (error) {
    console.error('Server Error:', error);
    throw createError({ statusCode: 500, statusMessage: 'Internal Server Error' });
  }
});
