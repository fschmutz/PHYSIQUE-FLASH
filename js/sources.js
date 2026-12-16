/**
 * Registre officiel des programmes (BO / éduscol) applicables en 2026-2027
 * et répartition des chapitres par niveau (6e, 5e, 4e, 3e).
 *
 * Références officielles en vigueur pour l'année scolaire 2026-2027 :
 * - 6ème (cycle 3, Sciences et technologie) : BO n° 25 du 22 juin 2023
 *   (Arrêté du 15 juin 2023, NOR MENE2314101A ; le nouveau programme du BO n° 24 du 11 juin 2026,
 *   arrêté du 5 juin 2026, NOR MENE2611650A, ne s'applique en 6ème qu'à la rentrée 2027-2028).
 * - 5ème, 4ème, 3ème (cycle 4, Physique-chimie) : BO n° 31 du 30 juillet 2020 (NOR MENE2018714A).
 *   Ce programme est écrit pour le cycle entier : la répartition par classe ci-dessous est
 *   indicative, d'après l'Aide à la construction d'une progression en physique-chimie au cycle 4 (éduscol).
 */

export const BO_REFS = Object.freeze({
  c3_2023: 'BO n° 25 du 22 juin 2023 (Cycle 3 — Sciences et technologie, en vigueur en 6e en 2026-2027)',
  c4_2020: 'BO n° 31 du 30 juillet 2020 (Cycle 4 — Physique-chimie, en vigueur 5e-3e en 2026-2027) ; répartition par classe indicative (repères éduscol)'
});

export const GRADES = Object.freeze(['6e', '5e', '4e', '3e']);

export const GRADE_LABELS = Object.freeze({
  '6e': '6ème',
  '5e': '5ème',
  '4e': '4ème',
  '3e': '3ème'
});

/** Registre officiel des sources : chaque item généré porte un `source` présent ici. */
export const SOURCES = Object.freeze({
  /* ---------- 6ème (Cycle 3 — Sciences et technologie + fiches de cours) ---------- */
  'cours-chap1-act1': {
    id: 'cours-chap1-act1',
    grade: '6e',
    bo: BO_REFS.c3_2023,
    label: '6e — Chapitre 1, Activité 1 : Les trajectoires à Marseille (Mouvements)'
  },
  'cours-chap1-act2': {
    id: 'cours-chap1-act2',
    grade: '6e',
    bo: BO_REFS.c3_2023,
    label: '6e — Chapitre 1, Activité 2 : Vitesse au stade Vélodrome (V = d / t)'
  },
  'cours-chap1-conv': {
    id: 'cours-chap1-conv',
    grade: '6e',
    bo: BO_REFS.c3_2023,
    label: '6e — Chapitre 1 : Conversions de distance, durée et vitesse'
  },
  'cours-chap2-act2': {
    id: 'cours-chap2-act2',
    grade: '6e',
    bo: BO_REFS.c3_2023,
    label: '6e — Chapitre 2, Activité 2 : Le cocktail arc-en-ciel (superposition)'
  },
  'cours-chap2-proportionnalite': {
    id: 'cours-chap2-proportionnalite',
    grade: '6e',
    bo: BO_REFS.c3_2023,
    label: "6e — Chapitre 2 : Proportionnalité entre masse et volume d'un corps homogène"
  },
  'bo-cycle3-matiere': {
    id: 'bo-cycle3-matiere',
    grade: '6e',
    bo: BO_REFS.c3_2023,
    label: '6e — BO cycle 3 : Masse, volume, unités, éprouvette, balance/Tare, miscibilité'
  },
  'bo-c3-st-etats': {
    id: 'bo-c3-st-etats',
    grade: '6e',
    bo: BO_REFS.c3_2023,
    label: '6e — BO cycle 3 : États, propriétés physiques et changements d’état de la matière'
  },
  'bo-c3-st-melanges': {
    id: 'bo-c3-st-melanges',
    grade: '6e',
    bo: BO_REFS.c3_2023,
    label: '6e — BO cycle 3 : Mélanges, séparations, saturation, air et transformations chimiques'
  },
  'bo-c3-st-energie': {
    id: 'bo-c3-st-energie',
    grade: '6e',
    bo: BO_REFS.c3_2023,
    label: '6e — BO cycle 3 : Ressources en énergie, formes et conversions d’énergie'
  },
  'bo-c3-st-signaux': {
    id: 'bo-c3-st-signaux',
    grade: '6e',
    bo: BO_REFS.c3_2023,
    label: '6e — BO cycle 3 : Lumière, ombres, circuit électrique à une boucle, signaux et information'
  },

  /* ---------- 5ème (Cycle 4 — Physique-chimie) ---------- */
  'bo-c4-pc-5e-matiere': {
    id: 'bo-c4-pc-5e-matiere',
    grade: '5e',
    bo: BO_REFS.c4_2020,
    label: '5e — BO cycle 4 : États, modèle particulaire, changements d’état et conservation de la masse'
  },
  'bo-c4-pc-5e-melanges': {
    id: 'bo-c4-pc-5e-melanges',
    grade: '5e',
    bo: BO_REFS.c4_2020,
    label: '5e — BO cycle 4 : Corps pur, mélanges, dissolution, solubilité, tests d’identification et pH'
  },
  'bo-c4-pc-5e-mouvement': {
    id: 'bo-c4-pc-5e-mouvement',
    grade: '5e',
    bo: BO_REFS.c4_2020,
    label: '5e — BO cycle 4 : Référentiel, trajectoire, vitesse (valeur, direction, sens) et v = d / t'
  },
  'bo-c4-pc-5e-elec': {
    id: 'bo-c4-pc-5e-elec',
    grade: '5e',
    bo: BO_REFS.c4_2020,
    label: '5e — BO cycle 4 : Circuits en série et en dérivation, sens du courant, sécurité et énergie'
  },
  'bo-c4-pc-5e-signaux': {
    id: 'bo-c4-pc-5e-signaux',
    grade: '5e',
    bo: BO_REFS.c4_2020,
    label: '5e — BO cycle 4 : Sources lumineuses, propagation rectiligne, ombres, éclipses et son'
  },

  /* ---------- 4ème (Cycle 4 — Physique-chimie) ---------- */
  'bo-c4-pc-4e-rho': {
    id: 'bo-c4-pc-4e-rho',
    grade: '4e',
    bo: BO_REFS.c4_2020,
    label: '4e — BO cycle 4 : Masse volumique (ρ = m / V) et identification d’espèces chimiques'
  },
  'bo-c4-pc-4e-chimie': {
    id: 'bo-c4-pc-4e-chimie',
    grade: '4e',
    bo: BO_REFS.c4_2020,
    label: '4e — BO cycle 4 : Composition de l’air, atomes, molécules, combustions et équations'
  },
  'bo-c4-pc-4e-forces': {
    id: 'bo-c4-pc-4e-forces',
    grade: '4e',
    bo: BO_REFS.c4_2020,
    label: '4e — BO cycle 4 : Interactions, modélisation d’une force (N), dynamomètre et vitesse'
  },
  'bo-c4-pc-4e-elec': {
    id: 'bo-c4-pc-4e-elec',
    grade: '4e',
    bo: BO_REFS.c4_2020,
    label: '4e — BO cycle 4 : Intensité (A), tension (V), lois des circuits série et dérivation'
  },
  'bo-c4-pc-4e-ohm': {
    id: 'bo-c4-pc-4e-ohm',
    grade: '4e',
    bo: BO_REFS.c4_2020,
    label: "4e — BO cycle 4 : Résistance électrique (Ω) et loi d'Ohm (U = R × I)"
  },
  'bo-c4-pc-4e-signaux': {
    id: 'bo-c4-pc-4e-signaux',
    grade: '4e',
    bo: BO_REFS.c4_2020,
    label: '4e — BO cycle 4 : Vitesse du son et de la lumière, écho, fréquences (Hz) et année-lumière'
  },

  /* ---------- 3ème (Cycle 4 — Physique-chimie) ---------- */
  'bo-c4-pc-3e-atome': {
    id: 'bo-c4-pc-3e-atome',
    grade: '3e',
    bo: BO_REFS.c4_2020,
    label: '3e — BO cycle 4 : Structure de l’atome (protons, neutrons, électrons, Z) et Univers'
  },
  'bo-c4-pc-3e-ions-ph': {
    id: 'bo-c4-pc-3e-ions-ph',
    grade: '3e',
    bo: BO_REFS.c4_2020,
    label: '3e — BO cycle 4 : Ions, tests caractéristiques, pH (H⁺/HO⁻) et réactions acide-métal'
  },
  'bo-c4-pc-3e-poids': {
    id: 'bo-c4-pc-3e-poids',
    grade: '3e',
    bo: BO_REFS.c4_2020,
    label: '3e — BO cycle 4 : Gravitation universelle, poids et masse (P = m × g)'
  },
  'bo-c4-pc-3e-ec': {
    id: 'bo-c4-pc-3e-ec',
    grade: '3e',
    bo: BO_REFS.c4_2020,
    label: '3e — BO cycle 4 : Énergie cinétique (Ec = ½ m v²), énergie mécanique et sécurité routière'
  },
  'bo-c4-pc-3e-puissance': {
    id: 'bo-c4-pc-3e-puissance',
    grade: '3e',
    bo: BO_REFS.c4_2020,
    label: '3e — BO cycle 4 : Puissance électrique nominale (P = U × I) et protection des circuits'
  },
  'bo-c4-pc-3e-energie': {
    id: 'bo-c4-pc-3e-energie',
    grade: '3e',
    bo: BO_REFS.c4_2020,
    label: '3e — BO cycle 4 : Énergie électrique (E = P × t, J et kWh) et bilans énergétiques'
  },
  'bo-c4-pc-3e-signaux': {
    id: 'bo-c4-pc-3e-signaux',
    grade: '3e',
    bo: BO_REFS.c4_2020,
    label: '3e — BO cycle 4 : Ondes électromagnétiques, décibels, chaîne d’information et codage binaire'
  }
});

export const SYLLABUS_SOURCES = Object.freeze(Object.keys(SOURCES));

/** Chapitres disponibles par niveau de collège (hors `mix`, ajouté automatiquement). */
export const CHAPTERS_BY_GRADE = Object.freeze({
  '6e': [
    { key: 'traj', label: 'Trajectoires', hint: 'rectiligne, circulaire, quelconque' },
    { key: 'vitesse', label: 'Vitesse', hint: 'V = d / t, en m/s et en km/h' },
    { key: 'conv', label: 'Conversions', hint: 'km → m, h → s, min → s, km/h → m/s' },
    { key: 'masvol', label: 'Masse et volume', hint: 'cocktail, m/V, éprouvette, Tare' },
    { key: 'c6-matiere', label: 'États & mélanges', hint: 'changements d’état, séparations, air' },
    { key: 'c6-energie', label: 'Énergie & conversions', hint: 'formes, chaînes, renouvelables' },
    { key: 'c6-signaux', label: 'Signaux & circuits', hint: 'ombres, boucle simple, capteurs' }
  ],
  '5e': [
    { key: 'c5-matiere', label: 'Matière & états', hint: 'particules, changements d’état, tests' },
    { key: 'c5-mouvement', label: 'Mouvement & vitesse', hint: 'référentiel, v = d / t, direction' },
    { key: 'c5-elec', label: 'Circuits & énergie', hint: 'série, dérivation, sens du courant' },
    { key: 'c5-signaux', label: 'Lumière & son', hint: 'propagation rectiligne, ombres, son' }
  ],
  '4e': [
    { key: 'c4-matiere', label: 'Masse vol. & atomes', hint: 'ρ = m / V, air, molécules, combustions' },
    { key: 'c4-mouvement', label: 'Interactions & forces', hint: 'forces (N), dynamomètre, v = d / t' },
    { key: 'c4-elec', label: 'Intensité, U & Ohm', hint: 'lois U/I, résistance, U = R × I' },
    { key: 'c4-signaux', label: 'Son & lumière', hint: '340 m/s, écho, Hz, 300 000 km/s' }
  ],
  '3e': [
    { key: 'c3-matiere', label: 'Atomes, ions & pH', hint: 'Z, électrons, tests d’ions, acide-métal' },
    { key: 'c3-mouvement', label: 'Poids & Ec', hint: 'gravitation, P = m × g, Ec = ½ m v²' },
    { key: 'c3-energie', label: 'Puissance & énergie', hint: 'P = U × I, E = P × t, J et kWh' },
    { key: 'c3-signaux', label: 'Ondes & information', hint: 'spectre, dB, binaire, année-lumière' }
  ]
});

/** Retourne le niveau associé à un mode (ou null pour `mix`). */
export const MODE_TO_GRADE = Object.freeze(
  Object.entries(CHAPTERS_BY_GRADE).reduce((acc, [grade, chapters]) => {
    for (const ch of chapters) acc[ch.key] = grade;
    return acc;
  }, {})
);
