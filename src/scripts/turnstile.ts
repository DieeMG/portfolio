import { contactAction, isLoopbackHostname } from '../data/turnstile.mjs';

type Turnstile = {
  render(
    container: HTMLElement,
    options: {
      sitekey: string;
      action: string;
      language: string;
      execution: 'execute';
      retry: 'never';
      'refresh-expired': 'never';
      'response-field': false;
      callback: (token: string) => void;
      'error-callback': () => void;
      'expired-callback': () => void;
      'timeout-callback': () => void;
      'unsupported-callback': () => void;
    },
  ): string;
  execute(container: HTMLElement): void;
  remove(widget: string): void;
};

const turnstileWindow = window as Window & { turnstile?: Turnstile };
const apiUrl =
  'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

async function loadTurnstile() {
  if (turnstileWindow.turnstile) return turnstileWindow.turnstile;
  const script = document.createElement('script');
  script.src = apiUrl;
  let timeout: number | undefined;
  try {
    await new Promise<void>((resolve, reject) => {
      const fail = () => reject(new Error('Unable to load Turnstile'));
      script.addEventListener('load', () => resolve(), { once: true });
      script.addEventListener('error', fail, { once: true });
      timeout = window.setTimeout(fail, 8000);
      document.head.append(script);
    });
    if (!turnstileWindow.turnstile) throw new Error('Missing Turnstile API');
    return turnstileWindow.turnstile;
  } catch (error) {
    script.remove();
    throw error;
  } finally {
    window.clearTimeout(timeout);
  }
}

export async function requestContactToken(container: HTMLElement) {
  const sitekey = container.dataset.sitekey;
  if (
    !sitekey ||
    (container.dataset.localTest === 'true' &&
      !isLoopbackHostname(location.hostname))
  ) {
    throw new Error('Missing Turnstile configuration');
  }

  const api = await loadTurnstile();
  let widget: string | undefined;
  let timeout: number | undefined;
  try {
    return await new Promise<string>((resolve, reject) => {
      const fail = () => reject(new Error('Turnstile verification failed'));
      timeout = window.setTimeout(fail, 15000);
      widget = api.render(container, {
        sitekey,
        action: contactAction,
        language: container.dataset.language ?? 'auto',
        execution: 'execute',
        retry: 'never',
        'refresh-expired': 'never',
        'response-field': false,
        callback: (token) => (token ? resolve(token) : fail()),
        'error-callback': fail,
        'expired-callback': fail,
        'timeout-callback': fail,
        'unsupported-callback': fail,
      });
      api.execute(container);
    });
  } finally {
    window.clearTimeout(timeout);
    if (widget) api.remove(widget);
  }
}
