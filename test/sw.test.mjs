import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const sw = readFileSync(join(root, 'sw.js'), 'utf8');

function shellEntries() {
  const m = sw.match(/const SHELL = \[([\s\S]*?)\];/);
  assert.ok(m, 'SHELL introuvable dans sw.js');
  return [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]);
}

test('le service worker précache chaque module js/ et rien qui n’existe pas', () => {
  const shell = shellEntries();
  const jsFiles = readdirSync(join(root, 'js')).filter((f) => f.endsWith('.js')).map((f) => './js/' + f);
  for (const f of jsFiles) assert.ok(shell.includes(f), `sw.js SHELL oublie ${f} : hors ligne, l’import casse`);
  for (const f of shell.filter((s) => s.startsWith('./js/'))) {
    assert.ok(jsFiles.includes(f), `sw.js SHELL cite ${f}, absent du dépôt : addAll() échoue à l’installation`);
  }
});

test('le cache a un nom versionné, et l’activation purge les anciens caches', () => {
  assert.match(sw, /const CACHE = 'physique-flash-v\d+';/);
  assert.match(sw, /keys\.filter\(\(k\) => k !== CACHE\)\.map\(\(k\) => caches\.delete\(k\)\)/);
});
