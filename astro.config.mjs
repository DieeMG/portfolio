import { defineConfig } from 'astro/config';
import { localContact } from './scripts/contact-local.mjs';

export default defineConfig({
  site: 'https://diegogelvez.ar',
  output: 'static',
  devToolbar: { enabled: false },
  vite: {
    plugins: [
      localContact({
        file: process.env.DG_CONTACT_LOCAL_FILE,
        recipient: process.env.DG_CONTACT_RECIPIENT,
      }),
    ],
    server: {
      // Needed for temporary cloudflared/trycloudflare.dev hosts in dev.
      allowedHosts: true,
    },
  },
});
