import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import worker from '../workers/contact.mjs';

const base = new URL(process.env.DG_BASE_URL ?? 'http://127.0.0.1:4397');
assert.equal(base.protocol, 'http:');
assert.equal(base.hostname, '127.0.0.1');
const endpoint = new URL('/api/language', base);

// Only this harness supplies synthetic metadata. The production Worker uses
// the runtime's request.cf and ignores client-supplied location headers.
function detect(country, method = 'GET') {
  const request = new Request(endpoint, {
    method,
    headers: { 'CF-IPCountry': 'US' },
  });
  if (country !== undefined) {
    Object.defineProperty(request, 'cf', { value: { country } });
  }
  return worker.fetch(request, {});
}

for (const [country, expected] of [
  ['AR', 'es'],
  ['ES', 'es'],
  ['GQ', 'es'],
  ['PR', 'es'],
  ['US', 'en'],
  ['BR', 'en'],
  ['FR', 'en'],
  ['XX', 'es'],
  ['T1', 'es'],
  [null, 'es'],
  [undefined, 'es'],
]) {
  const response = await detect(country);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { language: expected });
  assert.equal(response.headers.get('cache-control'), 'private, no-store');
  assert.equal(response.headers.get('cdn-cache-control'), 'no-store');
  assert.equal(
    response.headers.get('cloudflare-cdn-cache-control'),
    'no-store',
  );
}

const forbiddenMethod = await detect('AR', 'POST');
assert.equal(forbiddenMethod.status, 405);
assert.equal(forbiddenMethod.headers.get('allow'), 'GET');

const liveDetection = await fetch(endpoint);
assert.equal(liveDetection.status, 200);
assert.equal(liveDetection.headers.get('cache-control'), 'private, no-store');
assert.ok(['es', 'en'].includes((await liveDetection.json()).language));

for (const path of ['/', '/en/', '/favicon.svg']) {
  const response = await fetch(new URL(path, base), { redirect: 'manual' });
  assert.equal(response.status, 200);
  assert.ok(!response.headers.get('cache-control')?.includes('no-store'));
}

const browser = await chromium.launch();
try {
  for (const [country, path, lang] of [
    ['AR', '/', 'es-AR'],
    [undefined, '/', 'es-AR'],
    ['US', '/en/', 'en'],
  ]) {
    const page = await browser.newPage({ reducedMotion: 'reduce' });
    await page.route(endpoint.href, async (route) => {
      const response = await detect(country);
      await route.fulfill({
        status: response.status,
        headers: Object.fromEntries(response.headers),
        body: await response.text(),
      });
    });
    const detected = page.waitForResponse(endpoint.href);
    await page.goto(new URL('/?utm_source=qa', base).href);
    await detected;
    if (path === '/en/') {
      await page.waitForURL(new URL('/en/?utm_source=qa', base).href);
    }
    assert.equal(new URL(page.url()).pathname, path);
    assert.equal(new URL(page.url()).search, '?utm_source=qa');
    assert.equal(await page.locator('html').getAttribute('lang'), lang);
    await page.close();
  }

  const page = await browser.newPage({ reducedMotion: 'reduce' });
  let checks = 0;
  await page.route(endpoint.href, async (route) => {
    checks++;
    const response = await detect('US');
    await route.fulfill({
      status: response.status,
      headers: Object.fromEntries(response.headers),
      body: await response.text(),
    });
  });
  const href = (path) => new URL(path, base).href;
  const preference = () =>
    page.evaluate(() => localStorage.getItem('portfolio-language'));
  const keyboardSwitch = async (name, path) => {
    await page.getByRole('link', { name, exact: true }).focus();
    await page.keyboard.press('Enter');
    await page.waitForURL(href(path));
  };

  // An explicit English URL works without a detection request.
  await page.goto(href('/en/'));
  assert.equal(await preference(), null);
  assert.equal(checks, 0);
  await keyboardSwitch('Cambiar a español', '/');
  assert.equal(await preference(), 'es');
  await page.goto(href('/'));
  assert.equal(page.url(), href('/'));
  assert.equal(checks, 0);
  await page.goto(href('/en/'));
  assert.equal(await preference(), 'es');
  await page.goto(href('/'));
  await keyboardSwitch('Switch to English', '/en/');
  assert.equal(await preference(), 'en');
  await page.goto(href('/#servicios'));
  assert.equal(page.url(), href('/#servicios'));
  await page.goto(href('/'));
  await page.waitForURL(href('/en/'));
  assert.equal(checks, 0);

  for (const [path, lang, label] of [
    ['/?lang=es', 'es', 'Descargar CV'],
    ['/en/?lang=en', 'en', 'Download CV'],
  ]) {
    await page.goto(href(path));
    const link = page.getByRole('link', { name: label, exact: true });
    assert.equal(
      await link.getAttribute('href'),
      `/cv-diego-gelvez-${lang}.pdf`,
    );
    assert.notEqual(await link.getAttribute('download'), null);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      link.click(),
    ]);
    assert.equal(download.suggestedFilename(), `cv-diego-gelvez-${lang}.pdf`);
    assert.equal(
      (await readFile(await download.path())).subarray(0, 4).toString(),
      '%PDF',
    );
    assert.equal(await page.locator('.contact-downloads a').count(), 2);
    assert.equal(
      await page.locator('link[rel="canonical"]').getAttribute('href'),
      `https://diegogelvez.ar${lang === 'es' ? '/' : '/en/'}`,
    );
    assert.deepEqual(
      await page
        .locator('link[rel="alternate"][hreflang]')
        .evaluateAll((links) =>
          links.map((link) => [link.hreflang, link.href]),
        ),
      [
        ['es-AR', 'https://diegogelvez.ar/'],
        ['en', 'https://diegogelvez.ar/en/'],
        ['x-default', 'https://diegogelvez.ar/'],
      ],
    );
  }
  await page.close();

  const staticPage = await browser.newPage({ javaScriptEnabled: false });
  await staticPage.goto(href('/'));
  await staticPage
    .getByRole('link', { name: 'Switch to English', exact: true })
    .click();
  await staticPage.waitForURL(href('/en/?lang=en'));
  await staticPage
    .getByRole('link', { name: 'Cambiar a español', exact: true })
    .click();
  await staticPage.waitForURL(href('/?lang=es'));
  await staticPage.close();
} finally {
  await browser.close();
}
console.log(
  'Idioma: países, no-store, preferencia manual, enlaces nativos, SEO y ambas descargas verificados.',
);
