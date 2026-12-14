import { spawnSync } from 'node:child_process';
import { turnstileTestSecret } from '../workers/turnstile.mjs';

const env = {
  ...process.env,
  CONTACT_FROM: 'portfolio@example.invalid',
  CONTACT_TO: 'inbox@example.invalid',
  TURNSTILE_SECRET: turnstileTestSecret,
};

const { status, error } = spawnSync(
  'wrangler',
  [
    'dev',
    '--local',
    '--ip',
    '127.0.0.1',
    '--env-file',
    '/dev/null',
    '--var',
    'TURNSTILE_MODE:local-test',
    '--show-interactive-dev-session=false',
    ...process.argv.slice(2),
  ],
  { env, stdio: 'inherit' },
);

if (error) throw error;
process.exitCode = status ?? 1;
