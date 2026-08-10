import { generateKeyPairSync, randomBytes } from 'node:crypto';
import { spawn } from 'node:child_process';

const { privateKey, publicKey } = generateKeyPairSync('ed25519');
const port = '3199';
let output = '';
const child = spawn(process.execPath, ['dist/main.js'], {
  env: {
    ...process.env,
    NODE_ENV: 'test',
    APP_ENV: 'test',
    DATABASE_ENVIRONMENT: 'test',
    PORT: port,
    DATABASE_URL: 'postgresql://nexact:unavailable@127.0.0.1:1/nexact_test',
    JWT_ISSUER: 'https://id.test.nexact.example',
    JWT_AUDIENCE: 'nexact-api',
    JWT_KEY_ID: 'smoke-ed25519-1',
    JWT_PRIVATE_KEY_BASE64: privateKey
      .export({ format: 'der', type: 'pkcs8' })
      .toString('base64'),
    JWT_PUBLIC_KEY_BASE64: publicKey
      .export({ format: 'der', type: 'spki' })
      .toString('base64'),
    PASSWORD_PEPPER: randomBytes(48).toString('base64url'),
  },
  stdio: ['ignore', 'pipe', 'pipe'],
});

child.stdout.on('data', (chunk) => (output += chunk.toString()));
child.stderr.on('data', (chunk) => (output += chunk.toString()));
let childExit;
child.once('exit', (code, signal) => {
  childExit = { code, signal };
});

try {
  let response;
  const deadline = Date.now() + 20_000;
  while (Date.now() < deadline) {
    if (childExit) {
      throw new Error(
        `API exited before becoming healthy (${JSON.stringify(childExit)}).\n${output}`,
      );
    }
    try {
      response = await fetch(`http://127.0.0.1:${port}/v1/health`);
      if (response.ok) break;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  if (!response?.ok) throw new Error(`API did not become healthy.\n${output}`);
  const body = await response.json();
  if (body.status !== 'ok') throw new Error(`Unexpected health response: ${JSON.stringify(body)}`);
  process.stdout.write('Smoke passed: GET /v1/health returned status=ok.\n');
} finally {
  child.kill();
}
