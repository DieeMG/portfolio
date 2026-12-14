import assert from 'node:assert/strict';
import { mkdir, readFile, rename, rmdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { chromium } from 'playwright';

const require = createRequire(import.meta.url);
const base = process.env.DG_BASE_URL || 'http://localhost:4387';
const output = process.env.DG_QA_DIR || '.impeccable/review';
const inbox = process.env.DG_CONTACT_LOCAL_FILE;
const whatsapp = process.env.DG_QA_WHATSAPP !== 'off';
const browser = await chromium.launch({
  ...(process.env.DG_CHROMIUM_PATH
    ? { executablePath: process.env.DG_CHROMIUM_PATH }
    : {}),
});
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  reducedMotion: 'reduce',
  permissions: ['clipboard-read', 'clipboard-write'],
});
const page = await context.newPage();
const errors = [];
const report = {
  widths: [],
  accessibility: [],
  navigation: [],
  contact: [],
  assets: [],
  errors,
};
let expectedFailure = false;
page.on('pageerror', (error) => errors.push(error.message));
page.on('response', (response) => {
  if (
    response.status() >= 400 &&
    !(expectedFailure && response.url().endsWith('/api/contact'))
  ) {
    errors.push(`${response.status()} ${response.url()}`);
  }
});
page.on('console', (message) => {
  if (message.type() === 'error' && !expectedFailure)
    errors.push(message.text());
});

const locales = [
  {
    key: 'es',
    lang: 'es-AR',
    path: '/',
    top: 'inicio',
    services: 'servicios',
    about: 'sobre-mi',
    contact: 'contacto',
    whatsapp: 'Hola Diego, te escribo desde tu portfolio.',
  },
  {
    key: 'en',
    lang: 'en',
    path: '/en/',
    top: 'top',
    services: 'services',
    about: 'about',
    contact: 'contact',
    whatsapp: "Hi Diego, I'm reaching out from your portfolio.",
  },
];

const fake = {
  name: 'Portfolio QA',
  email: 'qa@example.invalid',
  message: 'Synthetic inquiry for local verification only.',
};
const input = (field) => page.locator(`#contact-${field}`);
const fillForm = async () => {
  for (const [field, value] of Object.entries(fake))
    await input(field).fill(value);
  await input('type').selectOption('application');
};

try {
  await mkdir(output, { recursive: true });
  for (const locale of locales) {
    const { key, lang, path, top, services, about, contact } = locale;
    await page.goto(base + path);
    await page.locator('.contact-form').waitFor();
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.locator('html').getAttribute('lang'), lang);
    assert.equal(
      await page.locator('link[rel="canonical"]').getAttribute('href'),
      'https://diegogelvez.ar' + path,
    );
    for (const [hreflang, href] of [
      ['es-AR', '/'],
      ['en', '/en/'],
      ['x-default', '/'],
    ]) {
      assert.equal(
        await page
          .locator(`head link[hreflang="${hreflang}"]`)
          .getAttribute('href'),
        'https://diegogelvez.ar' + href,
      );
    }
    assert.equal(await page.locator('h1').count(), 1);
    assert.equal(await page.locator('main > section').count(), 7);
    assert.equal(await page.locator('.specialty-item').count(), 5);
    assert.equal(await page.locator('.process-step').count(), 4);
    assert.equal(
      await page.locator('.hero-actions a').last().getAttribute('href'),
      `/cv-diego-gelvez-${key}.pdf`,
    );
    assert.equal(
      await page.locator('.contact-downloads a').first().getAttribute('href'),
      `/cv-diego-gelvez-${key}.pdf`,
    );
    assert.equal(
      await page
        .locator('.lang-switch [aria-current="page"]')
        .getAttribute('href'),
      path,
    );

    for (const width of [
      360, 390, 430, 768, 900, 1024, 1100, 1120, 1240, 1280, 1360, 1440, 1536,
    ]) {
      await page.setViewportSize({ width, height: width < 761 ? 844 : 1000 });
      await page.evaluate(
        () =>
          new Promise((resolve) => {
            requestAnimationFrame(() => requestAnimationFrame(resolve));
          }),
      );
      const layout = await page.evaluate(() => {
        const rect = (selector) =>
          document.querySelector(selector).getBoundingClientRect();
        const brand = rect('.brand');
        const dock = rect('.dock');
        const switcher = rect('.lang-switch');
        const overflow = [
          ...document.querySelectorAll('main *, .dock a, .lang-switch a'),
        ]
          .filter((element) => {
            const box = element.getBoundingClientRect();
            return (
              box.width &&
              (box.right > innerWidth + 1 || box.left < -1) &&
              !element.classList.contains('sr-only')
            );
          })
          .map((element) => element.className);
        const labelsFit = [
          ...document.querySelectorAll('.dock-primary span'),
        ].every(
          (label) =>
            label.getBoundingClientRect().width <=
            label.parentElement.clientWidth,
        );
        return {
          scroll: document.documentElement.scrollWidth,
          overflow,
          labelsFit,
          headerFits:
            innerWidth <= 760 ||
            (brand.right <= dock.left && dock.right <= switcher.left),
          formFont: parseFloat(
            getComputedStyle(document.querySelector('#contact-message'))
              .fontSize,
          ),
        };
      });
      assert.ok(
        layout.scroll <= width &&
          layout.overflow.length === 0 &&
          layout.headerFits &&
          layout.labelsFit &&
          layout.formFont >= 16,
        JSON.stringify({ key, width, layout }),
      );
      report.widths.push({ key, width });
    }

    for (const width of [360, 1440]) {
      await page.setViewportSize({ width, height: width < 761 ? 844 : 1000 });
      await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
      const violations = await page.evaluate(async () =>
        (
          await window.axe.run(document, {
            runOnly: {
              type: 'tag',
              values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'],
            },
          })
        ).violations.map(({ id, nodes }) => ({
          id,
          nodes: nodes.map(({ target }) => target),
        })),
      );
      report.accessibility.push({ key, width, violations });
      assert.deepEqual(violations, []);
      await page.screenshot({
        path: join(output, `${key}-${width}.png`),
        fullPage: true,
      });
    }

    const hashes = await page
      .locator('a[href^="#"]')
      .evaluateAll((anchors) => [
        ...new Set(anchors.map((anchor) => anchor.hash)),
      ]);
    for (const hash of hashes)
      assert.equal(await page.locator(hash).count(), 1, hash);
    await page.setViewportSize({ width: 360, height: 844 });
    await page.keyboard.press('Tab');
    assert.ok(await page.locator('.skip-link:focus-visible').count());
    await page.keyboard.press('Enter');
    assert.ok(await page.locator('main:focus').count());
    assert.equal(
      await page
        .locator('.dock [data-section][aria-current]')
        .getAttribute('data-section'),
      top,
    );
    assert.ok(
      await page.locator(`.dock-primary[href="#${services}"]`).isVisible(),
    );
    const more = page.locator('.dock-more');
    const summary = more.locator('summary');
    await summary.focus();
    await page.keyboard.press('Enter');
    assert.equal(await more.getAttribute('open'), '');
    await page.keyboard.press('Tab');
    assert.ok(await more.locator('nav a:focus-visible').count());
    await page.keyboard.press('Escape');
    assert.equal(await more.getAttribute('open'), null);
    assert.ok(
      await summary.evaluate((node) => node === document.activeElement),
    );
    await page.keyboard.press('Enter');
    await page.locator('.brand-mark').click();
    assert.equal(await more.getAttribute('open'), null);
    await summary.focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await page.waitForURL(`**/#${about}`);
    assert.ok(await page.locator(`#${about}:focus`).count());
    await page.waitForFunction(
      (id) =>
        document.querySelector(
          `.dock-more [data-section="${id}"][aria-current="location"]`,
        ),
      about,
    );
    await page.evaluate(
      (id) => document.getElementById(id).scrollIntoView(),
      services,
    );
    await page.waitForFunction(
      (id) =>
        document.querySelector(
          `.dock [data-section="${id}"][aria-current="location"]`,
        ),
      services,
    );
    assert.equal(
      await page.evaluate(
        () => getComputedStyle(document.documentElement).scrollBehavior,
      ),
      'auto',
    );
    report.navigation.push(key);
    if (key === 'es') {
      for (const [alias, canonical] of [
        ['especialidades', 'servicios'],
        ['ia', 'metodologia'],
      ]) {
        await page.goto(`${base}/#${alias}`);
        await page.waitForFunction(
          (id) =>
            document.querySelector(
              `[data-section="${id}"][aria-current="location"]`,
            ),
          canonical,
        );
      }
    }

    await page.locator(`.dock-primary[href="#${contact}"]`).click();
    await page.waitForURL(`**/#${contact}`);
    const button = page.locator('.contact-form button[type="submit"]');
    const success = page.locator('.form-feedback .is-success');
    const failure = page.locator('.form-feedback .is-error');
    await button.click();
    assert.ok(
      await input('name').evaluate((node) => node === document.activeElement),
    );
    for (const field of ['name', 'email', 'message']) {
      assert.equal(await input(field).getAttribute('aria-invalid'), 'true');
      assert.equal(
        await input(field).getAttribute('aria-describedby'),
        `contact-${field}-error`,
      );
    }
    await fillForm();
    assert.equal(await input('name').getAttribute('aria-invalid'), null);
    assert.equal(await input('email').getAttribute('aria-invalid'), null);
    assert.equal(await input('message').getAttribute('aria-invalid'), null);
    await page.locator('[data-copy-email]').click();
    await page.waitForFunction(
      () =>
        document.querySelector('[data-copy-email]').dataset.copied === 'true',
    );
    assert.equal(
      await page.evaluate(() => navigator.clipboard.readText()),
      'hola@diegogelvez.ar',
    );
    assert.equal(
      await page.locator('.contact-links a[href^="https://wa.me/"]').count(),
      Number(whatsapp),
    );
    if (whatsapp) {
      const href = await page
        .locator('.contact-links a[href^="https://wa.me/"]')
        .getAttribute('href');
      assert.ok(new URL(href).pathname.endsWith('6724'));
      assert.equal(new URL(href).searchParams.get('text'), locale.whatsapp);
    }

    if (inbox) {
      let release;
      const pending = new Promise((resolve) => {
        release = resolve;
      });
      await page.route(
        '**/api/contact',
        async (route) => {
          await pending;
          await route.continue();
        },
        { times: 1 },
      );
      await button.click();
      assert.equal(await button.getAttribute('aria-busy'), 'true');
      assert.ok(await button.isDisabled());
      release();
      await success.waitFor();
      assert.equal(await input('name').inputValue(), '');
      const records = (await readFile(inbox, 'utf8'))
        .trim()
        .split('\n')
        .map((line) => JSON.parse(line));
      assert.deepEqual(records.at(-1), {
        recipient: process.env.DG_CONTACT_RECIPIENT,
        language: key,
        ...fake,
        type: 'application',
      });
      await fillForm();

      const moved = inbox + '.qa-backup';
      await rename(inbox, moved);
      try {
        await mkdir(inbox);
        expectedFailure = true;
        await button.click();
        await failure.waitFor();
      } finally {
        await rmdir(inbox);
        await rename(moved, inbox);
      }
    } else {
      await button.click();
      await failure.waitFor();
    }
    assert.ok(!(await success.isVisible()));
    assert.equal(await input('message').inputValue(), fake.message);
    assert.equal(await input('type').inputValue(), 'application');
    assert.equal(await failure.locator('a[href^="mailto:"]').count(), 1);
    assert.equal(
      await failure.locator('a[href^="https://wa.me/"]').count(),
      Number(whatsapp),
    );
    await page.screenshot({ path: join(output, `${key}-form-error.png`) });
    await page.locator('.contact-email').focus();
    const contactControls = [
      '[data-copy-email]',
      ...(whatsapp ? ['.contact-links a[href^="https://wa.me/"]'] : []),
      '.contact-links a[href^="https://www.linkedin.com/"]',
      '.contact-links a[href^="https://github.com/"]',
      '.contact-downloads a:first-child',
      '.contact-downloads a:last-child',
      '#contact-name',
      '#contact-email',
      '#contact-type',
      '#contact-message',
      '.contact-form button[type="submit"]',
    ];
    for (const selector of contactControls) {
      await page.keyboard.press('Tab');
      assert.equal(
        await page.locator(`${selector}:focus-visible`).count(),
        1,
        selector,
      );
    }
    await page.keyboard.press('Shift+Tab');
    assert.equal(
      await page.locator('#contact-message:focus-visible').count(),
      1,
    );

    await page.emulateMedia({ forcedColors: 'active' });
    assert.equal(
      await input('type').evaluate((node) => getComputedStyle(node).appearance),
      'auto',
    );
    await page.emulateMedia({ forcedColors: 'none' });
    expectedFailure = false;
    report.contact.push({
      key,
      localDelivery: !!inbox,
      preservedInput: true,
      whatsapp,
    });

    await page.locator(`.lang-switch a:not([aria-current])`).click();
    const other = locales.find((item) => item.key !== key);
    await page.waitForURL(base + other.path);
    assert.equal(await page.locator('html').getAttribute('lang'), other.lang);
  }

  if (inbox) {
    const post = (form, headers) =>
      context.request.post(base + '/api/contact', { form, headers });
    const countBefore = (await readFile(inbox, 'utf8'))
      .trim()
      .split('\n').length;
    assert.equal(
      (await context.request.get(base + '/api/contact')).status(),
      405,
    );
    assert.equal(
      (await post(fake, { Origin: 'http://unrelated.invalid' })).status(),
      403,
    );
    assert.equal((await post({ ...fake, website: 'spam' })).status(), 400);
    const invalid = await post({
      name: '',
      email: 'invalid',
      type: 'unsupported',
      message: 'short',
    });
    assert.equal(invalid.status(), 422);
    assert.deepEqual((await invalid.json()).fields, [
      'name',
      'email',
      'type',
      'message',
    ]);
    assert.equal(
      (await post({ ...fake, message: 'x'.repeat(41000) })).status(),
      413,
    );
    const blocked = await Promise.all(
      Array.from({ length: 13 }, () => post({ ...fake, website: 'spam' })),
    );
    assert.ok(blocked.some((response) => response.status() === 429));
    assert.equal(
      (await readFile(inbox, 'utf8')).trim().split('\n').length,
      countBefore,
    );
    report.contact.push({
      server: [
        'method',
        'origin',
        'honeypot',
        'validation',
        'body limit',
        'rate limit',
      ],
    });
  }

  for (const path of [
    '/cv-diego-gelvez-es.pdf',
    '/cv-diego-gelvez-en.pdf',
    '/og-diego-gelvez-es.png',
    '/og-diego-gelvez-en.png',
    '/favicon.svg',
    '/robots.txt',
    '/sitemap.xml',
  ]) {
    const response = await page.request.get(base + path);
    assert.equal(response.status(), 200, path);
    if (path.endsWith('.pdf'))
      assert.equal((await response.body()).subarray(0, 4).toString(), '%PDF');
    report.assets.push(path);
  }

  const noJs = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  });
  const fallback = await noJs.newPage();
  for (const { path } of locales) {
    await fallback.goto(base + path);
    assert.ok(await fallback.locator('#navigation').isVisible());
    assert.ok(await fallback.locator('main').isVisible());
    assert.ok(await fallback.locator('.contact-email').isVisible());
    assert.ok(!(await fallback.locator('.contact-form').isVisible()));
  }
  await noJs.close();
  assert.deepEqual(errors, []);
} finally {
  await writeFile(
    join(output, 'verification.json'),
    JSON.stringify(report, null, 2),
  );
  await browser.close();
}

console.log(JSON.stringify(report, null, 2));
