// Spanish-speaking countries and Puerto Rico, using Cloudflare's ISO codes.
const spanishCountries = new Set([
  'AR',
  'BO',
  'CL',
  'CO',
  'CR',
  'CU',
  'DO',
  'EC',
  'ES',
  'GQ',
  'GT',
  'HN',
  'MX',
  'NI',
  'PA',
  'PE',
  'PR',
  'PY',
  'SV',
  'UY',
  'VE',
]);

const headers = {
  'Cache-Control': 'private, no-store',
  'CDN-Cache-Control': 'no-store',
  'Cloudflare-CDN-Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'X-Robots-Tag': 'noindex',
};

export function respondWithLanguage(request) {
  if (request.method !== 'GET') {
    return new Response(null, {
      status: 405,
      headers: { ...headers, Allow: 'GET' },
    });
  }

  const country = request.cf?.country;
  const known =
    typeof country === 'string' &&
    /^[A-Z]{2}$/.test(country) &&
    country !== 'XX' &&
    country !== 'ZZ';
  const language = known && !spanishCountries.has(country) ? 'en' : 'es';
  return Response.json({ language }, { headers });
}
