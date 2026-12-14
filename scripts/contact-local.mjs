import { appendFile } from 'node:fs/promises';
import {
  maxContactBodyBytes,
  readContact,
  validateContact,
} from '../src/data/contact-contract.mjs';
import { tokenField } from '../src/data/turnstile.mjs';
import {
  turnstileTestSecret,
  verifyContactToken,
} from '../workers/turnstile.mjs';

const loopback = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1']);

export function localContact({ file, recipient }) {
  const localRecipient = /^[^\s@]+@[^\s@]+\.invalid$/i.test(recipient ?? '');
  const attempts = [];

  function reply(response, status, body) {
    response.writeHead(status, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    });
    response.end(JSON.stringify(body));
  }

  async function middleware(request, response, next) {
    if (request.url?.split('?')[0] !== '/api/contact') return next();
    if (request.method !== 'POST') {
      response.setHeader('Allow', 'POST');
      return reply(response, 405, { ok: false });
    }
    if (!file || !localRecipient) return reply(response, 503, { ok: false });
    const origin = request.headers.origin;
    if (
      !loopback.has(request.socket.remoteAddress) ||
      (origin && origin !== `http://${request.headers.host}`) ||
      !/^(127\.0\.0\.1|localhost|\[::1\])(?::\d+)?$/.test(
        request.headers.host ?? '',
      )
    ) {
      return reply(response, 403, { ok: false });
    }
    if (
      request.headers['content-type']?.split(';')[0] !==
      'application/x-www-form-urlencoded'
    ) {
      return reply(response, 415, { ok: false });
    }
    if (Number(request.headers['content-length']) > maxContactBodyBytes) {
      return reply(response, 413, { ok: false });
    }
    const now = Date.now();
    while (attempts.length && attempts[0] <= now - 60000) attempts.shift();
    if (attempts.length >= 12) {
      response.setHeader('Retry-After', '60');
      return reply(response, 429, { ok: false });
    }
    attempts.push(now);

    try {
      const chunks = [];
      let length = 0;
      for await (const chunk of request) {
        length += chunk.length;
        if (length > maxContactBodyBytes) {
          reply(response, 413, { ok: false });
          return;
        }
        chunks.push(chunk);
      }

      const form = new URLSearchParams(Buffer.concat(chunks).toString('utf8'));
      if (form.get('website')?.trim())
        return reply(response, 400, { ok: false });
      const contact = readContact(form);
      const fields = validateContact(contact);
      if (fields.length) return reply(response, 422, { ok: false, fields });
      const verification = await verifyContactToken(
        form.get(tokenField),
        new URL(`http://${request.headers.host}`),
        { TURNSTILE_MODE: 'local-test', TURNSTILE_SECRET: turnstileTestSecret },
      );
      if (verification !== 200)
        return reply(response, verification, {
          ok: false,
          code: 'verification',
        });
      const language = form.get('language') === 'en' ? 'en' : 'es';

      await appendFile(
        file,
        JSON.stringify({ recipient, language, ...contact }) + '\n',
        {
          encoding: 'utf8',
          mode: 0o600,
        },
      );
      return reply(response, 200, { ok: true });
    } catch {
      if (!response.headersSent) reply(response, 503, { ok: false });
    }
  }

  return {
    name: 'portfolio-local-contact',
    configureServer(server) {
      server.middlewares.use(middleware);
    },
  };
}
