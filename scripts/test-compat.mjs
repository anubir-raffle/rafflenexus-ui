// Runs the form and wizard tests on the oldest form libraries the package supports (see vitest.compat.config.ts).
// Installs them once into .compat/ (git-ignored); later runs reuse it. Part of `npm test`, so every release runs it.
import { execSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const OLD = { 'react-final-form': '6.5.9', 'final-form': '4.20.10', 'final-form-arrays': '3.1.0' };
const want = JSON.stringify(OLD);
const stamp = '.compat/versions.json';

if (!existsSync(stamp) || readFileSync(stamp, 'utf8') !== want) {
  mkdirSync('.compat', { recursive: true });
  writeFileSync('.compat/package.json', JSON.stringify({ private: true, name: 'compat' }));
  const specs = Object.entries(OLD).map(([n, v]) => `${n}@${v}`).join(' ');
  console.log(`Installing ${specs} into .compat/`);
  // --legacy-peer-deps: their React peer range stops at 18; the tests use the package's own React through an alias.
  execSync(`npm install --prefix .compat --no-audit --no-fund --ignore-scripts --legacy-peer-deps ${specs}`, { stdio: 'inherit' });
  writeFileSync(stamp, want);
}
execSync('npx vitest run --config vitest.compat.config.ts', { stdio: 'inherit' });
