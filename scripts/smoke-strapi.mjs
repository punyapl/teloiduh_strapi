import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const port = 1339;
const databaseName = `.tmp/smoke-${process.pid}.db`;
const databasePath = path.join(root, databaseName);
const strapiBin = path.join(root, 'node_modules', '@strapi', 'strapi', 'bin', 'strapi.js');

fs.mkdirSync(path.join(root, '.tmp'), { recursive: true });

const child = spawn(process.execPath, [strapiBin, 'start'], {
  cwd: root,
  env: {
    ...process.env,
    NODE_ENV: 'production',
    HOST: '127.0.0.1',
    PORT: String(port),
    DATABASE_CLIENT: 'sqlite',
    DATABASE_FILENAME: databaseName,
    APP_KEYS: 'ci-smoke-key-one,ci-smoke-key-two',
    API_TOKEN_SALT: 'ci-smoke-api-token-salt',
    ADMIN_JWT_SECRET: 'ci-smoke-admin-jwt-secret',
    TRANSFER_TOKEN_SALT: 'ci-smoke-transfer-token-salt',
    JWT_SECRET: 'ci-smoke-jwt-secret',
    ENCRYPTION_KEY: 'ci-smoke-encryption-key',
    CLIENT_URL: 'http://localhost:3000',
    PREVIEW_SECRET: 'ci-smoke-preview-secret',
    STRAPI_TELEMETRY_DISABLED: 'true',
  },
  stdio: ['ignore', 'pipe', 'pipe'],
});

let logs = '';
for (const stream of [child.stdout, child.stderr]) {
  stream.setEncoding('utf8');
  stream.on('data', (chunk) => {
    logs = `${logs}${chunk}`.slice(-12_000);
  });
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const baseUrl = `http://127.0.0.1:${port}`;

async function waitUntilReady() {
  for (let attempt = 0; attempt < 90; attempt += 1) {
    if (child.exitCode !== null) {
      throw new Error(`Strapi завершился до готовности.\n${logs}`);
    }
    try {
      const response = await fetch(`${baseUrl}/admin`);
      if (response.ok) return;
    } catch {
      // Сервер ещё не слушает порт.
    }
    await sleep(1_000);
  }
  throw new Error(`Strapi не запустился за 90 секунд.\n${logs}`);
}

async function expectStatus(url, expected) {
  const response = await fetch(`${baseUrl}${url}`, { redirect: 'manual' });
  if (response.status !== expected) {
    throw new Error(
      `${url}: ожидался HTTP ${expected}, получен ${response.status}.\n${logs}`,
    );
  }
}

try {
  await waitUntilReady();
  await expectStatus('/api/specialists?status=draft', 403);
  await expectStatus('/api/upload/files', 403);
  console.log('Strapi smoke: admin доступен, публичные черновики и список медиа закрыты.');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  if (child.exitCode === null) child.kill();
  await sleep(500);
  for (const suffix of ['', '-shm', '-wal']) {
    fs.rmSync(`${databasePath}${suffix}`, { force: true });
  }
}
