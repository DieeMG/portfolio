import { contactAction, isLoopbackHostname } from '../src/data/turnstile.mjs';

// Published Cloudflare dummy key. Real secrets stay in Worker bindings.
export const turnstileTestSecret = '1x0000000000000000000000000000000AA';
export const turnstileTestToken = 'XXXX.DUMMY.TOKEN.XXXX';
const siteverifyUrl =
  'https://challenges.cloudflare.com/turnstile/v0/siteverify';

export async function verifyContactToken(token, url, env) {
  const secret = env.TURNSTILE_SECRET?.trim();
  const test = env.TURNSTILE_MODE === 'local-test';
  const expectedHostname = env.TURNSTILE_HOSTNAME?.trim().toLowerCase();
  if (test) {
    if (!isLoopbackHostname(url.hostname) || secret !== turnstileTestSecret)
      return 503;
  } else if (
    !secret ||
    /^[123]x0+AA$/.test(secret) ||
    !expectedHostname ||
    isLoopbackHostname(expectedHostname) ||
    expectedHostname !== url.hostname
  ) {
    return 503;
  }

  if (!token || token.length > 2048) return 403;
  const dummyToken = token === turnstileTestToken;
  if (test !== dummyToken) return 403;
  try {
    const response = await fetch(siteverifyUrl, {
      method: 'POST',
      body: new URLSearchParams({ secret, response: token }),
      signal: AbortSignal.timeout(7000),
    });
    if (!response.ok) return 503;

    const result = await response.json();
    if (result?.success !== true) return 403;

    // The dummy profile only works on loopback and has a fixed response.
    if (test) return result.hostname === 'example.com' ? 200 : 403;
    return result.action === contactAction &&
      result.hostname === expectedHostname
      ? 200
      : 403;
  } catch {
    return 503;
  }
}
