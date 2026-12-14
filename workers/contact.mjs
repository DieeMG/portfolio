import {
  inquiryTypes,
  maxContactBodyBytes,
  readContact,
  validateContact,
} from '../src/data/contact-contract.mjs';
import { tokenField } from '../src/data/turnstile.mjs';
import { respondWithLanguage } from './language.mjs';
import { verifyContactToken } from './turnstile.mjs';

function reply(status, body, headers) {
  const responseHeaders = new Headers(headers);
  responseHeaders.set('Cache-Control', 'no-store');
  responseHeaders.set('X-Content-Type-Options', 'nosniff');
  return Response.json(body, { status, headers: responseHeaders });
}

async function readBody(request) {
  if (!request.body) return '';
  if (Number(request.headers.get('content-length')) > maxContactBodyBytes) {
    return null;
  }

  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let bytes = 0;
  let text = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return text + decoder.decode();
      bytes += value.byteLength;
      if (bytes > maxContactBodyBytes) {
        await reader.cancel();
        return null;
      }
      text += decoder.decode(value, { stream: true });
    }
  } finally {
    reader.releaseLock();
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/language') return respondWithLanguage(request);
    if (url.pathname !== '/api/contact') return env.ASSETS.fetch(request);
    if (request.method !== 'POST') {
      return reply(405, { ok: false }, { Allow: 'POST' });
    }
    if (request.headers.get('origin') !== url.origin) {
      return reply(403, { ok: false });
    }
    if (
      request.headers
        .get('content-type')
        ?.split(';')[0]
        .trim()
        .toLowerCase() !== 'application/x-www-form-urlencoded'
    ) {
      return reply(415, { ok: false });
    }

    const to = env.CONTACT_TO?.trim();
    const from = env.CONTACT_FROM?.trim();
    if (!to || !from) return reply(503, { ok: false });

    try {
      const key = request.headers.get('cf-connecting-ip') || 'anonymous';
      if (!(await env.CONTACT_RATE.limit({ key })).success) {
        return reply(429, { ok: false }, { 'Retry-After': '60' });
      }

      const body = await readBody(request);
      if (body === null) return reply(413, { ok: false });
      const params = new URLSearchParams(body);
      if (params.get('website')?.trim()) return reply(400, { ok: false });

      const contact = readContact(params);
      const fields = validateContact(contact);
      if (fields.length) return reply(422, { ok: false, fields });
      const verification = await verifyContactToken(
        params.get(tokenField),
        url,
        env,
      );
      if (verification !== 200)
        return reply(verification, { ok: false, code: 'verification' });

      const language = params.get('language') === 'en' ? 'en' : 'es';
      const isSpanish = language === 'es';
      const details = [
        isSpanish ? 'Idioma: ES' : 'Language: EN',
        `${isSpanish ? 'Nombre y apellido' : 'Name'}: ${contact.name} ${contact.surname}`,
        `Email: ${contact.email}`,
      ];
      if (contact.phone) {
        details.push(`${isSpanish ? 'Teléfono' : 'Phone'}: ${contact.phone}`);
      }
      if (contact.type) {
        details.push(
          `${isSpanish ? 'Tipo de consulta' : 'Inquiry type'}: ${inquiryTypes[contact.type][language]}`,
        );
      }
      const result = await env.CONTACT_EMAIL.send({
        to,
        from,
        replyTo: contact.email,
        subject: isSpanish ? 'Consulta del portfolio' : 'Portfolio inquiry',
        text: [...details, '', contact.message].join('\n'),
      });
      return result?.messageId
        ? reply(200, { ok: true })
        : reply(503, { ok: false });
    } catch {
      return reply(503, { ok: false });
    }
  },
};
