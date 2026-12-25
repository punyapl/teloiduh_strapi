import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';

const ALLOWED_HIGH_ADVISORY = 'GHSA-mrhx-c7xc-m3w5';
const ALLOWED_HIGH_PACKAGES = new Set(['@strapi/core', 'koa-session', 'zod']);
const ALLOWED_ZOD_NODE = 'node_modules/koa-session/node_modules/zod';

function fail(message) {
  console.error(message);
  process.exit(1);
}

const npmCli = process.env.npm_execpath;
const useNodeCli = typeof npmCli === 'string' && existsSync(npmCli);
const npm = spawnSync(
  useNodeCli ? process.execPath : 'npm',
  [...(useNodeCli ? [npmCli] : []), 'audit', '--omit=dev', '--json'],
  {
  encoding: 'utf8',
  maxBuffer: 20 * 1024 * 1024,
  shell: !useNodeCli && process.platform === 'win32',
  },
);

let report;
try {
  report = JSON.parse((npm.stdout || '').replace(/^\uFEFF/, ''));
} catch {
  fail('Не удалось получить JSON от npm audit --omit=dev.');
}

const vulnerabilities = report.vulnerabilities ?? {};
const summary = report.metadata?.vulnerabilities;
if (!summary) fail('В ответе npm audit отсутствует сводка.');

if (summary.critical > 0) {
  fail(`Найдены critical-уязвимости: ${summary.critical}.`);
}

for (const [name, vulnerability] of Object.entries(vulnerabilities)) {
  if (vulnerability.severity === 'critical') {
    fail(`Недопустимая critical-уязвимость: ${name}.`);
  }
  if (vulnerability.severity !== 'high') continue;

  if (!ALLOWED_HIGH_PACKAGES.has(name)) {
    fail(`Недопустимая high-уязвимость: ${name}.`);
  }

  for (const source of vulnerability.via ?? []) {
    if (typeof source === 'object' && source.url) {
      const advisory = source.url.split('/').pop();
      if (advisory !== ALLOWED_HIGH_ADVISORY) {
        fail(`Новое high-предупреждение ${advisory ?? source.title} в ${name}.`);
      }
    }
  }

  if (
    name === 'zod' &&
    !(vulnerability.nodes ?? []).every((node) => node === ALLOWED_ZOD_NODE)
  ) {
    fail('Уязвимый zod появился вне разрешённого пути koa-session.');
  }
}

console.log(
  `Production audit: critical=${summary.critical}, high=${summary.high}, ` +
    `moderate=${summary.moderate}, low=${summary.low}. ` +
    'High-исключение для zod в koa-session задокументировано в SECURITY.md.',
);
