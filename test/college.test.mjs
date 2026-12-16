import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  generateQuestion,
  createDealer,
  checkAnswer,
  parseNumberInput,
  GRADES,
  CHAPTERS_BY_GRADE,
  PROMPTS_6E,
  ANSWERS_6E,
  PROMPTS_5E,
  ANSWERS_5E,
  PROMPTS_4E,
  ANSWERS_4E,
  PROMPTS_3E,
  ANSWERS_3E,
  buildBankItem
} from '../js/generate.js';
import {
  gen5eMouvement,
  gen5eMatiere,
  gen4eRho,
  gen4eOhm,
  gen4eForces,
  gen4eSignaux,
  gen3eMouvement,
  gen3eEnergie,
  gen3eAtomeIon
} from '../js/calc-generators.js';

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Recalcul indépendant pour tous les items numériques (statiques et paramétriques)
 * des banques 6e–3e : Ohm, P=U×I, E=P×t, Ec=½mv², v=d/t, ρ=m/V, P=m×g, écho,
 * lois des circuits, conversions, atomes/ions.
 */
function recomputeCollege(spec) {
  const r6 = (x) => Math.round(x * 1e6) / 1e6;
  const r2 = (x) => Math.round(x * 100) / 100;
  switch (spec.op) {
    case 'add': return r6(spec.a + spec.b);
    case 'sub': return r6(spec.a - spec.b);
    case 'mul': return r6(spec.a * spec.b);
    case 'div': return spec.round2 ? r2(spec.a / spec.b) : r6(spec.a / spec.b);
    case 'v': return spec.round2 ? r2(spec.d / spec.t) : r6(spec.d / spec.t);
    case 'd': return r6(spec.v * spec.t);
    case 't': return r6(spec.d / spec.v);
    case 'rho': return spec.round2 ? r2(spec.m / spec.V) : r6(spec.m / spec.V);
    case 'm_rho': return r6(spec.rho * spec.V);
    case 'V_rho': return r6(spec.m / spec.rho);
    case 'ohmU': return r6(spec.R * spec.I);
    case 'ohmI': return spec.round2 ? r2(spec.U / spec.R) : r6(spec.U / spec.R);
    case 'ohmR': return spec.round2 ? r2(spec.U / spec.I) : r6(spec.U / spec.I);
    case 'powerP': return r6(spec.U * spec.I);
    case 'powerI': return spec.round2 ? r2(spec.P / spec.U) : r6(spec.P / spec.U);
    case 'powerU': return spec.round2 ? r2(spec.P / spec.I) : r6(spec.P / spec.I);
    case 'energyE': return r6(spec.P * spec.t);
    case 'energyP': return r6(spec.E / spec.t);
    case 'energyT': return r6(spec.E / spec.P);
    case 'weightP': return r6(spec.m * spec.g);
    case 'weightM': return r6(spec.P / spec.g);
    case 'ec': return r6(0.5 * spec.m * spec.v * spec.v);
    case 'echo': return r6((spec.v * spec.t) / 2);
    case 'echoD': return r6((spec.v * spec.t) / 2);
    case 'echoT': return r6((2 * spec.d) / spec.v);
    case 'const': return spec.val;
    case 'kmh_to_ms': return r6(spec.v / 3.6);
    case 'ms_to_kmh': return r6(spec.v * 3.6);
    case 'mass_g_to_kg': return r6(spec.val / 1000);
    case 'mass_kg_to_g': return r6(spec.val * 1000);
    case 'ma_to_a': return r6(spec.val / 1000);
    case 'a_to_ma': return r6(spec.val * 1000);
    case 'kw_to_w': return r6(spec.val * 1000);
    case 'w_to_kw': return r6(spec.val / 1000);
    case 'kwh_to_wh': return r6(spec.val * 1000);
    case 'wh_to_kwh': return r6(spec.val / 1000);
    case 'kwh_to_j': return r6(spec.val * 3600000);
    case 'j_to_kj': return r6(spec.val / 1000);
    case 'kj_to_j': return r6(spec.val * 1000);
    case 'period_to_freq': return r6(1 / spec.T);
    case 'freq_to_period': return r6(1 / spec.f);
    case 'neutrons': return spec.A - spec.Z;
    case 'electrons_ion': return spec.Z - spec.charge;
    case 'conc': return r6(spec.m / spec.V);
    case 'sol_mass': return r6(spec.c * spec.V);
    default:
      throw new Error('calcSpec.op inconnu : ' + spec.op);
  }
}

const GRADE_BANKS = [
  { grade: '6e', prompts: PROMPTS_6E, answers: ANSWERS_6E, chapters: ['c6-matiere', 'c6-energie', 'c6-signaux'] },
  { grade: '5e', prompts: PROMPTS_5E, answers: ANSWERS_5E, chapters: ['c5-matiere', 'c5-mouvement', 'c5-elec', 'c5-signaux'] },
  { grade: '4e', prompts: PROMPTS_4E, answers: ANSWERS_4E, chapters: ['c4-matiere', 'c4-mouvement', 'c4-elec', 'c4-signaux'] },
  { grade: '3e', prompts: PROMPTS_3E, answers: ANSWERS_3E, chapters: ['c3-matiere', 'c3-mouvement', 'c3-energie', 'c3-signaux'] }
];

test('chaque nouveau chapitre contient au moins 30 items et sépare énoncés et corrigés', () => {
  const globalIds = new Set();
  for (const { grade, prompts, answers, chapters } of GRADE_BANKS) {
    const ids = prompts.map((p) => p.id);
    assert.equal(new Set(ids).size, ids.length, `ids en double en ${grade}`);
    assert.deepEqual([...ids].sort(), Object.keys(answers).sort(), `PROMPTS/ANSWERS désynchronisés en ${grade}`);

    for (const ch of chapters) {
      const n = prompts.filter((p) => p.mode === ch).length;
      assert.ok(n >= 30, `chapitre ${ch} (${grade}) : seulement ${n} items (attendu ≥ 30)`);
    }

    for (const p of prompts) {
      assert.ok(!globalIds.has(p.id), `id dupliqué entre classes : ${p.id}`);
      globalIds.add(p.id);
      assert.equal('a' in p, false, `réponse trouvée dans l'énoncé ${p.id}`);
      assert.equal('explain' in p, false, `explication trouvée dans l'énoncé ${p.id}`);
      assert.ok(chapters.includes(p.mode), `chapitre inconnu "${p.mode}" pour ${p.id}`);
    }
  }
});

test('chaque item statique 6e–3e se construit proprement et ses calculs sont exacts', () => {
  let numCount = 0, calcSpecCount = 0, mcqCount = 0, orderCount = 0;

  const rng = mulberry32(12345);
  for (const { prompts, answers } of GRADE_BANKS) {
    for (const p of prompts) {
      const ans = answers[p.id];
      assert.ok(typeof ans.explain === 'string' && ans.explain.length >= 20, `explication trop courte pour ${p.id}`);

      const built = buildBankItem(p, rng);
      assert.equal(built.explain, ans.explain);
      assert.equal(built.famKey, p.mode);

      if (p.type === 'mcq') {
        mcqCount++;
        assert.ok(Array.isArray(p.options) && p.options.length >= 3 && p.options.length <= 4, p.id);
        assert.equal(new Set(p.options).size, p.options.length, `options en double pour ${p.id}`);
        assert.ok(p.options.includes(ans.a), `bonne réponse absente des options pour ${p.id}`);
        assert.equal(built.choices.length, p.options.length);
        assert.equal(built.choices.find((c) => c.v === built.a).label, ans.a);
      } else if (p.type === 'order') {
        orderCount++;
        assert.ok(Array.isArray(p.orderItems) && p.orderItems.length >= 3, p.id);
        assert.deepEqual([...p.orderItems].sort(), [...ans.a].sort(), `ordre incohérent pour ${p.id}`);
        assert.equal(built.choices, null);
        assert.equal(checkAnswer(built, ans.a), true);
        assert.equal(checkAnswer(built, ans.a.slice().reverse()), false);
      } else if (p.type === 'numeric') {
        numCount++;
        assert.ok(typeof ans.a === 'number' && Number.isFinite(ans.a), `réponse non numérique pour ${p.id}`);
        if (p.calcSpec) {
          calcSpecCount++;
          const expected = recomputeCollege(p.calcSpec);
          const tol = ans.tol || 1e-6;
          assert.ok(
            Math.abs(ans.a - expected) <= Math.max(tol, 1e-6),
            `${p.id} : calcul attendu ${expected}, stocké ${ans.a}`
          );
        }
        // Virgule et point acceptés
        const frStr = String(ans.a).replace('.', ',');
        const enStr = String(ans.a);
        assert.equal(checkAnswer(built, frStr), true, `${p.id} doit accepter "${frStr}"`);
        assert.equal(checkAnswer(built, enStr), true, `${p.id} doit accepter "${enStr}"`);
      } else {
        assert.fail(`type inconnu "${p.type}" pour ${p.id}`);
      }
    }
  }

  assert.ok(numCount >= 90, `attendu ≥ 90 items numériques statiques, obtenu ${numCount}`);
  assert.ok(calcSpecCount >= 55, `attendu ≥ 55 items statiques avec calcSpec vérifié, obtenu ${calcSpecCount}`);
  assert.ok(mcqCount >= 250, `attendu ≥ 250 QCM statiques, obtenu ${mcqCount}`);
  assert.ok(orderCount >= 4, `attendu ≥ 4 items d'ordre, obtenu ${orderCount}`);
});

test('tous les générateurs paramétriques (Ohm, P=UI, E=Pt, Ec, v=d/t, ρ=m/V, P=mg, écho, ions) sont numériquement exacts', () => {
  const gens = [
    ['5e-mouvement', gen5eMouvement],
    ['5e-matiere', gen5eMatiere],
    ['4e-rho', gen4eRho],
    ['4e-ohm', gen4eOhm],
    ['4e-forces', gen4eForces],
    ['4e-signaux', gen4eSignaux],
    ['3e-mouvement', gen3eMouvement],
    ['3e-energie', gen3eEnergie],
    ['3e-atome-ion', gen3eAtomeIon]
  ];

  const opsSeen = new Set();
  for (const [name, fn] of gens) {
    const rng = mulberry32(9001 + name.length * 53);
    for (let level = 1; level <= 5; level++) {
      for (let i = 0; i < 60; i++) {
        const q = fn(level, name, rng);
        assert.ok(typeof q.t === 'string' && q.t.length > 0, `${name} énoncé vide`);
        assert.ok(typeof q.a === 'number' && Number.isFinite(q.a), `${name} réponse non finie`);
        assert.ok(typeof q.explain === 'string' && q.explain.length >= 20, `${name} explication trop courte`);
        assert.ok(q.calcSpec, `${name} calcSpec manquant : ${q.t}`);
        const expected = recomputeCollege(q.calcSpec);
        const tol = q.tol || 1e-6;
        assert.ok(
          Math.abs(q.a - expected) <= Math.max(tol, 1e-6),
          `${name} (${q.t}) : attendu ${expected}, obtenu ${q.a}`
        );
        // Vérifie la saisie virgule et point
        assert.equal(checkAnswer(q, String(q.a).replace('.', ',')), true, `${name} virgule`);
        assert.equal(checkAnswer(q, String(q.a)), true, `${name} point`);
        opsSeen.add(q.calcSpec.op);
      }
    }
  }

  for (const op of ['add', 'sub', 'mul', 'div', 'ec', 'echo']) {
    assert.ok(opsSeen.has(op), `opération paramétrique jamais tirée : ${op}`);
  }
});

test('Mélange reste strictement isolé par classe et atteint tous les chapitres de la classe', () => {
  for (const grade of GRADES) {
    const expectedChapters = CHAPTERS_BY_GRADE[grade].map((c) => c.key).sort();
    const seen = new Set();
    const rng = mulberry32(4242 + grade.charCodeAt(0));
    for (let i = 0; i < 800; i++) {
      const q = generateQuestion(3, { grade, mode: 'mix', random: rng });
      assert.ok(expectedChapters.includes(q.famKey), `fuite de chapitre "${q.famKey}" dans mix ${grade}`);
      seen.add(q.famKey);
    }
    assert.deepEqual([...seen].sort(), expectedChapters, `chapitres manquants dans mix ${grade}`);
  }
});

test('le distributeur fonctionne sur chaque classe sans répétition dans sa fenêtre mémoire', () => {
  for (const grade of GRADES) {
    for (const ch of CHAPTERS_BY_GRADE[grade]) {
      const dealer = createDealer({ grade, mode: ch.key, memory: 10, random: mulberry32(777 + ch.key.length) });
      const drawn = [];
      for (let i = 0; i < 80; i++) {
        const q = dealer.next(3);
        const window = drawn.slice(-10);
        assert.equal(window.indexOf(q.t), -1, `répétition en ${grade}/${ch.key} : ${q.t}`);
        drawn.push(q.t);
      }
    }
  }
});

test('parseNumberInput gère virgule, point et espaces sur les calculs collège', () => {
  assert.equal(parseNumberInput('2,5'), 2.5);
  assert.equal(parseNumberInput('2.5'), 2.5);
  assert.equal(parseNumberInput(' 0,25 '), 0.25);
  assert.equal(parseNumberInput('11,5'), 11.5);
});
