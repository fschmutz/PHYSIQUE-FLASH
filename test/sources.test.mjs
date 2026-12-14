import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  generateQuestion,
  BO_REFS,
  GRADES,
  SOURCES,
  SYLLABUS_SOURCES,
  CHAPTERS_BY_GRADE,
  MODE_TO_GRADE,
  MASVOL_PROMPTS,
  PROMPTS_6E,
  PROMPTS_5E,
  PROMPTS_4E,
  PROMPTS_3E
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
const LEVELS = [1, 2, 3, 4, 5];
const DIFFS = ['facile', 'moyen', 'expert'];

// Hors programme 6ème : formule ρ = m/V, kg/m³, poussée d'Archimède, mole
const FORBIDDEN_MASVOL = /\bρ\b|\brho\b|kg\/m³|archimède|\bmole\b/i;

/**
 * Valide qu'un item porte un tag source connu et dont la classe correspond exactement
 * à la classe attendue. Rejette les items non tagués ou mal classés.
 */
function assertValidSourceForGrade(item, expectedGrade, ctx) {
  if (!item || typeof item.source !== 'string' || item.source.trim().length === 0) {
    throw new Error(`Item non tagué (${ctx}) : ${item && item.t}`);
  }
  const meta = SOURCES[item.source];
  if (!meta) {
    throw new Error(`Source inconnue "${item.source}" (${ctx}) : ${item.t}`);
  }
  if (meta.grade !== expectedGrade) {
    throw new Error(
      `Niveau incohérent (${ctx}) : source "${item.source}" est en ${meta.grade}, attendu ${expectedGrade} — ${item.t}`
    );
  }
}

test('BO_REFS, SOURCES et SYLLABUS_SOURCES sont complets et cohérents', () => {
  assert.ok(BO_REFS.c3_2023 && BO_REFS.c3_2023.includes('2023'));
  assert.ok(BO_REFS.c4_2020 && BO_REFS.c4_2020.includes('2020'));
  assert.ok(SYLLABUS_SOURCES.length >= 25);

  for (const id of SYLLABUS_SOURCES) {
    const meta = SOURCES[id];
    assert.ok(meta, 'source manquante : ' + id);
    assert.equal(meta.id, id);
    assert.ok(GRADES.includes(meta.grade), `grade invalide pour ${id} : ${meta.grade}`);
    assert.ok(typeof meta.bo === 'string' && meta.bo.length > 10, `référence BO manquante pour ${id}`);
    assert.ok(typeof meta.label === 'string' && meta.label.length > 0, `label manquant pour ${id}`);
  }
});

test('le validateur rejette les items sans tag et les items hors-niveau', () => {
  assert.throws(() => assertValidSourceForGrade({ t: 'Test' }, '6e', 'untagged'), /non tagué/);
  assert.throws(() => assertValidSourceForGrade({ t: 'Test', source: '' }, '6e', 'empty'), /non tagué/);
  assert.throws(() => assertValidSourceForGrade({ t: 'Test', source: 'tag-inexistant' }, '6e', 'unknown'), /inconnue/);
  assert.throws(
    () => assertValidSourceForGrade({ t: 'Loi d’Ohm en 6e ?', source: 'bo-c4-pc-4e-ohm' }, '6e', 'mismatch'),
    /Niveau incohérent/
  );
  assert.throws(
    () => assertValidSourceForGrade({ t: 'Masse 6e en 3e ?', source: 'bo-cycle3-matiere' }, '3e', 'mismatch'),
    /Niveau incohérent/
  );
});

test('chaque item généré sur les 4 classes (6e–3e) et tous les chapitres porte une source valide du bon niveau', () => {
  const seen = new Set();

  for (const grade of GRADES) {
    const modes = CHAPTERS_BY_GRADE[grade].map((c) => c.key).concat('mix');
    for (const mode of modes) {
      const expectedGrade = mode === 'mix' ? grade : MODE_TO_GRADE[mode];
      assert.equal(expectedGrade, grade, `MODE_TO_GRADE incohérent pour ${mode}`);
      for (const level of LEVELS) {
        for (const diff of DIFFS) {
          const random = mulberry32(2026 + grade.charCodeAt(0) * 101 + mode.length * 37 + level * 19 + diff.length);
          for (let i = 0; i < 50; i++) {
            const q = generateQuestion(level, { grade, mode, diff, random });
            assertValidSourceForGrade(q, grade, `${grade}/${mode} L${level} ${diff}`);
            seen.add(q.source);
          }
        }
      }
    }
  }

  assert.deepEqual([...seen].sort(), [...VALID_SOURCES].sort(), 'toutes les sources déclarées doivent être atteintes');
});

test('tous les items statiques (masvol + 6e–3e) ont une source valide correspondant à leur classe', () => {
  const banks = [
    ['6e', MASVOL_PROMPTS],
    ['6e', PROMPTS_6E],
    ['5e', PROMPTS_5E],
    ['4e', PROMPTS_4E],
    ['3e', PROMPTS_3E]
  ];
  for (const [grade, prompts] of banks) {
    for (const p of prompts) {
      assertValidSourceForGrade(p, grade, `bank ${grade} ${p.id}`);
    }
  }
});

test('chaque item statique de MASVOL_PROMPTS reste strictement dans le programme de 6ème', () => {
  const allowed = new Set([
    'cours-chap2-act2',
    'cours-chap2-proportionnalite',
    'bo-cycle3-matiere'
  ]);
  const seen = new Set();
  for (const p of MASVOL_PROMPTS) {
    assert.ok(allowed.has(p.source), `mauvaise source "${p.source}" pour ${p.id}`);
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
