import { generateKeyPairSync, randomBytes, randomUUID } from 'node:crypto';
import { spawn } from 'node:child_process';
import pg from 'pg';

const { Pool } = pg;

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error('DATABASE_URL is required');

const { privateKey, publicKey } = generateKeyPairSync('ed25519');
const port = '3200';
let output = '';
let childExit;
const child = spawn(process.execPath, ['dist/main.js'], {
  env: {
    ...process.env,
    NODE_ENV: 'test',
    APP_ENV: 'test',
    DATABASE_ENVIRONMENT: 'test',
    PORT: port,
    JWT_ISSUER: 'https://id.test.nexact.example',
    JWT_AUDIENCE: 'nexact-api',
    JWT_KEY_ID: 'smoke-db-ed25519-1',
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
child.once('exit', (code, signal) => {
  childExit = { code, signal };
});

const baseUrl = `http://127.0.0.1:${port}/v1`;

async function request(path, options = {}, expectedStatus = 200) {
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      'content-type': 'application/json',
      ...options.headers,
    },
  });
  if (response.status !== expectedStatus) {
    throw new Error(
      `${options.method ?? 'GET'} ${path}: expected ${expectedStatus}, got ${response.status}: ${await response.text()}`,
    );
  }
  return response.status === 204 ? undefined : response.json();
}

try {
  const deadline = Date.now() + 20_000;
  let ready = false;
  while (Date.now() < deadline) {
    if (childExit) {
      throw new Error(`API exited during startup (${JSON.stringify(childExit)}).\n${output}`);
    }
    try {
      const response = await fetch(`${baseUrl}/health/ready`);
      if (response.ok) {
        ready = true;
        break;
      }
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  if (!ready) throw new Error(`API did not become ready.\n${output}`);

  const email = `smoke-${randomUUID()}@example.invalid`;
  const password = `Smoke-${randomBytes(24).toString('base64url')}`;
  await request(
    '/auth/register',
    {
      method: 'POST',
      body: JSON.stringify({
        email,
        password,
        display_name: 'CI Smoke',
        terms_version: 'test-v1',
        privacy_version: 'test-v1',
      }),
    },
    201,
  );
  await request(
    '/auth/register',
    {
      method: 'POST',
      body: JSON.stringify({
        email,
        password,
        terms_version: 'test-v1',
        privacy_version: 'test-v1',
      }),
    },
    409,
  );

  const login = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  const refreshed = await request('/auth/refresh', {
    method: 'POST',
    body: JSON.stringify({ refresh_token: login.refresh_token }),
  });
  await request(
    '/auth/refresh',
    {
      method: 'POST',
      body: JSON.stringify({ refresh_token: login.refresh_token }),
    },
    401,
  );
  const authorization = { authorization: `Bearer ${refreshed.access_token}` };
  const me = await request('/users/me', { headers: authorization });
  if (me.email !== email) throw new Error('Authenticated user does not match registration');

  const products = await request('/products', { headers: authorization });
  if (!Array.isArray(products.data)) throw new Error('Product response is not a page');

  const feedbackKey = randomUUID();
  const feedbackBody = {
    product_id: randomUUID(),
    category: 'question',
    message: 'Automated integration smoke test',
    version: '1.0.0-test',
  };
  const acceptedFeedback = await request(
    '/feedbacks',
    {
      method: 'POST',
      headers: {
        ...authorization,
        'idempotency-key': feedbackKey,
      },
      body: JSON.stringify(feedbackBody),
    },
    202,
  );
  const repeatedFeedback = await request(
    '/feedbacks',
    {
      method: 'POST',
      headers: { ...authorization, 'idempotency-key': feedbackKey },
      body: JSON.stringify(feedbackBody),
    },
    202,
  );
  if (acceptedFeedback.id !== repeatedFeedback.id) {
    throw new Error('Feedback idempotency did not return the original response');
  }
  await request(
    '/feedbacks',
    {
      method: 'POST',
      headers: { ...authorization, 'idempotency-key': feedbackKey },
      body: JSON.stringify({ ...feedbackBody, message: 'Different request' }),
    },
    409,
  );
  await request('/auth/logout', { method: 'POST', headers: authorization }, 204);
  await request('/users/me', { headers: authorization }, 401);

  const unknownEmail = `unknown-${randomUUID()}@example.invalid`;
  for (let attempt = 0; attempt < 5; attempt += 1) {
    await request(
      '/auth/login',
      {
        method: 'POST',
        body: JSON.stringify({ email: unknownEmail, password: 'incorrect-password' }),
      },
      401,
    );
  }
  await request(
    '/auth/login',
    {
      method: 'POST',
      body: JSON.stringify({ email: unknownEmail, password: 'incorrect-password' }),
    },
    429,
  );

  const pool = new Pool({ connectionString: databaseUrl, max: 1 });
  try {
    const audit = await pool.query(
      `SELECT COUNT(*)::integer AS count FROM audit_logs
        WHERE action IN ('auth.register', 'auth.login', 'auth.refresh', 'auth.logout')`,
    );
    if ((audit.rows[0]?.count ?? 0) < 10) {
      throw new Error('Expected authentication audit events were not persisted');
    }
  } finally {
    await pool.end();
  }
  process.stdout.write('Database smoke passed: auth, user, products, feedback, logout, and readiness.\n');
} finally {
  child.kill();
}
