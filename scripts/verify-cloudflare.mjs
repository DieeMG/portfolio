import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { tokenField } from '../src/data/turnstile.mjs';
import worker from '../workers/contact.mjs';
import {
  turnstileTestSecret,
  turnstileTestToken,
} from '../workers/turnstile.mjs';

const base = new URL(process.env.DG_BASE_URL ?? 'http://127.0.0.1:8787');
assert.equal(base.protocol, 'http:');
assert.equal(base.hostname, '127.0.0.1');
const endpoint = new URL('/api/contact', base);
const fields = {
  name: 'Portfolio',
  surname: 'D’Álvarez de Prueba',
  email: 'visitor@example.invalid',
  phone: '+1 (202) 555-0142 ext. 7',
  type: 'project',
  message: 'Synthetic inquiry for local verification.',
};
const headers = {
  Origin: base.origin,
  'Content-Type': 'application/x-www-form-urlencoded',
};
function contactRequest(data, extraHeaders) {
  return new Request(endpoint, {
    method: 'POST',
    headers: { ...headers, ...extraHeaders },
    body: new URLSearchParams({
      [tokenField]: turnstileTestToken,
      ...data,
    }),
  });
}

const environment = {
  CONTACT_FROM: 'portfolio@example.invalid',
  CONTACT_TO: 'inbox@example.invalid',
  TURNSTILE_MODE: 'local-test',
  TURNSTILE_SECRET: turnstileTestSecret,
  CONTACT_RATE: { limit: async () => ({ success: true }) },
  CONTACT_EMAIL: {
    send: async () => {
      throw new Error('Rejected transport');
    },
  },
};
const failed = await worker.fetch(contactRequest(fields), environment);
assert.equal(failed.status, 503);
assert.deepEqual(await failed.clone().json(), { ok: false });
const missing = await worker.fetch(contactRequest(fields), {
  ...environment,
  CONTACT_TO: '',
});
assert.equal(missing.status, 503);
const noReceipt = await worker.fetch(contactRequest(fields), {
  ...environment,
  CONTACT_EMAIL: { send: async () => ({}) },
});
assert.equal(noReceipt.status, 503);

const sentMessages = [];
const recordedEnvironment = {
  ...environment,
  CONTACT_EMAIL: {
    send: async (message) => {
      sentMessages.push(message);
      return { messageId: 'test-message-id' };
    },
  },
};
const accepted = await worker.fetch(
  contactRequest({
    ...fields,
    to: 'other@example.invalid',
    from: 'other@example.invalid',
    language: 'en',
  }),
  recordedEnvironment,
);
assert.equal(accepted.status, 200);
assert.deepEqual(sentMessages[0], {
  to: environment.CONTACT_TO,
  from: environment.CONTACT_FROM,
  replyTo: fields.email,
  subject: 'Portfolio inquiry',
  text: [
    'Language: EN',
    `Name: ${fields.name} ${fields.surname}`,
    `Email: ${fields.email}`,
    `Phone: ${fields.phone}`,
    'Inquiry type: New project',
    '',
    fields.message,
  ].join('\n'),
});

const { phone, type, ...requiredFields } = fields;
assert.equal(
  (await worker.fetch(contactRequest(requiredFields), recordedEnvironment))
    .status,
  200,
);
assert.deepEqual(sentMessages[1], {
  to: environment.CONTACT_TO,
  from: environment.CONTACT_FROM,
  replyTo: fields.email,
  subject: 'Consulta del portfolio',
  text: [
    'Idioma: ES',
    `Nombre y apellido: ${fields.name} ${fields.surname}`,
    `Email: ${fields.email}`,
    '',
    fields.message,
  ].join('\n'),
});

const rejected = await worker.fetch(
  contactRequest({ ...fields, surname: '', phone: 'line\nbreak' }),
  recordedEnvironment,
);
assert.equal(rejected.status, 422);
const rejectedBody = await rejected.json();
assert.deepEqual(rejectedBody, { ok: false, fields: ['surname', 'phone'] });
assert.equal(sentMessages.length, 2);

const browser = await chromium.launch({
  ...(process.env.DG_CHROMIUM_PATH
    ? { executablePath: process.env.DG_CHROMIUM_PATH }
    : {}),
});
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  for (const [path, lang, choices] of [
    [
      '/#contacto',
      'es-AR',
      [
        'Seleccioná una opción',
        'Nuevo proyecto',
        'Mantenimiento y soporte',
        'Oportunidad laboral o colaboración',
        'Otra consulta',
      ],
    ],
    [
      '/en/#contact',
      'en',
      [
        'Select an option',
        'New project',
        'Maintenance and support',
        'Job opportunity or collaboration',
        'Other inquiry',
      ],
    ],
  ]) {
    const response = await page.goto(new URL(path, base).href);
    assert.equal(response.status(), 200);
    assert.equal(await page.locator('html').getAttribute('lang'), lang);
    const form = page.locator('.contact-form');
    assert.equal(await form.getAttribute('data-endpoint'), '/api/contact');
    const submit = form.locator('button[type="submit"]');
    const control = (field) => form.locator('#contact-' + field);
    const fill = async (values) => {
      for (const [field, value] of Object.entries(values)) {
        if (field === 'type') await control(field).selectOption(value);
        else await control(field).fill(value);
      }
    };
    const assertValues = async (values) => {
      for (const [field, value] of Object.entries(values)) {
        assert.equal(await control(field).inputValue(), value);
      }
    };

    assert.deepEqual(
      await form
        .locator('.field label')
        .evaluateAll((labels) =>
          labels.map((label) => label.htmlFor.replace('contact-', '')),
        ),
      Object.keys(fields),
    );
    for (const [field, autocomplete] of [
      ['name', 'given-name'],
      ['surname', 'family-name'],
      ['email', 'email'],
      ['phone', 'tel'],
    ]) {
      assert.equal(
        await control(field).getAttribute('autocomplete'),
        autocomplete,
      );
    }
    assert.equal(await control('phone').getAttribute('type'), 'tel');
    assert.equal(await control('phone').getAttribute('pattern'), null);
    assert.equal(await control('phone').getAttribute('placeholder'), null);
    assert.deepEqual(
      await control('type').locator('option').allTextContents(),
      choices,
    );
    assert.deepEqual(
      await control('type')
        .locator('option')
        .evaluateAll((options) => options.map((option) => option.value)),
      ['', 'project', 'maintenance', 'collaboration', 'other'],
    );

    await submit.click();
    assert.equal(await page.locator(':focus').getAttribute('name'), 'name');
    assert.deepEqual(
      await form
        .locator('[aria-invalid="true"]')
        .evaluateAll((inputs) => inputs.map((input) => input.name)),
      Object.keys(requiredFields),
    );
    assert.ok(
      await control('name').evaluate((input) => {
        const style = getComputedStyle(input);
        return input.matches(':focus-visible') && style.outlineStyle !== 'none';
      }),
    );
    for (const field of Object.keys(fields).slice(1)) {
      await page.keyboard.press('Tab');
      assert.equal(await page.locator(':focus').getAttribute('name'), field);
    }

    await fill(lang === 'es-AR' ? requiredFields : fields);
    const sent = page.waitForResponse(
      (response) => response.url() === endpoint.href,
    );
    await submit.click();
    const result = await sent;
    assert.equal(result.status(), 200);
    assert.deepEqual(await result.json(), { ok: true });
    await form.locator('.is-success').waitFor();
    await assertValues(
      Object.fromEntries(Object.keys(fields).map((field) => [field, ''])),
    );

    await page.route(
      endpoint.href,
      (route) => route.fulfill({ status: rejected.status, json: rejectedBody }),
      { times: 1 },
    );
    await fill(fields);
    await submit.click();
    await control('surname').locator('..').locator('.field-error').waitFor();
    assert.equal(await page.locator(':focus').getAttribute('name'), 'surname');
    assert.equal(
      await control('surname').getAttribute('aria-describedby'),
      'contact-surname-error',
    );
    assert.equal(await control('phone').getAttribute('aria-invalid'), 'true');
    await assertValues(fields);

    // Inject the response of the actual handler with its mail binding failing.
    await page.route(
      endpoint.href,
      (route) =>
        route.fulfill({
          status: failed.status,
          headers: Object.fromEntries(failed.headers),
          json: { ok: false },
        }),
      { times: 1 },
    );
    await submit.click();
    await form.locator('.is-error').waitFor();
    await assertValues(fields);
    assert.equal(
      await form.locator('.is-error a[href^="mailto:"]').getAttribute('href'),
      'mailto:hola@diegogelvez.ar',
    );
    console.log(
      `${path} ${lang}: entrega simulada y error con datos preservados`,
    );
  }
} finally {
  await browser.close();
}

assert.equal((await fetch(endpoint)).status, 405);
assert.equal(
  (await fetch(contactRequest(fields, { Origin: 'https://unrelated.invalid' })))
    .status,
  403,
);
assert.equal(
  (await fetch(contactRequest(fields, { 'Content-Type': 'text/plain' })))
    .status,
  415,
);
assert.equal(
  (await fetch(contactRequest({ ...fields, website: 'autofill' }))).status,
  400,
);
assert.equal(
  (await fetch(contactRequest({ ...fields, message: 'a'.repeat(41000) })))
    .status,
  413,
);
const invalid = await fetch(
  contactRequest({
    ...fields,
    surname: ' ',
    email: 'bad',
    type: 'website',
    message: 'short',
  }),
);
assert.equal(invalid.status, 422);
assert.deepEqual(await invalid.json(), {
  ok: false,
  fields: ['surname', 'email', 'type', 'message'],
});
for (let attempt = 0; attempt < 13; attempt++) {
  const result = await fetch(
    contactRequest({ ...fields, website: 'autofill' }),
  );
  if (result.status === 429) {
    assert.equal(result.headers.get('retry-after'), '60');
    break;
  }
  assert.equal(result.status, 400);
  assert.ok(attempt < 12, 'Rate limit was not applied');
}

assert.equal(
  (await fetch(new URL('/en', base), { redirect: 'manual' })).headers.get(
    'location',
  ),
  '/en/',
);
for (const lang of ['es', 'en']) {
  const pdf = await fetch(new URL(`/cv-diego-gelvez-${lang}.pdf`, base));
  assert.equal(pdf.status, 200);
  assert.equal(
    Buffer.from(await pdf.arrayBuffer())
      .subarray(0, 4)
      .toString(),
    '%PDF',
  );
}
console.log(
  'OK: mismo origen, ruta canónica, PDFs, contrato 4xx/5xx y destino privado fijo',
);
