# Portfolio

Este es mi sitio personal, pueden visitarlo en [diegogelvez.ar](https://diegogelvez.ar/)

## Desarrollo local

Usá Node.js 22.12 o posterior. El sitio estático, las dos versiones del CV y los avisos de privacidad se generan con Astro. El formulario usa un Worker en el mismo dominio.

```sh
npm ci
npm run check
npm run build
npx playwright install chromium
npm run build:preview
npm run preview:cloudflare -- --port 4397
```

El preview escucha en loopback, usa los valores oficiales de prueba de Turnstile y simula el correo con direcciones ficticias. Con el preview activo, ejecutá las comprobaciones en otro terminal.

```sh
export DG_BASE_URL='http://127.0.0.1:4397'
npm run check:cloudflare
npm run check:language
npm run check:turnstile
```

La fuente de los CV es `src/data/cv.json`. Para regenerar ambos PDFs, ejecutá `node scripts/render-assets.mjs --pdf-only` con Chromium de Playwright y Python 3 con FontTools y Brotli.

## Publicación manual

El Worker `diego-gelvez-portfolio` sirve el sitio desde `dist/` en la ruta `diegogelvez.ar/*`. Compilá desde un commit verificado de `main` con `npm ci` y `npm run build:cloudflare`. Proporcioná `PUBLIC_TURNSTILE_SITE_KEY` con la clave pública del widget Invisible para el dominio y dejá `PUBLIC_TURNSTILE_LOCAL_TEST` sin definir. Conservá `TURNSTILE_SECRET`, `CONTACT_FROM` y `CONTACT_TO` en los secretos del Worker. El remitente debe pertenecer al dominio habilitado para Email Sending y el destino debe estar verificado.

Seleccioná la cuenta autorizada y usá `npx wrangler versions upload` seguido de `npx wrangler versions deploy` con el ID de la versión. El cambio de versión conserva la ruta web existente. El redireccionamiento de `www` y Email Routing se administran en Cloudflare de forma independiente.
