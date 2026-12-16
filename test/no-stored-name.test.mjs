/**
 * Règle maison : aucune page livrée ne garde, dans le navigateur, une adresse ni rien qui nomme une personne.
 * Chaque écriture dans localStorage, sessionStorage, document.cookie ou IndexedDB est une entrée NOMMÉE
 * ci-dessous avec ce qu'elle contient ; une nouvelle écriture échoue ici tant qu'elle n'est pas nommée,
 * et une clé qui pourrait tenir un prénom ne peut jamais l'être. Le prénom se tape à chaque visite.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { migrateRecords, LEGACY_KEYS } from '../js/records.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SHIPPED = [...readdirSync(join(root, 'js')).filter((f) => f.endsWith('.js')).map((f) => 'js/' + f), 'sw.js'];

/* Toute écriture : setItem de n'importe quel magasin, cookie, IndexedDB. */
const WRITE = /\.setItem\(|document\.cookie\s*=(?!=)|indexedDB\.open\(/;

/* fichier -> constantes de clé écrites, et ce que chacune contient */
const NAMED = {
  'js/app.js': {
    LS_GRADE: 'la classe choisie : 6e, 5e, 4e ou 3e',
    LS_RECORDS: 'les meilleurs scores par classe:entraînement:niveau, sans prénom'
  }
};
const PERSON = /player|name|prenom|prénom|pseudo|user|e-?mail|address|\bmail\b/i;

function writes() {
  const found = {};
  for (const f of SHIPPED) {
    for (const line of readFileSync(join(root, f), 'utf8').split('\n')) {
      if (WRITE.test(line)) (found[f] = found[f] || []).push(line.trim());
    }
  }
  return found;
}

test('chaque écriture dans le stockage du navigateur est nommée', () => {
  const found = writes();
  assert.deepEqual(Object.keys(found).sort(), Object.keys(NAMED).sort(), 'écriture non nommée');
  for (const [f, lines] of Object.entries(found)) {
    for (const line of lines) {
      const call = line.slice(line.search(WRITE));
      assert.ok(Object.keys(NAMED[f]).some((k) => new RegExp('\\b' + k + '\\b').test(call)), f + ' : ' + line);
    }
  }
});

test('aucune écriture ne peut tenir un prénom ou une adresse', () => {
  for (const [f, lines] of Object.entries(writes())) {
    for (const line of lines) {
      assert.ok(!PERSON.test(line.slice(line.search(WRITE))), f + ' stocke une personne : ' + line);
    }
  }
});

test('les records ne sont plus rangés par prénom', () => {
  const flat = migrateRecords({ Alice: { 'traj:moyen': 42 }, Bob: { 'traj:moyen': 50, '4e:c4-elec:facile': 9 } });
  assert.deepEqual(flat, { '6e:traj:moyen': 50, '4e:c4-elec:facile': 9 });
  assert.deepEqual(migrateRecords({ '6e:traj:moyen': 12 }), { '6e:traj:moyen': 12 });
  assert.ok(LEGACY_KEYS.includes('physique-flash-player'), 'l’ancienne clé du prénom doit être effacée au chargement');
});

test('aucun prénom par défaut dans la page', () => {
  const html = readFileSync(join(root, 'index.html'), 'utf8');
  const input = html.match(/<input[^>]*id="pname"[^>]*>/);
  assert.ok(input && !/\bvalue=/.test(input[0]), 'le champ prénom ne doit pas être pré-rempli');
  assert.match(html, /<p id="tagline">[^<]*<\/p>/);
  assert.ok(!/À toi de jouer, [A-ZÀ-Ý]/.test(html.match(/<p id="tagline">[^<]*<\/p>/)[0]), 'la devise nomme quelqu’un');
  const app = readFileSync(join(root, 'js/app.js'), 'utf8');
  assert.match(app, /let player = \{ name: '' \};/);
});
