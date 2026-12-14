export { publicEmail } from './contact-static.mjs';

// Set to an empty string to hide the channel across the site.
const whatsappNumber =
  import.meta.env.PUBLIC_WHATSAPP_NUMBER ?? '5493512146724';

const whatsappMessage = {
  es: 'Hola Diego, te escribo desde tu portfolio.',
  en: "Hi Diego, I'm reaching out from your portfolio.",
};

export function whatsappLink(language: keyof typeof whatsappMessage) {
  return /^[1-9]\d{7,14}$/.test(whatsappNumber)
    ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage[language])}`
    : '';
}
