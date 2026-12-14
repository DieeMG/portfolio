import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { publicEmail } from '../src/data/contact-static.mjs';

const cv = JSON.parse(
  await readFile(new URL('../src/data/cv.json', import.meta.url), 'utf8'),
);
const publicDir = new URL('../public/', import.meta.url);
const pdfOnly = process.argv.includes('--pdf-only');
const font = async (name) =>
  (await readFile(new URL(`fonts/${name}-latin.woff2`, publicDir))).toString(
    'base64',
  );
const display = pdfOnly ? '' : await font('bricolage-grotesque');
const weights = [400, 600, 700];
// Static TrueType instances preserve word spacing in PDF text extractors.
const sourceFonts = execFileSync(
  'python3',
  [
    '-c',
    `
from base64 import b64encode
from io import BytesIO
from sys import argv
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

with TTFont(argv[1]) as font:
    for weight in argv[2:]:
        static = instantiateVariableFont(font, {"wght": int(weight)})
        static.flavor = None
        output = BytesIO()
        static.save(output)
        print(b64encode(output.getvalue()).decode("ascii"))
`,
    fileURLToPath(new URL('fonts/source-sans-3-latin.woff2', publicDir)),
    ...weights.map(String),
  ],
  { encoding: 'utf8' },
)
  .trim()
  .split('\n');
const fontFaces = weights
  .map(
    (weight, index) =>
      `@font-face { font-family: Source; src: url(data:font/ttf;base64,${sourceFonts[index]}) format('truetype'); font-weight: ${weight}; }`,
  )
  .join('\n');
const browser = await chromium.launch({
  ...(process.env.DG_CHROMIUM_PATH
    ? { executablePath: process.env.DG_CHROMIUM_PATH }
    : {}),
});
const escape = (text) =>
  text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
const list = (items) =>
  `<ul>${items.map((item) => `<li>${escape(item)}</li>`).join('')}</ul>`;

try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
  });
  for (const [key, item] of Object.entries(cv)) {
    const url =
      key === 'en' ? 'https://diegogelvez.ar/en/' : 'https://diegogelvez.ar/';
    const pdfTitle = `Diego Gelvez | ${key === 'en' ? 'English CV' : 'CV en español'}`;
    await page.setContent(`<!doctype html>
      <html lang="${item.lang}"><head><meta charset="utf-8"><title>${pdfTitle}</title><style>
        ${fontFaces}
        @page { size: A4; margin: 16mm 18mm; }
        * { box-sizing: border-box; }
        body { margin: 0; color: #111827; font: 9.5pt/1.38 Source, sans-serif; font-variant-ligatures: none; word-spacing: 0.8pt; }
        h1 { margin: 0; font-size: 19pt; line-height: 1.05; color: #0f5e59; }
        .role { font-size: 10.5pt; font-weight: 600; }
        .contact, .period { font-size: 9pt; color: #4b5563; }
        a { color: inherit; }
        h2 { margin: 11pt 0 4pt; padding-bottom: 2pt; border-bottom: 0.75pt solid #d1d5db; font-size: 9.5pt; letter-spacing: 0.06em; color: #0f5e59; break-after: avoid; }
        h3 { margin: 5pt 0 0; font-size: 10pt; }
        p { margin: 0; }
        ul { margin: 3pt 0 0; padding-left: 13pt; }
        li { padding-left: 1pt; margin-bottom: 2pt; }
        article { break-inside: avoid; }
      </style></head>
      <body>
        <header>
          <h1>${escape(item.name)}</h1>
          <p class="role">${escape(item.title)}</p>
          <p class="contact">${escape(item.location)}</p>
          <p class="contact">Email: <a href="mailto:${publicEmail}">${publicEmail}</a></p>
          <p class="contact">
            <a href="${url}">${url}</a> |
            <a href="https://www.linkedin.com/in/dieemg/">https://www.linkedin.com/in/dieemg/</a> |
            <a href="https://github.com/dieemg">https://github.com/dieemg</a>
          </p>
        </header>
        <main>
          <section><h2>${item.summary.title}</h2><p>${escape(item.summary.body)}</p></section>
          <section>
            <h2>${item.experience.title}</h2>
            ${item.experience.jobs.map((job) => `<article><h3>${escape(job.role)}</h3><p class="period">${escape(job.period)}</p>${list(job.bullets)}</article>`).join('')}
          </section>
          <section><h2>${item.skills.title}</h2>${list(item.skills.bullets)}</section>
          <section><h2>${item.language.title}</h2><p>${escape(item.language.body)}</p></section>
        </main>
      </body></html>`);
    await page.evaluate(() => document.fonts.ready);
    await page.pdf({
      path: new URL(`cv-diego-gelvez-${key}.pdf`, publicDir).pathname,
      preferCSSPageSize: true,
      tagged: true,
    });

    if (pdfOnly) continue;

    const role = key === 'en' ? 'Web Developer' : 'Desarrollador Web';
    const focus =
      key === 'en'
        ? 'Websites, web apps & integrations'
        : 'Sitios, sistemas e integraciones';
    await page.setContent(`<!doctype html><html lang="${item.lang}"><head><meta charset="utf-8"><style>
      @font-face { font-family: Bricolage; src: url(data:font/woff2;base64,${display}) format('woff2'); font-weight: 200 800; }
      body { margin: 0; background: radial-gradient(ellipse at 20% 100%, #192f2e, #0c1112 72%); color: #eef3f1; font-family: Bricolage, sans-serif; }
      main { height: 630px; box-sizing: border-box; padding: 72px 80px; display: grid; align-content: center; }
      p { margin: 0; font-size: 29px; color: #9cacab; }
      h1 { margin: 24px 0 12px; font-size: 76px; line-height: 1; letter-spacing: -0.045em; }
      h2 { margin: 0 0 52px; color: #55d6c8; font-size: 52px; line-height: 1.04; letter-spacing: -0.035em; }
      footer { border-top: 1px solid #3b4c4d; padding-top: 19px; color: #9cacab; font-size: 22px; }
    </style></head><body><main>
      <p>Diego Gelvez</p><h1>${role}</h1><h2>${escape(focus)}</h2><footer>diegogelvez.ar</footer>
    </main></body></html>`);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({
      path: new URL(`og-diego-gelvez-${key}.png`, publicDir).pathname,
    });
  }
} finally {
  await browser.close();
}
