const preferenceKey = 'portfolio-language';

async function selectInitialLanguage() {
  const current = new URL(window.location.href);
  const choice = current.searchParams.get('lang');
  const pageLanguage = document.documentElement.lang === 'en' ? 'en' : 'es';
  if (choice === pageLanguage) {
    try {
      localStorage.setItem(preferenceKey, choice);
      current.searchParams.delete('lang');
      window.history.replaceState(window.history.state, '', current);
    } catch {
      // Keep the explicit choice in the URL if browser storage is disabled.
    }
    return;
  }

  // English URLs and links to specific sections are already explicit.
  if (current.pathname !== '/' || current.hash) return;

  let preference: string | null = null;
  try {
    preference = localStorage.getItem(preferenceKey);
  } catch {
    // Geolocation still works if browser storage is disabled.
  }
  if (preference === 'es') return;

  const home = current.href;
  if (preference !== 'en') {
    try {
      const response = await fetch('/api/language', {
        cache: 'no-store',
        signal: AbortSignal.timeout(1500),
      });
      if (!response.ok || (await response.json()).language !== 'en') return;
    } catch {
      return;
    }
  }

  // A late response must not replace a section or an interaction in progress.
  if (
    window.location.href === home &&
    window.scrollY === 0 &&
    document.activeElement === document.body
  ) {
    current.pathname = '/en/';
    window.location.replace(current);
  }
}

void selectInitialLanguage();
