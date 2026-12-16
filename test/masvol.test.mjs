import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  MASVOL_PROMPTS,
  MASVOL_ANSWERS,
  MASVOL_SUBTOPICS,
  buildMasvolItem,
  checkAnswer,
  parseNumberInput,
  fr,
  ALL_BANK_PROMPTS,
  buildBankItem
} from '../js/generate.js';
import { buildMasvolSvg } from '../js/masvol-svg.js';

// Table de conversion indépendante pour vérifier chaque calcul numérique de masvol-data.js
const MASS_TO_G = { mg: 0.001, g: 1, kg: 1000 };
const VOL_TO_ML = { mL: 1, cm3: 1, cL: 10, L: 1000 };

function recompute(spec) {
  switch (spec.op) {
    case 'div': {
      const r = spec.m / spec.v;
      return spec.round2 ? Math.round(r * 100) / 100 : Math.round(r * 1e6) / 1e6;
    }
    case 'mul':
      return Math.round(spec.k * spec.v * 1e6) / 1e6;
    case 'divK':
      return Math.round((spec.m / spec.k) * 1e6) / 1e6;
    case 'propM':
      return Math.round(((spec.m1 / spec.v1) * spec.v2) * 1e6) / 1e6;
    case 'propV':
      return Math.round(((spec.v1 / spec.m1) * spec.m2) * 1e6) / 1e6;
    case 'sub':
      return Math.round((spec.a - spec.b) * 1e6) / 1e6;
    case 'grad':
      return Math.round((spec.interval / spec.divs) * 1e6) / 1e6;
    case 'read':
      return spec.val;
    case 'conv': {
      if (MASS_TO_G[spec.from] && MASS_TO_G[spec.to]) {
        return Math.round((spec.val * MASS_TO_G[spec.from] / MASS_TO_G[spec.to]) * 1e6) / 1e6;
      }
      if (VOL_TO_ML[spec.from] && VOL_TO_ML[spec.to]) {
        return Math.round((spec.val * VOL_TO_ML[spec.from] / VOL_TO_ML[spec.to]) * 1e6) / 1e6;
      }
      throw new Error(`conversion inconnue : ${spec.from} -> ${spec.to}`);
    }
    default:
      throw new Error('calcSpec inconnu : ' + spec.op);
  }
}

test('le chapitre Masse et volume contient au moins 60 items uniques et sépare énoncés et corrigés', () => {
  assert.ok(MASVOL_PROMPTS.length >= 60, `seulement ${MASVOL_PROMPTS.length} items`);
  const ids = MASVOL_PROMPTS.map((p) => p.id);
  assert.equal(new Set(ids).size, ids.length, 'identifiants en double');

  const answerIds = Object.keys(MASVOL_ANSWERS);
  assert.deepEqual([...ids].sort(), [...answerIds].sort(), 'MASVOL_PROMPTS et MASVOL_ANSWERS doivent avoir exactement les mêmes ids');

  // Aucun corrigé ne doit être stocké dans MASVOL_PROMPTS
  for (const p of MASVOL_PROMPTS) {
    assert.equal('a' in p, false, `clé de réponse trouvée dans l'énoncé ${p.id}`);
    assert.equal('explain' in p, false, `explication trouvée dans l'énoncé ${p.id}`);
    assert.ok(MASVOL_SUBTOPICS[p.subtopic], `sous-thème inconnu : ${p.subtopic}`);
  }
});

test('chaque réponse numérique de Masse et volume est cohérente avec son calcul', () => {
  const numericPrompts = MASVOL_PROMPTS.filter((p) => p.type === 'numeric');
  assert.ok(numericPrompts.length >= 20, `seulement ${numericPrompts.length} items numériques`);

  for (const p of numericPrompts) {
    const ans = MASVOL_ANSWERS[p.id];
    assert.ok(typeof ans.a === 'number' && Number.isFinite(ans.a), `réponse non numérique pour ${p.id}`);
    assert.ok(p.calcSpec, `calcSpec manquant pour ${p.id}`);
    const expected = recompute(p.calcSpec);
    assert.ok(Math.abs(ans.a - expected) < 1e-6, `${p.id} : attendu ${expected}, stocké ${ans.a}`);
    if (p.calcSpec.op === 'read' && p.svgSpec) {
      assert.equal(p.svgSpec.levelMl, ans.a, `${p.id} : SVG levelMl ne correspond pas à la réponse`);
    }
    if (p.calcSpec.op === 'sub' && p.svgSpec && p.svgSpec.kind === 'cylinder') {
      assert.equal(p.svgSpec.levelMl - p.svgSpec.beforeMl, ans.a, `${p.id} : SVG déplacement d'eau incohérent`);
    }
  }
});

test('chaque QCM, ordre et explication est bien formé', () => {
  let mcqs = 0, orders = 0;
  for (const p of MASVOL_PROMPTS) {
    const ans = MASVOL_ANSWERS[p.id];
    assert.ok(typeof ans.explain === 'string' && ans.explain.length >= 20, `explication trop courte pour ${p.id}`);
    const built = buildMasvolItem(p);
    assert.equal(built.explain, ans.explain);

    if (p.type === 'mcq') {
      mcqs++;
      assert.ok(Array.isArray(p.options) && p.options.length >= 3 && p.options.length <= 4, p.id);
      assert.equal(new Set(p.options).size, p.options.length, `options en double pour ${p.id}`);
      assert.ok(p.options.includes(ans.a), `bonne réponse absente des options pour ${p.id}`);
      assert.equal(built.choices.length, p.options.length);
      assert.equal(built.choices.find((c) => c.v === built.a).label, ans.a);
    } else if (p.type === 'order') {
      orders++;
      assert.ok(Array.isArray(p.orderItems) && p.orderItems.length >= 3, p.id);
      assert.deepEqual([...p.orderItems].sort(), [...ans.a].sort(), `ordre incohérent pour ${p.id}`);
      assert.equal(built.choices, null);
      assert.equal(built.order.length, p.orderItems.length);
      assert.equal(checkAnswer(built, ans.a), true);
      assert.equal(checkAnswer(built, ans.a.slice().reverse()), false);
    }
  }
  assert.ok(mcqs >= 30, `seulement ${mcqs} QCM`);
  assert.ok(orders >= 4, `seulement ${orders} items d'ordre`);
});

test('la saisie numérique accepte virgule ou point et respecte la tolérance décimale', () => {
  assert.equal(parseNumberInput('1,3'), 1.3);
  assert.equal(parseNumberInput('1.3'), 1.3);
  assert.equal(parseNumberInput(' 0,76 '), 0.76);
  assert.ok(Number.isNaN(parseNumberInput('abc')));

  const eth = buildMasvolItem(MASVOL_PROMPTS.find((p) => p.id === 'prop-mv-ethanol-exp'));
  assert.equal(checkAnswer(eth, '0,76'), true);
  assert.equal(checkAnswer(eth, '0.76'), true);
  assert.equal(checkAnswer(eth, '0,7625'), true);
  assert.equal(checkAnswer(eth, '0,80'), false);

  const gren = buildMasvolItem(MASVOL_PROMPTS.find((p) => p.id === 'prop-mv-grenadine-num'));
  assert.equal(checkAnswer(gren, '1,3'), true);
  assert.equal(checkAnswer(gren, '1.3'), true);
  assert.equal(checkAnswer(gren, '1,4'), false);
});

test('les pièges ciblant les erreurs réelles de l’élève sont présents', () => {
  // 1. Piège +115 / +230 (addition au lieu de division m/V)
  const trap115 = MASVOL_PROMPTS.filter((p) => p.options && (p.options.includes('115') || p.options.includes('230')));
  assert.ok(trap115.length >= 2, 'piège +115/230 manquant');
  const remarkQ = MASVOL_PROMPTS.find((p) => p.id === 'prop-remarque-quotient');
  assert.ok(remarkQ && remarkQ.options.some((o) => o.includes('115')));

  // 2. Piège inversion au-dessus / au-dessous
  const dirTraps = MASVOL_PROMPTS.filter((p) => /au-dessus|au-dessous/i.test(p.t));
  assert.ok(dirTraps.length >= 6, 'pièges de sens au-dessus/au-dessous insuffisants');

  // 3. Piège volumes différents ("pour un même volume")
  const diffVolTraps = MASVOL_PROMPTS.filter((p) =>
    p.id.startsWith('sup-volumes-differents') || p.id.startsWith('prop-comparer-diff-vol')
  );
  assert.ok(diffVolTraps.length >= 4, 'pièges à volumes différents insuffisants');
});

test('les schémas SVG inline sont valides et compatibles CSP (sans style= ni script)', () => {
  const withSvg = MASVOL_PROMPTS.filter((p) => p.svgSpec);
  assert.ok(withSvg.length >= 10, `seulement ${withSvg.length} items avec SVG`);
  for (const p of withSvg) {
    const svg = buildMasvolSvg(p.svgSpec);
    assert.ok(svg.startsWith('<svg ') && svg.endsWith('</svg>'), `SVG invalide pour ${p.id}`);
    assert.ok(svg.includes('xmlns="http://www.w3.org/2000/svg"'), `xmlns SVG manquant pour ${p.id}`);
    assert.ok(!/\bstyle\s*=/i.test(svg), `attribut style= interdit par CSP dans ${p.id}`);
    assert.ok(!/<script/i.test(svg), `balise script interdite dans ${p.id}`);
  }
});

test('un schéma ne recopie jamais une valeur non numérique ou une couleur inconnue dans le balisage', () => {
  const hostile = '50"/><script>alert(1)</script><text x="';
  assert.throws(() => buildMasvolSvg({ kind: 'cylinder', levelMl: 60, beforeMl: hostile }), /nombre/);
  assert.throws(() => buildMasvolSvg({ kind: 'cylinder', levelMl: hostile }), /nombre/);
  assert.throws(() => buildMasvolSvg({ kind: 'cylinder', levelMl: 40, maxMl: 0 }), /nombre/);
  const glass = buildMasvolSvg({ kind: 'glass', layers: [{ color: 'constructor', label: 'A' }, { color: 'eau', label: 'B' }] });
  assert.ok(!/undefined|function/.test(glass), 'une clé du prototype ne doit pas servir de couleur');
  const bal = buildMasvolSvg({ kind: 'balance', display: '0,0 g', liquidColor: 'toString' });
  assert.ok(!/undefined|function/.test(bal), 'une clé du prototype ne doit pas servir de couleur');
});

test('« arrondi au centième » refuse un centième faux, mais accepte la valeur non arrondie', () => {
  for (const [id, exact, wrong] of [['prop-mv-ethanol-exp', '0,7625', ['0,75', '0,77']], ['prop-mv-huile-exp', '0,9735', ['0,96', '0,98']]]) {
    const q = buildMasvolItem(MASVOL_PROMPTS.find((p) => p.id === id));
    assert.equal(checkAnswer(q, fr(q.a)), true, id);
    assert.equal(checkAnswer(q, exact), true, id + ' ' + exact);
    for (const w of wrong) assert.equal(checkAnswer(q, w), false, id + ' accepte ' + w);
  }
});

test('« à 0,1 près » refuse le dixième voisin, même à la frontière', () => {
  const p = ALL_BANK_PROMPTS.find((x) => x.id === 'c3s-16');
  const q = buildBankItem(p);
  assert.equal(checkAnswer(q, '2,3'), true);
  assert.equal(checkAnswer(q, '2,27'), true);
  assert.equal(checkAnswer(q, '2,25'), false);
  assert.equal(checkAnswer(q, '2,35'), false);
});
