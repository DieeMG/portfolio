import { readContact, validateContact } from '../data/contact-contract.mjs';
import { tokenField } from '../data/turnstile.mjs';
import { requestContactToken } from './turnstile';

const copyButton =
  document.querySelector<HTMLButtonElement>('[data-copy-email]');
const address = document.querySelector<HTMLAnchorElement>('.contact-email');
const copyStatus = document.querySelector('#copy-status');
const copyLabel = copyButton?.querySelector('span');

if (copyButton && address && copyStatus && copyLabel) {
  const defaultLabel = copyLabel.textContent;
  let reset: ReturnType<typeof setTimeout>;
  copyButton.hidden = false;
  copyButton.addEventListener('click', async () => {
    clearTimeout(reset);
    try {
      await navigator.clipboard.writeText(copyButton.dataset.copyEmail ?? '');
      copyButton.dataset.copied = 'true';
      copyLabel.textContent = copyButton.dataset.copiedLabel ?? '';
      copyStatus.textContent = copyLabel.textContent;
    } catch {
      const range = document.createRange();
      range.selectNodeContents(address);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      copyStatus.textContent = copyButton.dataset.copyError ?? '';
    }
    reset = setTimeout(() => {
      delete copyButton.dataset.copied;
      copyLabel.textContent = defaultLabel;
      copyStatus.textContent = '';
    }, 2500);
  });
}

const form = document.querySelector<HTMLFormElement>('.contact-form');
const submit = form?.querySelector<HTMLButtonElement>('button[type="submit"]');
const submitLabel = submit?.querySelector('span');
const success = form?.querySelector<HTMLElement>('.is-success');
const failure = form?.querySelector<HTMLElement>('.is-error');
const verificationFailure = form?.querySelector<HTMLElement>(
  '.is-verification-error',
);
const turnstile = form?.querySelector<HTMLElement>('[data-contact-turnstile]');
const fields = ['name', 'surname', 'email', 'phone', 'type', 'message'];

function showFieldError(field: string, invalid: boolean) {
  const input = document.getElementById(`contact-${field}`);
  const error = document.getElementById(`contact-${field}-error`);
  if (!input || !error) return;
  error.hidden = !invalid;
  if (invalid) {
    input.setAttribute('aria-invalid', 'true');
    input.setAttribute('aria-describedby', error.id);
  } else {
    input.removeAttribute('aria-invalid');
    input.removeAttribute('aria-describedby');
  }
}

if (
  form &&
  form.dataset.endpoint &&
  submit &&
  submitLabel &&
  success &&
  failure &&
  verificationFailure &&
  turnstile
) {
  form.hidden = false;
  form.noValidate = true;
  const defaultLabel = submitLabel.textContent;
  const values = () =>
    new URLSearchParams(
      Array.from(new FormData(form), ([key, value]) => [key, String(value)]),
    );
  form.addEventListener('input', (event) => {
    const input = event.target as HTMLInputElement;
    if (
      input.hasAttribute('aria-invalid') &&
      !validateContact(readContact(values())).includes(input.name)
    ) {
      showFieldError(input.name, false);
    }
    success.hidden = true;
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (submit.disabled) return;
    success.hidden = true;
    failure.hidden = true;
    verificationFailure.hidden = true;
    const body = values();
    const snapshot = body.toString();
    const invalid = validateContact(readContact(body));
    fields.forEach((field) => showFieldError(field, invalid.includes(field)));
    if (invalid.length) {
      document.getElementById(`contact-${invalid[0]}`)?.focus();
      return;
    }

    const endpoint = form.dataset.endpoint;
    if (!endpoint) {
      failure.hidden = false;
      return;
    }

    submit.disabled = true;
    submit.setAttribute('aria-busy', 'true');
    submitLabel.textContent = submit.dataset.busyLabel ?? '';
    try {
      try {
        body.set(tokenField, await requestContactToken(turnstile));
      } catch {
        verificationFailure.hidden = false;
        return;
      }
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body,
        redirect: 'error',
        signal: AbortSignal.timeout(12000),
      });
      if (!response.headers.get('content-type')?.includes('application/json')) {
        throw new Error('Unexpected contact response');
      }
      const result = await response.json();
      if (response.status === 403 && result.code === 'verification') {
        verificationFailure.hidden = false;
        return;
      }
      if (response.status === 422 && Array.isArray(result.fields)) {
        const rejected = fields.filter((field) =>
          result.fields.includes(field),
        );
        if (rejected.length) {
          rejected.forEach((field) => showFieldError(field, true));
          document.getElementById(`contact-${rejected[0]}`)?.focus();
          return;
        }
      }
      if (!response.ok || result.ok !== true)
        throw new Error('Contact delivery failed');
      // Keep edits made while the request was pending.
      if (snapshot === values().toString()) form.reset();
      success.hidden = false;
    } catch {
      failure.hidden = false;
    } finally {
      submit.disabled = false;
      submit.removeAttribute('aria-busy');
      submitLabel.textContent = defaultLabel;
    }
  });
}
