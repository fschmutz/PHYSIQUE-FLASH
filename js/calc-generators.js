/**
 * Générateurs paramétriques de calculs de physique-chimie (5e, 4e, 3e).
 * Chaque item porte `calcSpec` pour vérification indépendante dans les tests
 * et une explication étape par étape en français.
 */

function frNum(n) {
  const r = Math.round(n * 1e6) / 1e6;
  return (r === 0 ? 0 : r).toString().replace('.', ',');
}

function pick(arr, rnd) {
  return arr[Math.floor(rnd() * arr.length)];
}

function typedItem({ t, a, tol = 0, tag, fam, famKey, source, explain, calcSpec }) {
  return {
    t,
    a,
    aLabel: frNum(a),
    tol,
    choices: null,
    tag,
    fam,
    famKey,
    source,
    explain,
    calcSpec
  };
}

/* ================================================================== *
 * 5ème — Calculs paramétriques
 * ================================================================== */

export function gen5eMouvement(level, fam, rnd) {
  const L = Math.min(5, Math.max(1, level | 0));
  const useKmh = rnd() < 0.5;
  if (useKmh) {
    const vs = L <= 2 ? [10, 15, 20, 30, 40, 50, 60] : [12, 18, 24, 36, 45, 72, 80, 90, 120];
    const ts = L <= 2 ? [1, 2, 3, 4] : [0.5, 1.5, 2, 2.5, 3];
    const v = pick(vs, rnd);
    const t = pick(ts, rnd);
    const d = Math.round(v * t * 1e6) / 1e6;
    return typedItem({
      t: `Un train parcourt ${frNum(d)} km en ${frNum(t)} h (mouvement uniforme). Vitesse en km/h ?`,
      a: v,
      tag: 'v = d / t',
      fam,
      famKey: 'c5-mouvement',
      source: 'bo-c4-pc-5e-mouvement',
      explain: `Étape 1 : v = d ÷ t. Étape 2 : ${frNum(d)} ÷ ${frNum(t)} = ${frNum(v)} km/h.`,
      calcSpec: { op: 'div', a: d, b: t }
    });
  }
  const vs = L <= 2 ? [2, 4, 5, 6, 8, 10] : [2.5, 3, 4, 5, 7.5, 8, 12, 15];
  const ts = L <= 2 ? [2, 4, 5, 10] : [4, 6, 8, 10, 12, 20];
  const v = pick(vs, rnd);
  const t = pick(ts, rnd);
  const d = Math.round(v * t * 1e6) / 1e6;
  return typedItem({
    t: `Un cycliste parcourt ${frNum(d)} m en ${frNum(t)} s. Quelle est sa vitesse (en m/s) ?`,
    a: v,
    tag: 'v = d / t',
    fam,
    famKey: 'c5-mouvement',
    source: 'bo-c4-pc-5e-mouvement',
    explain: `Étape 1 : v = d ÷ t. Étape 2 : ${frNum(d)} ÷ ${frNum(t)} = ${frNum(v)} m/s.`,
    calcSpec: { op: 'div', a: d, b: t }
  });
}

export function gen5eMatiere(level, fam, rnd) {
  const mEau = pick([100, 150, 200, 250, 300], rnd);
  const mSel = pick([5, 10, 12, 15, 20, 25], rnd);
  const total = mEau + mSel;
  return typedItem({
    t: `On dissout ${mSel} g de sel dans ${mEau} g d’eau. Quelle est la masse totale de la solution (en g) ?`,
    a: total,
    tag: 'Conservation masse',
    fam,
    famKey: 'c5-matiere',
    source: 'bo-c4-pc-5e-melanges',
    explain: `La masse se conserve lors d’une dissolution : m_total = ${mEau} + ${mSel} = ${total} g.`,
    calcSpec: { op: 'add', a: mEau, b: mSel }
  });
}

/* ================================================================== *
 * 4ème — Calculs paramétriques (ρ = m/V, U = R×I, lois U/I, v = d/t, son/lumière)
 * ================================================================== */

const MATERIALS_4E = [
  { name: 'aluminium', rho: 2.7 },
  { name: 'eau', rho: 1 },
  { name: 'huile', rho: 0.9 },
  { name: 'fer', rho: 7.8 },
  { name: 'cuivre', rho: 8.9 },
  { name: 'éthanol', rho: 0.8 }
];

export function gen4eRho(level, fam, rnd) {
  const L = Math.min(5, Math.max(1, level | 0));
  const mat = pick(MATERIALS_4E, rnd);
  const V = pick([10, 20, 50, 100, 200], rnd);
  const m = Math.round(mat.rho * V * 1e6) / 1e6;
  const kind = L <= 2 ? 'rho' : pick(['rho', 'm', 'V'], rnd);

  if (kind === 'rho') {
    return typedItem({
      t: `Un échantillon de ${V} cm³ a une masse de ${frNum(m)} g. Masse volumique ρ (en g/cm³) ?`,
      a: mat.rho,
      tag: 'ρ = m / V',
      fam,
      famKey: 'c4-matiere',
      source: 'bo-c4-pc-4e-rho',
      explain: `Étape 1 : ρ = m ÷ V. Étape 2 : ${frNum(m)} ÷ ${V} = ${frNum(mat.rho)} g/cm³ (${mat.name}).`,
      calcSpec: { op: 'div', a: m, b: V }
    });
  }
  if (kind === 'm') {
    return typedItem({
      t: `Masse volumique de l’échantillon (${mat.name}) : ${frNum(mat.rho)} g/cm³. Masse (en g) de ${V} cm³ ?`,
      a: m,
      tag: 'm = ρ × V',
      fam,
      famKey: 'c4-matiere',
      source: 'bo-c4-pc-4e-rho',
      explain: `Étape 1 : m = ρ × V. Étape 2 : ${frNum(mat.rho)} × ${V} = ${frNum(m)} g.`,
      calcSpec: { op: 'mul', a: mat.rho, b: V }
    });
  }
  return typedItem({
    t: `Masse volumique (${mat.name}) : ${frNum(mat.rho)} g/cm³. Volume (en cm³) d’un bloc de ${frNum(m)} g ?`,
    a: V,
    tag: 'V = m / ρ',
    fam,
    famKey: 'c4-matiere',
    source: 'bo-c4-pc-4e-rho',
    explain: `Étape 1 : V = m ÷ ρ. Étape 2 : ${frNum(m)} ÷ ${frNum(mat.rho)} = ${V} cm³.`,
    calcSpec: { op: 'div', a: m, b: mat.rho }
  });
}

export function gen4eOhm(level, fam, rnd) {
  const L = Math.min(5, Math.max(1, level | 0));
  const kind = pick(['U', 'I', 'R', 'serieU', 'noeudI'], rnd);

  if (kind === 'serieU') {
    const u1 = pick([2, 2.5, 3, 3.5, 4, 4.5, 5, 6], rnd);
    const u2 = pick([1.5, 2, 2.5, 3, 4, 4.5, 5, 6], rnd);
    const uGen = Math.round((u1 + u2) * 1e6) / 1e6;
    return typedItem({
      t: `Circuit série (2 lampes) : U_générateur = ${frNum(uGen)} V et U₁ = ${frNum(u1)} V. Tension U₂ (en V) ?`,
      a: u2,
      tag: 'Additivité U',
      fam,
      famKey: 'c4-elec',
      source: 'bo-c4-pc-4e-elec',
      explain: `En série, U_générateur = U₁ + U₂, donc U₂ = ${frNum(uGen)} − ${frNum(u1)} = ${frNum(u2)} V.`,
      calcSpec: { op: 'sub', a: uGen, b: u1 }
    });
  }

  if (kind === 'noeudI') {
    const i1 = pick([0.1, 0.15, 0.2, 0.25, 0.3, 0.4, 0.5], rnd);
    const i2 = pick([0.1, 0.15, 0.2, 0.25, 0.3, 0.4], rnd);
    const iTot = Math.round((i1 + i2) * 1e6) / 1e6;
    return typedItem({
      t: `Circuit en dérivation : I₁ = ${frNum(i1)} A et I₂ = ${frNum(i2)} A. Intensité principale I (en A) ?`,
      a: iTot,
      tag: 'Loi des nœuds',
      fam,
      famKey: 'c4-elec',
      source: 'bo-c4-pc-4e-elec',
      explain: `En dérivation, I = I₁ + I₂ = ${frNum(i1)} + ${frNum(i2)} = ${frNum(iTot)} A.`,
      calcSpec: { op: 'add', a: i1, b: i2 }
    });
  }

  const Rs = L <= 2 ? [10, 20, 25, 50, 100] : [10, 15, 20, 25, 40, 50, 100, 200];
  const Is = [0.05, 0.1, 0.2, 0.25, 0.3, 0.4, 0.5];
  const R = pick(Rs, rnd);
  const I = pick(Is, rnd);
  const U = Math.round(R * I * 1e6) / 1e6;

  if (kind === 'U') {
    return typedItem({
      t: `Loi d’Ohm : R = ${R} Ω et I = ${frNum(I)} A. Calcule la tension U (en V).`,
      a: U,
      tag: 'U = R × I',
      fam,
      famKey: 'c4-elec',
      source: 'bo-c4-pc-4e-ohm',
      explain: `Étape 1 : U = R × I. Étape 2 : ${R} × ${frNum(I)} = ${frNum(U)} V.`,
      calcSpec: { op: 'mul', a: R, b: I }
    });
  }
  if (kind === 'I') {
    return typedItem({
      t: `Loi d’Ohm : U = ${frNum(U)} V et R = ${R} Ω. Calcule l’intensité I (en A).`,
      a: I,
      tag: 'I = U / R',
      fam,
      famKey: 'c4-elec',
      source: 'bo-c4-pc-4e-ohm',
      explain: `Étape 1 : I = U ÷ R. Étape 2 : ${frNum(U)} ÷ ${R} = ${frNum(I)} A.`,
      calcSpec: { op: 'div', a: U, b: R }
    });
  }
  return typedItem({
    t: `Loi d’Ohm : U = ${frNum(U)} V et I = ${frNum(I)} A. Calcule la résistance R (en Ω).`,
    a: R,
    tag: 'R = U / I',
    fam,
    famKey: 'c4-elec',
    source: 'bo-c4-pc-4e-ohm',
    explain: `Étape 1 : R = U ÷ I. Étape 2 : ${frNum(U)} ÷ ${frNum(I)} = ${R} Ω.`,
    calcSpec: { op: 'div', a: U, b: I }
  });
}

export function gen4eForces(level, fam, rnd) {
  const vs = [5, 8, 10, 12, 15, 20, 25];
  const ts = [2, 4, 5, 6, 8, 10];
  const v = pick(vs, rnd);
  const t = pick(ts, rnd);
  const d = v * t;
  const ask = pick(['d', 't'], rnd);
  if (ask === 'd') {
    return typedItem({
      t: `Un mobile avance à vitesse constante v = ${v} m/s pendant ${t} s. Distance parcourue (en m) ?`,
      a: d,
      tag: 'd = v × t',
      fam,
      famKey: 'c4-mouvement',
      source: 'bo-c4-pc-4e-forces',
      explain: `Étape 1 : d = v × t. Étape 2 : ${v} × ${t} = ${d} m.`,
      calcSpec: { op: 'mul', a: v, b: t }
    });
  }
  return typedItem({
    t: `Un mobile parcourt ${d} m à vitesse constante v = ${v} m/s. Durée du parcours (en s) ?`,
    a: t,
    tag: 't = d / v',
    fam,
    famKey: 'c4-mouvement',
    source: 'bo-c4-pc-4e-forces',
    explain: `Étape 1 : t = d ÷ v. Étape 2 : ${d} ÷ ${v} = ${t} s.`,
    calcSpec: { op: 'div', a: d, b: v }
  });
}

export function gen4eSignaux(level, fam, rnd) {
  const kind = pick(['orage', 'echo', 'lumiere'], rnd);
  if (kind === 'orage') {
    const t = pick([2, 3, 4, 5, 6, 8, 10], rnd);
    const d = 340 * t;
    return typedItem({
      t: `Le tonnerre arrive ${t} s après l’éclair (v_son = 340 m/s). Distance de l’orage (en m) ?`,
      a: d,
      tag: 'Son : d = v × t',
      fam,
      famKey: 'c4-signaux',
      source: 'bo-c4-pc-4e-signaux',
      explain: `Étape 1 : d = v × t. Étape 2 : 340 × ${t} = ${d} m.`,
      calcSpec: { op: 'mul', a: 340, b: t }
    });
  }
  if (kind === 'echo') {
    const t = pick([0.5, 1, 1.5, 2, 3, 4], rnd);
    const d = Math.round(340 * t / 2 * 1e6) / 1e6;
    return typedItem({
      t: `Un écho revient au bout de ${frNum(t)} s (aller-retour, v = 340 m/s). Distance de la falaise (en m) ?`,
      a: d,
      tag: 'Écho : d = v×t/2',
      fam,
      famKey: 'c4-signaux',
      source: 'bo-c4-pc-4e-signaux',
      explain: `Étape 1 : aller-retour = 340 × ${frNum(t)} = ${frNum(340 * t)} m. Étape 2 : on divise par 2 → ${frNum(d)} m.`,
      calcSpec: { op: 'echo', v: 340, t }
    });
  }
  const t = pick([1, 2, 3, 5, 10], rnd);
  const dKm = 300000 * t;
  return typedItem({
    t: `La lumière voyage à 300 000 km/s. Distance parcourue en ${t} s (en milliers de km) ?`,
    a: 300 * t,
    tag: 'Lumière : d = c×t',
    fam,
    famKey: 'c4-signaux',
    source: 'bo-c4-pc-4e-signaux',
    explain: `Étape 1 : d = 300 000 × ${t} = ${dKm} km. Étape 2 : soit ${300 * t} milliers de km.`,
    calcSpec: { op: 'mul', a: 300, b: t }
  });
}

/* ================================================================== *
 * 3ème — Calculs paramétriques (P = m×g, Ec = ½mv², P = U×I, E = P×t, atomes)
 * ================================================================== */

export function gen3eMouvement(level, fam, rnd) {
  const kind = pick(['poidsTerre', 'masseTerre', 'poidsLune', 'ec', 'em', 'arret'], rnd);

  if (kind === 'poidsTerre') {
    const m = pick([2, 5, 10, 20, 45, 50, 60, 75], rnd);
    const P = Math.round(m * 9.8 * 1e6) / 1e6;
    return typedItem({
      t: `Sur Terre (g = 9,8 N/kg), quel est le poids P (en N) d’un objet de masse ${m} kg ?`,
      a: P,
      tag: 'P = m × g',
      fam,
      famKey: 'c3-mouvement',
      source: 'bo-c4-pc-3e-poids',
      explain: `Étape 1 : P = m × g. Étape 2 : ${m} × 9,8 = ${frNum(P)} N.`,
      calcSpec: { op: 'mul', a: m, b: 9.8 }
    });
  }

  if (kind === 'masseTerre') {
    const m = pick([5, 10, 20, 30, 50, 80], rnd);
    const P = Math.round(m * 9.8 * 1e6) / 1e6;
    return typedItem({
      t: `Sur Terre (g = 9,8 N/kg), un objet a un poids P = ${frNum(P)} N. Quelle est sa masse m (en kg) ?`,
      a: m,
      tag: 'm = P / g',
      fam,
      famKey: 'c3-mouvement',
      source: 'bo-c4-pc-3e-poids',
      explain: `Étape 1 : m = P ÷ g. Étape 2 : ${frNum(P)} ÷ 9,8 = ${m} kg.`,
      calcSpec: { op: 'div', a: P, b: 9.8 }
    });
  }

  if (kind === 'poidsLune') {
    const m = pick([10, 20, 50, 60, 80, 100], rnd);
    const P = Math.round(m * 1.6 * 1e6) / 1e6;
    return typedItem({
      t: `Sur la Lune (g = 1,6 N/kg), quel est le poids P (en N) d’un astronaute de masse ${m} kg ?`,
      a: P,
      tag: 'P = m × g (Lune)',
      fam,
      famKey: 'c3-mouvement',
      source: 'bo-c4-pc-3e-poids',
      explain: `La masse ne change pas, mais g vaut 1,6 N/kg : P = ${m} × 1,6 = ${frNum(P)} N.`,
      calcSpec: { op: 'mul', a: m, b: 1.6 }
    });
  }

  if (kind === 'ec') {
    const m = pick([2, 4, 6, 10, 20, 50, 100], rnd);
    const v = pick([2, 3, 4, 5, 6, 10], rnd);
    const ec = Math.round(0.5 * m * v * v * 1e6) / 1e6;
    return typedItem({
      t: `Objet de masse m = ${m} kg roulant à v = ${v} m/s. Énergie cinétique Ec (en J) ?`,
      a: ec,
      tag: 'Ec = ½ m v²',
      fam,
      famKey: 'c3-mouvement',
      source: 'bo-c4-pc-3e-ec',
      explain: `Étape 1 : Ec = 0,5 × m × v². Étape 2 : 0,5 × ${m} × ${v}² = 0,5 × ${m} × ${v * v} = ${frNum(ec)} J.`,
      calcSpec: { op: 'ec', m, v }
    });
  }

  if (kind === 'em') {
    const ec = pick([120, 250, 400, 600, 850], rnd);
    const ep = pick([150, 300, 500, 750, 1000], rnd);
    const em = ec + ep;
    return typedItem({
      t: `Un skieur possède Ec = ${ec} J et Ep = ${ep} J. Quelle est son énergie mécanique Em (en J) ?`,
      a: em,
      tag: 'Em = Ec + Ep',
      fam,
      famKey: 'c3-mouvement',
      source: 'bo-c4-pc-3e-ec',
      explain: `L’énergie mécanique est la somme Em = Ec + Ep = ${ec} + ${ep} = ${em} J.`,
      calcSpec: { op: 'add', a: ec, b: ep }
    });
  }

  const dr = pick([14, 15, 20, 25, 30], rnd);
  const df = pick([12, 18, 25, 36, 50, 70], rnd);
  return typedItem({
    t: `Distance de réaction D_R = ${dr} m et distance de freinage D_F = ${df} m. Distance d’arrêt D_A (en m) ?`,
    a: dr + df,
    tag: 'Sécurité routière',
    fam,
    famKey: 'c3-mouvement',
    source: 'bo-c4-pc-3e-ec',
    explain: `D_A = D_R + D_F = ${dr} + ${df} = ${dr + df} m.`,
    calcSpec: { op: 'add', a: dr, b: df }
  });
}

export function gen3eEnergie(level, fam, rnd) {
  const kind = pick(['P', 'I', 'Ej', 'Ekwh'], rnd);

  if (kind === 'P') {
    const U = pick([12, 24, 230], rnd);
    const I = U === 230 ? pick([1, 2, 3, 4, 5, 10], rnd) : pick([0.5, 1, 2, 3, 5], rnd);
    const P = Math.round(U * I * 1e6) / 1e6;
    return typedItem({
      t: `Un appareil fonctionne sous U = ${U} V avec I = ${frNum(I)} A. Puissance électrique P (en W) ?`,
      a: P,
      tag: 'P = U × I',
      fam,
      famKey: 'c3-energie',
      source: 'bo-c4-pc-3e-puissance',
      explain: `Étape 1 : P = U × I. Étape 2 : ${U} × ${frNum(I)} = ${frNum(P)} W.`,
      calcSpec: { op: 'mul', a: U, b: I }
    });
  }

  if (kind === 'I') {
    const U = pick([12, 20, 230], rnd);
    const I = U === 230 ? pick([1, 2, 4, 5, 8, 10], rnd) : pick([0.5, 1, 2, 3, 4], rnd);
    const P = Math.round(U * I * 1e6) / 1e6;
    return typedItem({
      t: `Un appareil de puissance P = ${frNum(P)} W est branché sous U = ${U} V. Intensité I (en A) ?`,
      a: I,
      tag: 'I = P / U',
      fam,
      famKey: 'c3-energie',
      source: 'bo-c4-pc-3e-puissance',
      explain: `Étape 1 : I = P ÷ U. Étape 2 : ${frNum(P)} ÷ ${U} = ${frNum(I)} A.`,
      calcSpec: { op: 'div', a: P, b: U }
    });
  }

  if (kind === 'Ej') {
    const P = pick([10, 20, 50, 60, 100, 500], rnd);
    const t = pick([10, 20, 30, 60, 100], rnd);
    const E = P * t;
    return typedItem({
      t: `Une lampe de puissance P = ${P} W reste allumée pendant ${t} s. Énergie consommée E (en J) ?`,
      a: E,
      tag: 'E = P × t (J)',
      fam,
      famKey: 'c3-energie',
      source: 'bo-c4-pc-3e-energie',
      explain: `Étape 1 : E = P × t (P en W, t en s → E en J). Étape 2 : ${P} × ${t} = ${E} J.`,
      calcSpec: { op: 'mul', a: P, b: t }
    });
  }

  const Pkw = pick([0.5, 1, 1.5, 2, 2.5, 3], rnd);
  const th = pick([1, 2, 3, 4, 5], rnd);
  const E = Math.round(Pkw * th * 1e6) / 1e6;
  return typedItem({
    t: `Un radiateur de ${frNum(Pkw)} kW fonctionne pendant ${th} h. Énergie consommée E (en kWh) ?`,
    a: E,
    tag: 'E = P × t (kWh)',
    fam,
    famKey: 'c3-energie',
    source: 'bo-c4-pc-3e-energie',
    explain: `Étape 1 : E = P × t (P en kW, t en h → E en kWh). Étape 2 : ${frNum(Pkw)} × ${th} = ${frNum(E)} kWh.`,
    calcSpec: { op: 'mul', a: Pkw, b: th }
  });
}

const IONS_3E = [
  { name: 'sodium Na⁺', z: 11, charge: 1 },
  { name: 'magnésium Mg²⁺', z: 12, charge: 2 },
  { name: 'aluminium Al³⁺', z: 13, charge: 3 },
  { name: 'chlorure Cl⁻', z: 17, charge: -1 },
  { name: 'oxyde O²⁻', z: 8, charge: -2 },
  { name: 'fer II Fe²⁺', z: 26, charge: 2 },
  { name: 'fer III Fe³⁺', z: 26, charge: 3 },
  { name: 'cuivre II Cu²⁺', z: 29, charge: 2 }
];

export function gen3eAtomeIon(level, fam, rnd) {
  const ion = pick(IONS_3E, rnd);
  const eCount = ion.z - ion.charge;
  const verb = ion.charge > 0 ? `a perdu ${ion.charge} électron(s)` : `a gagné ${-ion.charge} électron(s)`;
  return typedItem({
    t: `L’atome possède Z = ${ion.z} protons. Combien d’électrons possède l’ion ${ion.name} ?`,
    a: eCount,
    tag: 'Électrons d’un ion',
    fam,
    famKey: 'c3-matiere',
    source: 'bo-c4-pc-3e-ions-ph',
    explain: `L’atome neutre a ${ion.z} électrons. L’ion ${ion.name} ${verb} → ${eCount} électrons.`,
    calcSpec: { op: 'sub', a: ion.z, b: ion.charge }
  });
}
