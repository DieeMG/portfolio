import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { invisibleTestSitekey, tokenField } from '../src/data/turnstile.mjs';
import worker from '../workers/contact.mjs';
import {
  turnstileTestSecret,
  turnstileTestToken,
} from '../workers/turnstile.mjs';

const base = new URL(process.env.DG_BASE_URL ?? 'http://127.0.0.1:4397');
assert.equal(base.protocol, 'http:');
assert.equal(base.hostname, '127.0.0.1');
const endpoint = new URL('/api/contact', base);
const fields = {
  name: 'QA',
  surname: 'Test',
  email: 'visitor@example.invalid',
  phone: '+1 202 555 0142',
  message: 'Synthetic Turnstile test message.',
};

async function verifyWorker() {
  const host = 'portfolio.example.invalid';
  const origin = `https://${host}`;
  const production = {
    CONTACT_FROM: 'sender@example.invalid',
    CONTACT_TO: 'inbox@example.invalid',
    CONTACT_RATE: { limit: async () => ({ success: true }) },
    CONTACT_EMAIL: { send: async () => ({ messageId: 'local-qa' }) },
    TURNSTILE_HOSTNAME: host,
    TURNSTILE_SECRET: 'fixture-secret',
  };
  const originalFetch = globalThis.fetch;
  const valid = { success: true, action: 'contact', hostname: host };
  try {
    for (const [overrides, token, reply, expected, expectedChecks] of [
      [{}, 'fixture-token', valid, 200, 1],
      [{}, 'fixture-token', { ...valid, action: 'signup' }, 403, 1],
      [
        {},
        'fixture-token',
        { ...valid, hostname: 'wrong.example.invalid' },
        403,
        1,
      ],
      [{}, 'fixture-token', { success: true, hostname: host }, 403, 1],
      [
        {},
        'fixture-token',
        { success: false, 'error-codes': ['timeout-or-duplicate'] },
        403,
        1,
      ],
      [{}, 'fixture-token', null, 503, 1],
      [{}, '', valid, 403, 0],
      [{}, turnstileTestToken, valid, 403, 0],
      [{}, 'x'.repeat(2049), valid, 403, 0],
      [{ TURNSTILE_SECRET: '' }, 'fixture-token', valid, 503, 0],
      [{ TURNSTILE_HOSTNAME: '' }, 'fixture-token', valid, 503, 0],
      [
        { TURNSTILE_SECRET: turnstileTestSecret },
        'fixture-token',
        valid,
        503,
        0,
      ],
      [
        { TURNSTILE_MODE: 'local-test', TURNSTILE_SECRET: turnstileTestSecret },
        'fixture-token',
        valid,
        503,
        0,
      ],
    ]) {
      let verifies = 0;
      let emails = 0;
      globalThis.fetch = async (url, options) => {
        verifies++;
        assert.equal(
          String(url),
          'https://challenges.cloudflare.com/turnstile/v0/siteverify',
        );
        assert.equal(options.method, 'POST');
        assert.deepEqual(Object.fromEntries(options.body), {
          secret: production.TURNSTILE_SECRET,
          response: token,
        });
        if (!reply) throw new Error('Siteverify unavailable');
        return Response.json(reply);
      };
      const env = {
        ...production,
        ...overrides,
        CONTACT_EMAIL: {
          send: async () => {
            emails++;
            return { messageId: 'local-qa' };
          },
        },
      };
      const body = new URLSearchParams(fields);
      if (token) body.set(tokenField, token);
      const response = await worker.fetch(
        new Request(origin + '/api/contact', {
          method: 'POST',
          headers: { Origin: origin },
          body,
        }),
        env,
      );
      assert.equal(response.status, expected);
      assert.equal(verifies, expectedChecks);
      assert.equal(emails, expected === 200 ? 1 : 0);
    }
  } finally {
    globalThis.fetch = originalFetch;
  }
}

await verifyWorker();

const apiUrl =
  'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
const apiStub = `
  window.turnstileQA = { renders: 0, executions: 0 };
  window.turnstile = {
    render(_node, options) {
      window.turnstileQA.renders++;
      window.turnstileQA.options = options;
      return 'qa-widget';
    },
    execute() { window.turnstileQA.executions++; },
    remove() {},
  };
`;
const browser = await chromium.launch();
try {
  for (const [path, busyLabel] of [
    ['/#contacto', 'Enviando mensaje...'],
    ['/en/#contact', 'Sending message...'],
  ]) {
    const page = await browser.newPage({ reducedMotion: 'reduce' });
    let loads = 0;
    let posts = 0;
    let pendingReply;
    await page.route(apiUrl, (route) => {
      loads++;
      return loads === 1
        ? route.abort()
        : route.fulfill({
            contentType: 'application/javascript',
            body: apiStub,
          });
    });
    await page.route(endpoint.href, async (route) => {
      posts++;
      const body = new URLSearchParams(route.request().postData());
      assert.equal(body.get(tokenField), 'test-token');
      assert.equal(body.get('message'), fields.message);
      await new Promise((resolve) => {
        pendingReply = resolve;
      });
      await route.fulfill(
        posts === 1
          ? { status: 403, json: { ok: false, code: 'verification' } }
          : { status: 200, json: { ok: true } },
      );
    });
    assert.equal((await page.goto(new URL(path, base).href)).status(), 200);
    const form = page.locator('.contact-form');
    const submit = form.locator('button[type=submit]');
    const message = form.locator('#contact-message');
    const verificationError = form.locator('.is-verification-error');
    await form.waitFor();
    assert.equal(
      await form
        .locator('[data-contact-turnstile]')
        .getAttribute('data-sitekey'),
      invisibleTestSitekey,
    );
    for (const [key, value] of Object.entries(fields))
      await form.locator('#contact-' + key).fill(value);
    const hasError = async () => {
      await verificationError.waitFor();
      assert.equal(await message.inputValue(), fields.message);
      assert.ok(await submit.isEnabled());
    };

    await submit.click();
    await hasError();
    assert.equal(posts, 0);
    await submit.click();
    await page.waitForFunction(() => window.turnstileQA?.executions === 1);
    await page.evaluate(() => window.turnstileQA.options['expired-callback']());
    await hasError();
    assert.equal(posts, 0);
    await submit.click();
    await page.waitForFunction(() => window.turnstileQA?.executions === 2);
    await page.evaluate(() => window.turnstileQA.options.callback(''));
    await hasError();
    assert.equal(posts, 0);

    for (const attempt of [1, 2]) {
      await submit.click();
      await page.waitForFunction(
        (count) => window.turnstileQA.executions === count,
        attempt + 2,
      );
      const options = await page.evaluate(() => {
        const { sitekey, action, execution } = window.turnstileQA.options;
        return { sitekey, action, execution };
      });
      assert.deepEqual(options, {
        sitekey: invisibleTestSitekey,
        action: 'contact',
        execution: 'execute',
      });
      assert.ok(await submit.isDisabled());
      assert.equal(await submit.innerText(), busyLabel);
      const bounds = await submit.boundingBox();
      await page.mouse.click(
        bounds.x + bounds.width / 2,
        bounds.y + bounds.height / 2,
      );
      await form.locator('#contact-name').press('Enter');
      assert.equal(
        await page.evaluate(() => window.turnstileQA.executions),
        attempt + 2,
      );
      assert.equal(posts, attempt - 1);
      const sent = page.waitForRequest(endpoint.href);
      await page.evaluate(() =>
        window.turnstileQA.options.callback('test-token'),
      );
      await sent;
      await form.locator('#contact-name').press('Enter');
      assert.ok(await submit.isDisabled());
      assert.equal(posts, attempt);
      pendingReply();
      if (attempt === 1) await hasError();
      else {
        await form.locator('.is-success').waitFor();
        assert.equal(await message.inputValue(), '');
      }
    }
    assert.equal(loads, 2);
    assert.equal(posts, 2);
    await page.close();
  }
} finally {
  await browser.close();
}
console.log(
  'Turnstile: Siteverify, acción, hostname, rechazo, reintentos y bloqueo de envío verificados en ES/EN.',
);
