import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  generateQuestion,
  SOURCES,
  SYLLABUS_SOURCES,
  MASVOL_PROMPTS
} from '../js/generate.js';

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const VALID_SOURCES = new Set(SYLLABUS_SOURCES);
const ALL_MODES = ['traj', 'vitesse', 'conv', 'masvol', 'mix'];
const LEVELS = [1, 2, 3, 4, 5];
const DIFFS = ['facile', 'moyen', 'expert'];

// Hors programme 6ème : formule ρ = m/V, kg/m³, poussée d'Archimède, mole
const FORBIDDEN_MASVOL = /\bρ\b|\brho\b|kg\/m³|archimède|\bmole\b/i;

test('SOURCES et SYLLABUS_SOURCES sont cohérents et non vides', () => {
  assert.ok(SYLLABUS_SOURCES.length >= 6);
  for (const id of SYLLABUS_SOURCES) {
    assert.ok(SOURCES[id], 'source manquante : ' + id);
    assert.equal(SOURCES[id].id, id);
    assert.ok(typeof SOURCES[id].label === 'string' && SOURCES[id].label.length > 0);
  }
});

test('chaque item généré porte un tag source valide présent dans SOURCES', () => {
  const seen = new Set();
  for (const mode of ALL_MODES) {
    for (const level of LEVELS) {
      for (const diff of DIFFS) {
        const random = mulberry32(1000 + level * 37 + mode.length * 13 + diff.length);
        for (let i = 0; i < 60; i++) {
          const q = generateQuestion(level, { mode, diff, random });
          assert.ok(typeof q.source === 'string' && q.source.length > 0, `item sans source (${mode} L${level}) : ${q.t}`);
          assert.ok(VALID_SOURCES.has(q.source), `source inconnue "${q.source}" (${mode} L${level}) : ${q.t}`);
          seen.add(q.source);
        }
      }
    }
  }
  assert.deepEqual([...seen].sort(), [...VALID_SOURCES].sort(), 'toutes les sources déclarées doivent être utilisées');
});

test('chaque item statique de MASVOL_PROMPTS porte une source valide du chapitre 2 ou du BO cycle 3', () => {
  const allowed = new Set([
    'cours-chap2-act2',
    'cours-chap2-proportionnalite',
    'bo-cycle3-matiere'
  ]);
  const seen = new Set();
  for (const p of MASVOL_PROMPTS) {
    assert.ok(typeof p.source === 'string' && allowed.has(p.source), `mauvaise source "${p.source}" pour ${p.id}`);
    assert.ok(VALID_SOURCES.has(p.source), `source absente de SOURCES : ${p.source}`);
    seen.add(p.source);
    assert.ok(!FORBIDDEN_MASVOL.test(p.t), `hors programme 6ème dans ${p.id} : ${p.t}`);
    if (p.options) {
      for (const o of p.options) {
        assert.ok(!FORBIDDEN_MASVOL.test(o), `hors programme 6ème dans option de ${p.id} : ${o}`);
      }
    }
  }
  assert.deepEqual([...seen].sort(), [...allowed].sort());
});
