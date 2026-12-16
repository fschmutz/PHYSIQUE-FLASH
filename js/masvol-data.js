/**
 * Banque de questions 6ème « Masse et volume » (Chapitre 2 + BO cycle 3).
 *
 * Les énoncés (`MASVOL_PROMPTS`) et les corrigés (`MASVOL_ANSWERS`) sont séparés
 * par identifiant `id`. Chaque corrigé porte une courte explication étape par étape.
 */

export const MASVOL_SUBTOPICS = Object.freeze({
  superposition: 'Superposition & cocktail',
  proportionnalite: 'Proportionnalité & m/V',
  'masse-volume-unites': 'Masse, volume & unités',
  'conversions-mv': 'Conversions (g, kg, mL, L, cm³)',
  'eprouvette-menisque': 'Éprouvette & ménisque',
  'balance-tare': 'Balance & fonction Tare',
  miscibilite: 'Miscible / non miscible',
  'deplacement-eau': "Volume par déplacement d'eau"
});

export const MASVOL_PROMPTS = [
  /* ================================================================== *
   * 1. Superposition & cocktail arc-en-ciel (cours-chap2-act2) — 14 items
   * ================================================================== */
  {
    id: 'sup-regle-dessous',
    subtopic: 'superposition',
    source: 'cours-chap2-act2',
    minLvl: 1,
    type: 'mcq',
    tag: 'Superposition',
    t: 'Deux liquides A et B non miscibles, de même volume : si la masse de A est supérieure à celle de B, alors A se place…',
    options: ['au-dessous de B', 'au-dessus de B', 'mélangé avec B', 'on ne peut pas savoir']
  },
  {
    id: 'sup-regle-dessus',
    subtopic: 'superposition',
    source: 'cours-chap2-act2',
    minLvl: 1,
    type: 'mcq',
    tag: 'Superposition',
    t: 'Pour qu’un liquide A reste AU-DESSUS d’un liquide B non miscible, pour un même volume, la masse de A doit être…',
    options: ['inférieure à celle de B', 'supérieure à celle de B', 'égale à celle de B', 'toujours de 200 g']
  },
  {
    id: 'sup-piege-direction',
    subtopic: 'superposition',
    source: 'cours-chap2-act2',
    minLvl: 1,
    type: 'mcq',
    tag: 'Piège sens',
    t: 'Deux liquides non miscibles ont le même volume. Le liquide le plus lourd se place…',
    options: ['en bas (au-dessous)', 'en haut (au-dessus)', 'au milieu', 'n’importe où']
  },
  {
    id: 'sup-piege-moins-lourd',
    subtopic: 'superposition',
    source: 'cours-chap2-act2',
    minLvl: 1,
    type: 'mcq',
    tag: 'Piège sens',
    t: 'Pour un même volume, deux liquides non miscibles : celui qui a la plus petite masse se place…',
    options: ['au-dessus', 'au-dessous', 'au fond du verre', 'ils se mélangent']
  },
  {
    id: 'sup-ethanol-huile',
    subtopic: 'superposition',
    source: 'cours-chap2-act2',
    minLvl: 1,
    type: 'mcq',
    tag: 'Expérience',
    t: '20 mL d’éthanol pèsent 15,25 g et 20 mL d’huile pèsent 19,47 g. Quel liquide reste au-dessus ?',
    options: ['L’éthanol', 'L’huile', 'Aucun, ils ont le même volume', 'On ne peut pas savoir'],
    svgSpec: {
      kind: 'glass',
      layers: [
        { color: 'huile', label: '?' },
        { color: 'ethanol', label: '?' }
      ]
    }
  },
  {
    id: 'sup-ethanol-huile-pourquoi',
    subtopic: 'superposition',
    source: 'cours-chap2-act2',
    minLvl: 1,
    type: 'mcq',
    tag: 'Expérience',
    t: 'Pour 20 mL : éthanol = 15,25 g, huile = 19,47 g. Pourquoi l’éthanol reste-t-il au-dessus ?',
    options: [
      'Sa masse est inférieure pour un même volume',
      'Sa masse est supérieure pour un même volume',
      'Parce qu’il est transparent',
      'Parce que 20 mL est un petit volume'
    ]
  },
  {
    id: 'sup-cocktail-fond',
    subtopic: 'superposition',
    source: 'cours-chap2-act2',
    minLvl: 1,
    type: 'mcq',
    tag: 'Cocktail',
    t: 'Pour 200 mL : eau 200 g, orange 210 g, menthe 240 g, grenadine 260 g. Quel liquide va tout au fond ?',
    options: ['La grenadine', 'L’eau', 'Le sirop de menthe', 'Le jus d’orange'],
    svgSpec: {
      kind: 'glass',
      layers: [
        { color: 'grenadine', label: '1 (fond)' },
        { color: 'menthe', label: '2' },
        { color: 'orange', label: '3' },
        { color: 'eau', label: '4 (haut)' }
      ]
    }
  },
  {
    id: 'sup-cocktail-haut',
    subtopic: 'superposition',
    source: 'cours-chap2-act2',
    minLvl: 1,
    type: 'mcq',
    tag: 'Cocktail',
    t: 'Pour 200 mL : eau 200 g, orange 210 g, menthe 240 g, grenadine 260 g. Quel liquide reste tout en haut ?',
    options: ['L’eau', 'La grenadine', 'Le sirop de menthe', 'Le jus d’orange']
  },
  {
    id: 'sup-condition-oubliee',
    subtopic: 'superposition',
    source: 'cours-chap2-act2',
    minLvl: 1,
    type: 'mcq',
    tag: 'Condition clé',
    t: 'Pour comparer les masses de deux liquides et savoir lequel va en dessous, quelle condition est indispensable ?',
    options: [
      'Comparer pour un même volume',
      'Utiliser le même verre',
      'Verser les deux très vite',
      'Avoir des couleurs différentes'
    ]
  },
  {
    id: 'sup-volumes-differents-1',
    subtopic: 'superposition',
    source: 'cours-chap2-act2',
    minLvl: 1,
    type: 'mcq',
    tag: 'Même volume !',
    t: '100 mL de liquide A pèsent 120 g et 200 mL de liquide B pèsent 200 g. Peut-on dire que A va au-dessus juste car 120 < 200 ?',
    options: [
      'Non, les volumes sont différents',
      'Oui, car 120 g est inférieur à 200 g',
      'Oui, car A a un plus petit volume',
      'Oui, le plus petit nombre va en haut'
    ]
  },
  {
    id: 'sup-volumes-differents-2',
    subtopic: 'superposition',
    source: 'cours-chap2-act2',
    minLvl: 2,
    type: 'mcq',
    tag: 'Même volume !',
    t: '50 mL de miel pèsent 70 g et 200 mL d’eau pèsent 200 g. Quel liquide va au-dessous ?',
    options: [
      'Le miel (280 g pour 200 mL)',
      'L’eau (car 200 g > 70 g)',
      'Aucun, on ne peut jamais savoir',
      'Ils ont la même masse pour 200 mL'
    ]
  },
  {
    id: 'sup-ordre-cocktail-bas-haut',
    subtopic: 'superposition',
    source: 'cours-chap2-act2',
    minLvl: 1,
    type: 'order',
    tag: 'Ordre (bas → haut)',
    t: 'Range les liquides du cocktail du BAS vers le HAUT (200 mL : eau 200 g, orange 210 g, menthe 240 g, grenadine 260 g).',
    orderItems: ['Grenadine', 'Sirop de menthe', "Jus d'orange", 'Eau']
  },
  {
    id: 'sup-ordre-cocktail-haut-bas',
    subtopic: 'superposition',
    source: 'cours-chap2-act2',
    minLvl: 2,
    type: 'order',
    tag: 'Ordre (haut → bas)',
    t: 'Range les liquides du cocktail du HAUT vers le BAS (eau 200 g, orange 210 g, menthe 240 g, grenadine 260 g pour 200 mL).',
    orderItems: ['Eau', "Jus d'orange", 'Sirop de menthe', 'Grenadine']
  },
  {
    id: 'sup-ordre-labo-bas-haut',
    subtopic: 'superposition',
    source: 'cours-chap2-act2',
    minLvl: 3,
    type: 'order',
    tag: 'Ordre (bas → haut)',
    t: 'Range du BAS vers le HAUT (pour 100 mL : éthanol 76 g, huile 97 g, eau 100 g, miel 140 g).',
    orderItems: ['Miel', 'Eau', 'Huile', 'Éthanol']
  },

  /* ================================================================== *
   * 2. Proportionnalité & m/V (cours-chap2-proportionnalite) — 14 items
   * ================================================================== */
  {
    id: 'prop-piege-115-col1',
    subtopic: 'proportionnalite',
    source: 'cours-chap2-proportionnalite',
    minLvl: 1,
    type: 'mcq',
    tag: 'Calcul m / V',
    t: 'Grenadine : V = 50 mL et m = 65 g. Que vaut le quotient m / V (en g/mL) ?',
    options: ['1,3', '115', '15', '0,77']
  },
  {
    id: 'prop-piege-115-col2',
    subtopic: 'proportionnalite',
    source: 'cours-chap2-proportionnalite',
    minLvl: 1,
    type: 'mcq',
    tag: 'Calcul m / V',
    t: 'Grenadine : V = 100 mL et m = 130 g. Que vaut le quotient m / V (en g/mL) ?',
    options: ['1,3', '230', '30', '115']
  },
  {
    id: 'prop-remarque-quotient',
    subtopic: 'proportionnalite',
    source: 'cours-chap2-proportionnalite',
    minLvl: 1,
    type: 'mcq',
    tag: 'Proportionnalité',
    t: 'Pour la grenadine (50→65 g, 100→130 g, 150→195 g…), que remarques-tu sur le quotient m / V ?',
    options: [
      'Il est constant (1,3 g/mL)',
      'Il augmente de 115 à chaque colonne',
      'Il double quand le volume double',
      'Il diminue quand le volume augmente'
    ]
  },
  {
    id: 'prop-conclusion-cours',
    subtopic: 'proportionnalite',
    source: 'cours-chap2-proportionnalite',
    minLvl: 1,
    type: 'mcq',
    tag: 'Conclusion',
    t: 'Le quotient m / V d’un liquide homogène est constant. Que peut-on conclure ?',
    options: [
      'La masse est proportionnelle au volume',
      'La masse est toujours égale au volume',
      'Le liquide ne peut pas être pesé',
      'On ajoute toujours 115 à chaque mesure'
    ]
  },
  {
    id: 'prop-mv-grenadine-num',
    subtopic: 'proportionnalite',
    source: 'cours-chap2-proportionnalite',
    minLvl: 1,
    type: 'numeric',
    tag: 'm / V',
    t: 'Grenadine : 200 mL ont une masse de 260 g. Calcule m / V (en g/mL).',
    calcSpec: { op: 'div', m: 260, v: 200 }
  },
  {
    id: 'prop-mv-menthe-num',
    subtopic: 'proportionnalite',
    source: 'cours-chap2-proportionnalite',
    minLvl: 1,
    type: 'numeric',
    tag: 'm / V',
    t: 'Sirop de menthe : 200 mL pèsent 240 g. Calcule m / V (en g/mL).',
    calcSpec: { op: 'div', m: 240, v: 200 }
  },
  {
    id: 'prop-mv-orange-num',
    subtopic: 'proportionnalite',
    source: 'cours-chap2-proportionnalite',
    minLvl: 2,
    type: 'numeric',
    tag: 'm / V',
    t: 'Jus d’orange : 200 mL pèsent 210 g. Calcule m / V (en g/mL).',
    calcSpec: { op: 'div', m: 210, v: 200 }
  },
  {
    id: 'prop-mv-eau-num',
    subtopic: 'proportionnalite',
    source: 'cours-chap2-proportionnalite',
    minLvl: 1,
    type: 'numeric',
    tag: 'm / V',
    t: 'Eau : 200 mL pèsent 200 g. Calcule m / V (en g/mL).',
    calcSpec: { op: 'div', m: 200, v: 200 }
  },
  {
    id: 'prop-mv-huile-num',
    subtopic: 'proportionnalite',
    source: 'cours-chap2-proportionnalite',
    minLvl: 2,
    type: 'numeric',
    tag: 'm / V',
    t: 'Une huile a une masse de 90 g pour 100 mL. Calcule m / V (en g/mL).',
    calcSpec: { op: 'div', m: 90, v: 100 }
  },
  {
    id: 'prop-mv-ethanol-exp',
    subtopic: 'proportionnalite',
    source: 'cours-chap2-act2',
    minLvl: 4,
    type: 'numeric',
    tag: 'm / V (arrondi)',
    t: 'Expérience : 20 mL d’éthanol pèsent 15,25 g. Calcule m / V en g/mL (au centième près).',
    calcSpec: { op: 'div', m: 15.25, v: 20, round2: true }
  },
  {
    id: 'prop-mv-huile-exp',
    subtopic: 'proportionnalite',
    source: 'cours-chap2-act2',
    minLvl: 4,
    type: 'numeric',
    tag: 'm / V (arrondi)',
    t: 'Expérience : 20 mL d’huile pèsent 19,47 g. Calcule m / V en g/mL (au centième près).',
    calcSpec: { op: 'div', m: 19.47, v: 20, round2: true }
  },
  {
    id: 'prop-trouver-m-grenadine-300',
    subtopic: 'proportionnalite',
    source: 'cours-chap2-proportionnalite',
    minLvl: 2,
    type: 'numeric',
    tag: 'Tableau prop.',
    t: 'Grenadine : m / V = 1,3 g/mL. Quelle est la masse (en g) de 300 mL de grenadine ?',
    calcSpec: { op: 'mul', k: 1.3, v: 300 }
  },
  {
    id: 'prop-trouver-m-grenadine-250',
    subtopic: 'proportionnalite',
    source: 'cours-chap2-proportionnalite',
    minLvl: 1,
    type: 'numeric',
    tag: 'Tableau prop.',
    t: 'Grenadine : 50 mL pèsent 65 g. Quelle est la masse (en g) de 250 mL de grenadine ?',
    calcSpec: { op: 'propM', m1: 65, v1: 50, v2: 250 }
  },
  {
    id: 'prop-trouver-v-grenadine',
    subtopic: 'proportionnalite',
    source: 'cours-chap2-proportionnalite',
    minLvl: 3,
    type: 'numeric',
    tag: 'Tableau prop.',
    t: 'Grenadine : m / V = 1,3 g/mL. Quel volume (en mL) pèse 195 g ?',
    calcSpec: { op: 'divK', m: 195, k: 1.3 }
  },
  {
    id: 'prop-comparer-diff-vol-1',
    subtopic: 'proportionnalite',
    source: 'cours-chap2-proportionnalite',
    minLvl: 3,
    type: 'mcq',
    tag: 'Comparer m / V',
    t: 'Liquide A : 50 mL → 60 g. Liquide B : 100 mL → 90 g. Lequel va AU-DESSOUS ?',
    options: [
      'Liquide A (m/V = 1,2 g/mL)',
      'Liquide B (car 90 g > 60 g)',
      'Ils ont le même m/V',
      'On ne peut pas calculer m/V'
    ]
  },
  {
    id: 'prop-comparer-diff-vol-2',
    subtopic: 'proportionnalite',
    source: 'cours-chap2-proportionnalite',
    minLvl: 4,
    type: 'mcq',
    tag: 'Comparer m / V',
    t: 'Liquide X : 40 mL → 32 g. Liquide Y : 25 mL → 30 g. Lequel flotte AU-DESSUS ?',
    options: [
      'Liquide X (0,8 g/mL < 1,2 g/mL)',
      'Liquide Y (car 30 g < 32 g)',
      'Liquide Y (car 25 mL < 40 mL)',
      'Ils ne peuvent pas se superposer'
    ]
  },

  /* ================================================================== *
   * 3. Masse vs volume & unités (bo-cycle3-matiere) — 8 items
   * ================================================================== */
  {
    id: 'mvu-def-masse',
    subtopic: 'masse-volume-unites',
    source: 'bo-cycle3-matiere',
    minLvl: 1,
    type: 'mcq',
    tag: 'Définition',
    t: 'La masse d’un objet mesure…',
    options: [
      'la quantité de matière qu’il contient',
      'l’espace qu’il occupe',
      'sa hauteur dans l’éprouvette',
      'sa température'
    ]
  },
  {
    id: 'mvu-def-volume',
    subtopic: 'masse-volume-unites',
    source: 'bo-cycle3-matiere',
    minLvl: 1,
    type: 'mcq',
    tag: 'Définition',
    t: 'Le volume d’un objet ou d’un liquide mesure…',
    options: [
      'l’espace qu’il occupe',
      'la quantité de matière qu’il contient',
      'sa vitesse de chute',
      'la masse du récipient'
    ]
  },
  {
    id: 'mvu-instr-masse',
    subtopic: 'masse-volume-unites',
    source: 'bo-cycle3-matiere',
    minLvl: 1,
    type: 'mcq',
    tag: 'Instrument',
    t: 'Quel instrument utilise-t-on pour mesurer une masse ?',
    options: ['Une balance', 'Une éprouvette graduée', 'Un chronomètre', 'Une règle graduée']
  },
  {
    id: 'mvu-instr-volume',
    subtopic: 'masse-volume-unites',
    source: 'bo-cycle3-matiere',
    minLvl: 1,
    type: 'mcq',
    tag: 'Instrument',
    t: 'Quel instrument utilise-t-on au laboratoire pour mesurer le volume d’un liquide ?',
    options: ['Une éprouvette graduée', 'Une balance électronique', 'Un thermomètre', 'Un dynamomètre']
  },
  {
    id: 'mvu-unite-masse',
    subtopic: 'masse-volume-unites',
    source: 'bo-cycle3-matiere',
    minLvl: 1,
    type: 'mcq',
    tag: 'Unités',
    t: 'Parmi ces unités, laquelle est une unité de MASSE ?',
    options: ['Le gramme (g)', 'Le millilitre (mL)', 'Le centimètre cube (cm³)', 'Le litre (L)']
  },
  {
    id: 'mvu-unite-volume',
    subtopic: 'masse-volume-unites',
    source: 'bo-cycle3-matiere',
    minLvl: 1,
    type: 'mcq',
    tag: 'Unités',
    t: 'Parmi ces unités, laquelle est une unité de VOLUME ?',
    options: ['Le centimètre cube (cm³)', 'Le kilogramme (kg)', 'Le milligramme (mg)', 'Le gramme (g)']
  },
  {
    id: 'mvu-equiv-ml-cm3',
    subtopic: 'masse-volume-unites',
    source: 'bo-cycle3-matiere',
    minLvl: 1,
    type: 'mcq',
    tag: 'Équivalence',
    t: '1 mL correspond exactement à…',
    options: ['1 cm³', '10 cm³', '100 cm³', '1000 cm³']
  },
  {
    id: 'mvu-equiv-l-ml',
    subtopic: 'masse-volume-unites',
    source: 'bo-cycle3-matiere',
    minLvl: 1,
    type: 'mcq',
    tag: 'Équivalence',
    t: '1 L correspond exactement à…',
    options: ['1000 mL', '100 mL', '10 mL', '1000 g']
  },

  /* ================================================================== *
   * 4. Conversions masse & volume (bo-cycle3-matiere) — 12 items
   * ================================================================== */
  {
    id: 'conv-kg-g-1',
    subtopic: 'conversions-mv',
    source: 'bo-cycle3-matiere',
    minLvl: 1,
    type: 'numeric',
    tag: 'kg → g',
    t: 'Convertis : 2,5 kg = ? g',
    calcSpec: { op: 'conv', val: 2.5, from: 'kg', to: 'g' }
  },
  {
    id: 'conv-g-kg-1',
    subtopic: 'conversions-mv',
    source: 'bo-cycle3-matiere',
    minLvl: 1,
    type: 'numeric',
    tag: 'g → kg',
    t: 'Convertis : 450 g = ? kg',
    calcSpec: { op: 'conv', val: 450, from: 'g', to: 'kg' }
  },
  {
    id: 'conv-g-mg-1',
    subtopic: 'conversions-mv',
    source: 'bo-cycle3-matiere',
    minLvl: 2,
    type: 'numeric',
    tag: 'g → mg',
    t: 'Convertis : 3,2 g = ? mg',
    calcSpec: { op: 'conv', val: 3.2, from: 'g', to: 'mg' }
  },
  {
    id: 'conv-mg-g-1',
    subtopic: 'conversions-mv',
    source: 'bo-cycle3-matiere',
    minLvl: 3,
    type: 'numeric',
    tag: 'mg → g',
    t: 'Convertis : 750 mg = ? g',
    calcSpec: { op: 'conv', val: 750, from: 'mg', to: 'g' }
  },
  {
    id: 'conv-l-ml-1',
    subtopic: 'conversions-mv',
    source: 'bo-cycle3-matiere',
    minLvl: 1,
    type: 'numeric',
    tag: 'L → mL',
    t: 'Convertis : 1,5 L = ? mL',
    calcSpec: { op: 'conv', val: 1.5, from: 'L', to: 'mL' }
  },
  {
    id: 'conv-ml-l-1',
    subtopic: 'conversions-mv',
    source: 'bo-cycle3-matiere',
    minLvl: 1,
    type: 'numeric',
    tag: 'mL → L',
    t: 'Convertis : 250 mL = ? L',
    calcSpec: { op: 'conv', val: 250, from: 'mL', to: 'L' }
  },
  {
    id: 'conv-cl-ml-1',
    subtopic: 'conversions-mv',
    source: 'bo-cycle3-matiere',
    minLvl: 1,
    type: 'numeric',
    tag: 'cL → mL',
    t: 'Convertis : 33 cL = ? mL',
    calcSpec: { op: 'conv', val: 33, from: 'cL', to: 'mL' }
  },
  {
    id: 'conv-ml-cl-1',
    subtopic: 'conversions-mv',
    source: 'bo-cycle3-matiere',
    minLvl: 2,
    type: 'numeric',
    tag: 'mL → cL',
    t: 'Convertis : 180 mL = ? cL',
    calcSpec: { op: 'conv', val: 180, from: 'mL', to: 'cL' }
  },
  {
    id: 'conv-l-cl-1',
    subtopic: 'conversions-mv',
    source: 'bo-cycle3-matiere',
    minLvl: 2,
    type: 'numeric',
    tag: 'L → cL',
    t: 'Convertis : 0,75 L = ? cL',
    calcSpec: { op: 'conv', val: 0.75, from: 'L', to: 'cL' }
  },
  {
    id: 'conv-cm3-ml-1',
    subtopic: 'conversions-mv',
    source: 'bo-cycle3-matiere',
    minLvl: 1,
    type: 'numeric',
    tag: 'cm³ → mL',
    t: 'Convertis : 45 cm³ = ? mL',
    calcSpec: { op: 'conv', val: 45, from: 'cm3', to: 'mL' }
  },
  {
    id: 'conv-l-cm3-1',
    subtopic: 'conversions-mv',
    source: 'bo-cycle3-matiere',
    minLvl: 3,
    type: 'numeric',
    tag: 'L → cm³',
    t: 'Convertis : 0,5 L = ? cm³',
    calcSpec: { op: 'conv', val: 0.5, from: 'L', to: 'cm3' }
  },
  {
    id: 'conv-kg-g-2',
    subtopic: 'conversions-mv',
    source: 'bo-cycle3-matiere',
    minLvl: 4,
    type: 'numeric',
    tag: 'kg → g',
    t: 'Convertis : 0,08 kg = ? g',
    calcSpec: { op: 'conv', val: 0.08, from: 'kg', to: 'g' }
  },

  /* ================================================================== *
   * 5. Éprouvette graduée & ménisque (bo-cycle3-matiere) — 8 items
   * ================================================================== */
  {
    id: 'epr-bas-menisque',
    subtopic: 'eprouvette-menisque',
    source: 'bo-cycle3-matiere',
    minLvl: 1,
    type: 'mcq',
    tag: 'Ménisque',
    t: 'Sur une éprouvette graduée remplie d’eau, à quel niveau lit-on le volume ?',
    options: [
      'Au bas du ménisque',
      'En haut du ménisque',
      'Au milieu du ménisque',
      'En penchant l’éprouvette'
    ],
    svgSpec: { kind: 'cylinder', levelMl: 60, maxMl: 100, majorStep: 20, minorStep: 5, showEye: true }
  },
  {
    id: 'epr-position-oeil',
    subtopic: 'eprouvette-menisque',
    source: 'bo-cycle3-matiere',
    minLvl: 1,
    type: 'mcq',
    tag: 'Lecture',
    t: 'Pour lire correctement un volume sur une éprouvette graduée, comment placer son œil ?',
    options: [
      'À l’horizontale, au niveau du ménisque',
      'Au-dessus, en regardant vers le bas',
      'En dessous, en regardant vers le haut',
      'Peu importe la position de l’œil'
    ],
    svgSpec: { kind: 'cylinder', levelMl: 50, maxMl: 100, majorStep: 20, minorStep: 5, showEye: true }
  },
  {
    id: 'epr-valeur-grad-1',
    subtopic: 'eprouvette-menisque',
    source: 'bo-cycle3-matiere',
    minLvl: 1,
    type: 'numeric',
    tag: 'Graduation',
    t: 'Entre 20 mL et 30 mL, il y a 5 intervalles égaux. Quelle est la valeur d’une petite graduation (en mL) ?',
    calcSpec: { op: 'grad', interval: 10, divs: 5 }
  },
  {
    id: 'epr-valeur-grad-2',
    subtopic: 'eprouvette-menisque',
    source: 'bo-cycle3-matiere',
    minLvl: 2,
    type: 'numeric',
    tag: 'Graduation',
    t: 'Entre 0 mL et 50 mL, il y a 10 intervalles égaux. Quelle est la valeur d’une division (en mL) ?',
    calcSpec: { op: 'grad', interval: 50, divs: 10 }
  },
  {
    id: 'epr-lecture-svg-60',
    subtopic: 'eprouvette-menisque',
    source: 'bo-cycle3-matiere',
    minLvl: 1,
    type: 'numeric',
    tag: 'Lecture (mL)',
    t: 'Lis le volume d’eau au bas du ménisque (en mL).',
    svgSpec: { kind: 'cylinder', levelMl: 60, maxMl: 100, majorStep: 20, minorStep: 5 },
    calcSpec: { op: 'read', val: 60 }
  },
  {
    id: 'epr-lecture-svg-35',
    subtopic: 'eprouvette-menisque',
    source: 'bo-cycle3-matiere',
    minLvl: 1,
    type: 'numeric',
    tag: 'Lecture (mL)',
    t: 'Lis le volume d’eau au bas du ménisque (en mL, 1 petite graduation = 5 mL).',
    svgSpec: { kind: 'cylinder', levelMl: 35, maxMl: 100, majorStep: 20, minorStep: 5 },
    calcSpec: { op: 'read', val: 35 }
  },
  {
    id: 'epr-lecture-svg-74',
    subtopic: 'eprouvette-menisque',
    source: 'bo-cycle3-matiere',
    minLvl: 3,
    type: 'numeric',
    tag: 'Lecture (mL)',
    t: 'Lis le volume d’eau au bas du ménisque (en mL, 1 petite graduation = 2 mL).',
    svgSpec: { kind: 'cylinder', levelMl: 74, maxMl: 100, majorStep: 20, minorStep: 2 },
    calcSpec: { op: 'read', val: 74 }
  },
  {
    id: 'epr-lecture-svg-48',
    subtopic: 'eprouvette-menisque',
    source: 'bo-cycle3-matiere',
    minLvl: 4,
    type: 'numeric',
    tag: 'Lecture (mL)',
    t: 'Lis le volume au bas du ménisque (en mL, 1 petite graduation = 2 mL).',
    svgSpec: { kind: 'cylinder', levelMl: 48, maxMl: 100, majorStep: 20, minorStep: 2 },
    calcSpec: { op: 'read', val: 48 }
  },

  /* ================================================================== *
   * 6. Balance & fonction Tare (bo-cycle3-matiere) — 6 items
   * ================================================================== */
  {
    id: 'bal-role-tare',
    subtopic: 'balance-tare',
    source: 'bo-cycle3-matiere',
    minLvl: 1,
    type: 'mcq',
    tag: 'Balance & Tare',
    t: 'On pose l’éprouvette vide sur la balance puis on appuie sur TARE. À quoi sert ce bouton ?',
    options: [
      'Remettre à 0 g pour ignorer l’éprouvette',
      'Éteindre la balance',
      'Passer des grammes aux millilitres',
      'Doubler la précision de la balance'
    ],
    svgSpec: { kind: 'balance', display: '0,00 g', tared: true, withCylinder: true }
  },
  {
    id: 'bal-ordre-etapes',
    subtopic: 'balance-tare',
    source: 'bo-cycle3-matiere',
    minLvl: 1,
    type: 'order',
    tag: 'Protocole',
    t: 'Range les 4 étapes pour mesurer la masse de 20 mL d’éthanol.',
    orderItems: [
      'Poser l’éprouvette vide',
      'Appuyer sur Tare',
      'Verser 20 mL d’éthanol',
      'Lire la masse affichée'
    ]
  },
  {
    id: 'bal-oubli-tare-1',
    subtopic: 'balance-tare',
    source: 'bo-cycle3-matiere',
    minLvl: 1,
    type: 'numeric',
    tag: 'Sans Tare',
    t: 'Éprouvette vide : 42 g. Avec de l’eau : 162 g. Sans Tare, quelle est la masse de l’eau (en g) ?',
    svgSpec: { kind: 'balance', display: '162 g', tared: false, withCylinder: true, liquidColor: 'eau' },
    calcSpec: { op: 'sub', a: 162, b: 42 }
  },
  {
    id: 'bal-oubli-tare-2',
    subtopic: 'balance-tare',
    source: 'bo-cycle3-matiere',
    minLvl: 2,
    type: 'numeric',
    tag: 'Sans Tare',
    t: 'Bécher vide : 68,5 g. Avec du sirop : 198,5 g. Quelle est la masse du sirop seul (en g) ?',
    svgSpec: { kind: 'balance', display: '198,5 g', tared: false, withCylinder: true, liquidColor: 'grenadine' },
    calcSpec: { op: 'sub', a: 198.5, b: 68.5 }
  },
  {
    id: 'bal-oubli-tare-3',
    subtopic: 'balance-tare',
    source: 'bo-cycle3-matiere',
    minLvl: 3,
    type: 'numeric',
    tag: 'Sans Tare',
    t: 'Éprouvette vide : 35,2 g. Avec 20 mL d’huile : 54,7 g. Quelle est la masse de l’huile (en g) ?',
    calcSpec: { op: 'sub', a: 54.7, b: 35.2 }
  },
  {
    id: 'bal-retire-eprouvette',
    subtopic: 'balance-tare',
    source: 'bo-cycle3-matiere',
    minLvl: 2,
    type: 'mcq',
    tag: 'Balance & Tare',
    t: 'On pose un bécher de 50 g, on appuie sur Tare (0 g), puis on enlève le bécher. Qu’affiche la balance ?',
    options: ['−50 g', '0 g', '+50 g', '100 g']
  },

  /* ================================================================== *
   * 7. Miscible vs non miscible (bo-cycle3-matiere) — 6 items
   * ================================================================== */
  {
    id: 'misc-def-non-miscible',
    subtopic: 'miscibilite',
    source: 'bo-cycle3-matiere',
    minLvl: 1,
    type: 'mcq',
    tag: 'Miscibilité',
    t: 'Deux liquides sont dits NON MISCIBLES quand, après agitation et repos…',
    options: [
      'on distingue plusieurs couches séparées',
      'ils forment une seule couche uniforme',
      'ils disparaissent tous les deux',
      'ils ont la même couleur'
    ]
  },
  {
    id: 'misc-def-miscible',
    subtopic: 'miscibilite',
    source: 'bo-cycle3-matiere',
    minLvl: 1,
    type: 'mcq',
    tag: 'Miscibilité',
    t: 'Deux liquides sont dits MISCIBLES quand ils forment…',
    options: [
      'un mélange homogène (une seule couche)',
      'un mélange hétérogène (deux couches)',
      'un solide au fond du verre',
      'toujours des bulles de gaz'
    ]
  },
  {
    id: 'misc-eau-huile',
    subtopic: 'miscibilite',
    source: 'bo-cycle3-matiere',
    minLvl: 1,
    type: 'mcq',
    tag: 'Exemple',
    t: 'L’eau et l’huile forment deux couches distinctes après repos. Ces deux liquides sont…',
    options: [
      'non miscibles (mélange hétérogène)',
      'miscibles (mélange homogène)',
      'de même masse pour 100 mL',
      'solides à température ambiante'
    ],
    svgSpec: {
      kind: 'glass',
      layers: [
        { color: 'eau', label: 'Eau' },
        { color: 'huile', label: 'Huile' }
      ]
    }
  },
  {
    id: 'misc-eau-grenadine-agite',
    subtopic: 'miscibilite',
    source: 'bo-cycle3-matiere',
    minLvl: 2,
    type: 'mcq',
    tag: 'Cocktail',
    t: 'Si on remue vigoureusement le sirop de grenadine et l’eau à la cuillère, ils ne forment plus qu’une couche rouge. Ils sont donc…',
    options: [
      'miscibles',
      'non miscibles',
      'toujours séparés en deux couches',
      'impossibles à mélanger'
    ]
  },
  {
    id: 'misc-eau-ethanol',
    subtopic: 'miscibilite',
    source: 'bo-cycle3-matiere',
    minLvl: 3,
    type: 'mcq',
    tag: 'Exemple',
    t: 'L’eau et l’éthanol se mélangent complètement en une seule phase limpide. Ils sont…',
    options: [
      'miscibles',
      'non miscibles',
      'hétérogènes',
      'de même quotient m / V'
    ]
  },
  {
    id: 'misc-verser-doucement',
    subtopic: 'miscibilite',
    source: 'bo-cycle3-matiere',
    minLvl: 1,
    type: 'mcq',
    tag: 'Cocktail',
    t: 'Dans le cocktail arc-en-ciel, pourquoi le barman verse-t-il chaque liquide très doucement le long de la paroi ?',
    options: [
      'Pour éviter qu’ils ne se mélangent',
      'Pour augmenter la masse de l’eau',
      'Pour rendre l’eau plus lourde que le sirop',
      'Pour changer le volume du verre'
    ]
  },

  /* ================================================================== *
   * 8. Volume d'un solide par déplacement d'eau (bo-cycle3-matiere) — 6 items
   * ================================================================== */
  {
    id: 'dep-principe',
    subtopic: 'deplacement-eau',
    source: 'bo-cycle3-matiere',
    minLvl: 1,
    type: 'mcq',
    tag: 'Déplacement d’eau',
    t: 'On plonge un caillou dans de l’eau (volume V₁). Le niveau monte à V₂. Le volume du caillou vaut…',
    options: ['V₂ − V₁', 'V₂ + V₁', 'V₁ − V₂', 'V₂ ÷ V₁'],
    svgSpec: { kind: 'cylinder', levelMl: 65, beforeMl: 45, maxMl: 100, majorStep: 20, minorStep: 5 }
  },
  {
    id: 'dep-calc-caillou',
    subtopic: 'deplacement-eau',
    source: 'bo-cycle3-matiere',
    minLvl: 1,
    type: 'numeric',
    tag: 'Déplacement d’eau',
    t: 'L’éprouvette contient 50 mL d’eau. Avec la bille immergée, le niveau monte à 68 mL. Volume de la bille (en mL) ?',
    svgSpec: { kind: 'cylinder', levelMl: 68, beforeMl: 50, maxMl: 100, majorStep: 20, minorStep: 5 },
    calcSpec: { op: 'sub', a: 68, b: 50 }
  },
  {
    id: 'dep-calc-cle-cm3',
    subtopic: 'deplacement-eau',
    source: 'bo-cycle3-matiere',
    minLvl: 2,
    type: 'numeric',
    tag: 'Déplacement (cm³)',
    t: 'V₁ = 40 mL d’eau. Avec une clé immergée, V₂ = 54 mL. Volume de la clé en cm³ ?',
    svgSpec: { kind: 'cylinder', levelMl: 54, beforeMl: 40, maxMl: 100, majorStep: 20, minorStep: 5 },
    calcSpec: { op: 'sub', a: 54, b: 40 }
  },
  {
    id: 'dep-calc-ecrou',
    subtopic: 'deplacement-eau',
    source: 'bo-cycle3-matiere',
    minLvl: 3,
    type: 'numeric',
    tag: 'Déplacement d’eau',
    t: 'V₁ = 62 mL d’eau. On plonge un écrou : le niveau monte à 77 mL. Volume de l’écrou (en cm³) ?',
    svgSpec: { kind: 'cylinder', levelMl: 77, beforeMl: 62, maxMl: 100, majorStep: 20, minorStep: 5 },
    calcSpec: { op: 'sub', a: 77, b: 62 }
  },
  {
    id: 'dep-calc-decimal',
    subtopic: 'deplacement-eau',
    source: 'bo-cycle3-matiere',
    minLvl: 4,
    type: 'numeric',
    tag: 'Déplacement d’eau',
    t: 'V₁ = 32,5 mL d’eau. Avec un galet immergé, V₂ = 48 mL. Volume du galet (en mL) ?',
    calcSpec: { op: 'sub', a: 48, b: 32.5 }
  },
  {
    id: 'dep-condition-sucre',
    subtopic: 'deplacement-eau',
    source: 'bo-cycle3-matiere',
    minLvl: 3,
    type: 'mcq',
    tag: 'Protocole',
    t: 'Pourquoi ne peut-on pas mesurer le volume d’un morceau de sucre par déplacement d’eau ?',
    options: [
      'Le sucre se dissout dans l’eau',
      'Le sucre est trop léger pour être pesé',
      'L’eau change de couleur',
      'Le volume d’un solide n’existe pas'
    ]
  }
];

/**
 * Corrigés et explications étape par étape, séparés des énoncés par `id`.
 */
export const MASVOL_ANSWERS = Object.freeze({
  /* 1. Superposition */
  'sup-regle-dessous': {
    a: 'au-dessous de B',
    explain: 'Étape 1 : les volumes sont identiques. Étape 2 : la masse de A est supérieure, donc A est plus lourd à volume égal et se place au-dessous de B.'
  },
  'sup-regle-dessus': {
    a: 'inférieure à celle de B',
    explain: 'Attention au piège ! Pour rester AU-DESSUS, un liquide doit avoir une masse INFÉRIEURE (moins lourd) à celle de B pour un même volume.'
  },
  'sup-piege-direction': {
    a: 'en bas (au-dessous)',
    explain: 'À volume égal, le liquide le plus lourd descend en bas (au-dessous), et le moins lourd reste en haut (au-dessus).'
  },
  'sup-piege-moins-lourd': {
    a: 'au-dessus',
    explain: 'Pour un même volume, le liquide de plus petite masse est moins lourd : il se place donc au-dessus.'
  },
  'sup-ethanol-huile': {
    a: 'L’éthanol',
    explain: 'Étape 1 : même volume (20 mL). Étape 2 : 15,25 g < 19,47 g, donc l’éthanol a une masse inférieure et reste au-dessus de l’huile.'
  },
  'sup-ethanol-huile-pourquoi': {
    a: 'Sa masse est inférieure pour un même volume',
    explain: 'Pour un même volume (20 mL), 15,25 g < 19,47 g : l’éthanol a une masse inférieure à celle de l’huile, donc il reste au-dessus.'
  },
  'sup-cocktail-fond': {
    a: 'La grenadine',
    explain: 'Pour un même volume (200 mL), la grenadine a la plus grande masse (260 g > 240 g > 210 g > 200 g) : elle va tout au fond.'
  },
  'sup-cocktail-haut': {
    a: 'L’eau',
    explain: 'Pour un même volume (200 mL), l’eau a la plus petite masse (200 g < 210 g < 240 g < 260 g) : elle reste tout en haut.'
  },
  'sup-condition-oubliee': {
    a: 'Comparer pour un même volume',
    explain: 'On ne peut comparer directement deux masses que POUR UN MÊME VOLUME ; sinon il faut d’abord calculer m / V.'
  },
  'sup-volumes-differents-1': {
    a: 'Non, les volumes sont différents',
    explain: 'Étape 1 : A fait 100 mL et B fait 200 mL (volumes différents). Étape 2 : pour 200 mL, A pèserait 240 g > 200 g, donc A irait en réalité au-dessous !'
  },
  'sup-volumes-differents-2': {
    a: 'Le miel (280 g pour 200 mL)',
    explain: 'Étape 1 : on ramène au même volume (200 mL = 4 × 50 mL). Étape 2 : miel = 4 × 70 g = 280 g > 200 g, donc le miel va au-dessous.'
  },
  'sup-ordre-cocktail-bas-haut': {
    a: ['Grenadine', 'Sirop de menthe', "Jus d'orange", 'Eau'],
    explain: 'Pour 200 mL, on classe de la plus grande masse (en bas) à la plus petite (en haut) : grenadine (260 g) → menthe (240 g) → orange (210 g) → eau (200 g).'
  },
  'sup-ordre-cocktail-haut-bas': {
    a: ['Eau', "Jus d'orange", 'Sirop de menthe', 'Grenadine'],
    explain: 'Du haut vers le bas, on va de la plus petite masse à la plus grande pour 200 mL : eau (200 g) → orange (210 g) → menthe (240 g) → grenadine (260 g).'
  },
  'sup-ordre-labo-bas-haut': {
    a: ['Miel', 'Eau', 'Huile', 'Éthanol'],
    explain: 'Pour 100 mL, du plus lourd (en bas) au moins lourd (en haut) : miel (140 g) → eau (100 g) → huile (97 g) → éthanol (76 g).'
  },

  /* 2. Proportionnalité & m/V */
  'prop-piege-115-col1': {
    a: '1,3',
    explain: 'Étape 1 : m / V est une DIVISION (pas une addition : 65 + 50 = 115 est faux !). Étape 2 : 65 ÷ 50 = 1,3 g/mL.'
  },
  'prop-piege-115-col2': {
    a: '1,3',
    explain: 'Étape 1 : on divise la masse par le volume (on n’additionne pas 130 + 100 = 230). Étape 2 : 130 ÷ 100 = 1,3 g/mL.'
  },
  'prop-remarque-quotient': {
    a: 'Il est constant (1,3 g/mL)',
    explain: '65 ÷ 50 = 1,3 ; 130 ÷ 100 = 1,3 ; 195 ÷ 150 = 1,3. Le quotient m / V reste toujours constant : il n’augmente pas de 115 !'
  },
  'prop-conclusion-cours': {
    a: 'La masse est proportionnelle au volume',
    explain: 'Quand le quotient m / V est constant, la masse et le volume sont proportionnels (bonus : ce quotient s’appelle la masse volumique).'
  },
  'prop-mv-grenadine-num': {
    a: 1.3,
    explain: 'Étape 1 : on divise m par V. Étape 2 : 260 ÷ 200 = 26 ÷ 20 = 1,3 g/mL.'
  },
  'prop-mv-menthe-num': {
    a: 1.2,
    explain: 'Étape 1 : m / V = 240 ÷ 200. Étape 2 : 24 ÷ 20 = 1,2 g/mL.'
  },
  'prop-mv-orange-num': {
    a: 1.05,
    explain: 'Étape 1 : m / V = 210 ÷ 200. Étape 2 : 21 ÷ 20 = 1,05 g/mL.'
  },
  'prop-mv-eau-num': {
    a: 1,
    explain: 'Étape 1 : m / V = 200 ÷ 200 = 1 g/mL. Retiens-le : 1 mL d’eau pèse 1 g (et 1 L d’eau pèse 1 kg).'
  },
  'prop-mv-huile-num': {
    a: 0.9,
    explain: 'Étape 1 : m / V = 90 ÷ 100. Étape 2 : diviser par 100 décale la virgule de deux rangs → 0,9 g/mL.'
  },
  'prop-mv-ethanol-exp': {
    a: 0.76,
    tol: 0.005,
    explain: 'Étape 1 : m / V = 15,25 ÷ 20 = 0,7625 g/mL. Étape 2 : arrondi au centième, on obtient 0,76 g/mL.'
  },
  'prop-mv-huile-exp': {
    a: 0.97,
    tol: 0.005,
    explain: 'Étape 1 : m / V = 19,47 ÷ 20 = 0,9735 g/mL. Étape 2 : arrondi au centième, on obtient 0,97 g/mL (< 1 g/mL, donc l’huile flotte sur l’eau).'
  },
  'prop-trouver-m-grenadine-300': {
    a: 390,
    explain: 'Étape 1 : 1 mL pèse 1,3 g. Étape 2 : pour 300 mL, m = 1,3 × 300 = 13 × 30 = 390 g.'
  },
  'prop-trouver-m-grenadine-250': {
    a: 325,
    explain: 'Étape 1 : 250 mL = 5 × 50 mL. Étape 2 : par proportionnalité, m = 5 × 65 = 325 g.'
  },
  'prop-trouver-v-grenadine': {
    a: 150,
    explain: 'Étape 1 : on cherche V tel que 1,3 × V = 195. Étape 2 : V = 195 ÷ 1,3 = 1950 ÷ 13 = 150 mL.'
  },
  'prop-comparer-diff-vol-1': {
    a: 'Liquide A (m/V = 1,2 g/mL)',
    explain: 'Étape 1 : m/V(A) = 60 ÷ 50 = 1,2 g/mL et m/V(B) = 90 ÷ 100 = 0,9 g/mL. Étape 2 : 1,2 > 0,9, donc A va au-dessous.'
  },
  'prop-comparer-diff-vol-2': {
    a: 'Liquide X (0,8 g/mL < 1,2 g/mL)',
    explain: 'Étape 1 : m/V(X) = 32 ÷ 40 = 0,8 g/mL ; m/V(Y) = 30 ÷ 25 = 1,2 g/mL. Étape 2 : X a le plus petit m/V, donc X flotte au-dessus.'
  },

  /* 3. Masse vs volume & unités */
  'mvu-def-masse': {
    a: 'la quantité de matière qu’il contient',
    explain: 'La masse mesure la quantité de matière (en g, kg, mg). L’espace occupé, c’est le volume !'
  },
  'mvu-def-volume': {
    a: 'l’espace qu’il occupe',
    explain: 'Le volume mesure l’espace occupé par un corps (en L, mL, cL, cm³). La quantité de matière, c’est la masse.'
  },
  'mvu-instr-masse': {
    a: 'Une balance',
    explain: 'Une masse se mesure toujours avec une balance. L’éprouvette graduée sert à mesurer un volume.'
  },
  'mvu-instr-volume': {
    a: 'Une éprouvette graduée',
    explain: 'Au laboratoire, le volume d’un liquide se mesure avec une éprouvette graduée.'
  },
  'mvu-unite-masse': {
    a: 'Le gramme (g)',
    explain: 'Le gramme (g), le kilogramme (kg) et le milligramme (mg) sont des unités de masse. L, mL et cm³ sont des unités de volume.'
  },
  'mvu-unite-volume': {
    a: 'Le centimètre cube (cm³)',
    explain: 'Le cm³ est une unité de volume (1 cm³ = 1 mL). g, kg et mg sont des unités de masse.'
  },
  'mvu-equiv-ml-cm3': {
    a: '1 cm³',
    explain: 'À savoir par cœur : 1 mL = 1 cm³ (et 1 L = 1000 mL = 1000 cm³ = 1 dm³).'
  },
  'mvu-equiv-l-ml': {
    a: '1000 mL',
    explain: 'Le préfixe « milli » signifie un millième : 1 L = 1000 mL (attention : g est une masse, pas un volume).'
  },

  /* 4. Conversions masse & volume */
  'conv-kg-g-1': {
    a: 2500,
    explain: '1 kg = 1000 g. On multiplie par 1000 : 2,5 × 1000 = 2500 g.'
  },
  'conv-g-kg-1': {
    a: 0.45,
    explain: '1 kg = 1000 g. On divise par 1000 : 450 ÷ 1000 = 0,45 kg.'
  },
  'conv-g-mg-1': {
    a: 3200,
    explain: '1 g = 1000 mg. On multiplie par 1000 : 3,2 × 1000 = 3200 mg.'
  },
  'conv-mg-g-1': {
    a: 0.75,
    explain: '1 g = 1000 mg. On divise par 1000 : 750 ÷ 1000 = 0,75 g.'
  },
  'conv-l-ml-1': {
    a: 1500,
    explain: '1 L = 1000 mL. On multiplie par 1000 : 1,5 × 1000 = 1500 mL.'
  },
  'conv-ml-l-1': {
    a: 0.25,
    explain: '1 L = 1000 mL. On divise par 1000 : 250 ÷ 1000 = 0,25 L.'
  },
  'conv-cl-ml-1': {
    a: 330,
    explain: '1 cL = 10 mL. On multiplie par 10 : 33 × 10 = 330 mL.'
  },
  'conv-ml-cl-1': {
    a: 18,
    explain: '1 cL = 10 mL. On divise par 10 : 180 ÷ 10 = 18 cL.'
  },
  'conv-l-cl-1': {
    a: 75,
    explain: '1 L = 100 cL. On multiplie par 100 : 0,75 × 100 = 75 cL.'
  },
  'conv-cm3-ml-1': {
    a: 45,
    explain: '1 cm³ = 1 mL, donc le nombre ne change pas : 45 cm³ = 45 mL.'
  },
  'conv-l-cm3-1': {
    a: 500,
    explain: 'Étape 1 : 0,5 L = 500 mL. Étape 2 : comme 1 mL = 1 cm³, 500 mL = 500 cm³.'
  },
  'conv-kg-g-2': {
    a: 80,
    explain: '1 kg = 1000 g. On décale la virgule de 3 rangs vers la droite : 0,08 × 1000 = 80 g.'
  },

  /* 5. Éprouvette graduée & ménisque */
  'epr-bas-menisque': {
    a: 'Au bas du ménisque',
    explain: 'La surface de l’eau est légèrement courbée (le ménisque). On lit toujours la graduation alignée avec le BAS du ménisque.'
  },
  'epr-position-oeil': {
    a: 'À l’horizontale, au niveau du ménisque',
    explain: 'Pour éviter une erreur de lecture, l’éprouvette doit être posée à plat et l’œil placé bien à l’horizontale, face au bas du ménisque.'
  },
  'epr-valeur-grad-1': {
    a: 2,
    explain: 'Étape 1 : écart entre 20 et 30 mL = 10 mL. Étape 2 : 10 ÷ 5 intervalles = 2 mL par petite graduation.'
  },
  'epr-valeur-grad-2': {
    a: 5,
    explain: 'Étape 1 : écart = 50 mL. Étape 2 : 50 ÷ 10 intervalles = 5 mL par division.'
  },
  'epr-lecture-svg-60': {
    a: 60,
    explain: 'Le bas du ménisque est exactement aligné sur la grande graduation 60 → 60 mL.'
  },
  'epr-lecture-svg-35': {
    a: 35,
    explain: 'Étape 1 : le bas du ménisque est au-dessus de 20 mL, à 3 petites graduations de 5 mL. Étape 2 : 20 + 3 × 5 = 35 mL.'
  },
  'epr-lecture-svg-74': {
    a: 74,
    explain: 'Étape 1 : le bas du ménisque est 7 petites graduations (de 2 mL) au-dessus du trait 60 mL. Étape 2 : 60 + 7 × 2 = 74 mL.'
  },
  'epr-lecture-svg-48': {
    a: 48,
    explain: 'Étape 1 : le bas du ménisque est 4 petites graduations (de 2 mL) au-dessus du trait 40 mL. Étape 2 : 40 + 4 × 2 = 48 mL.'
  },

  /* 6. Balance & Tare */
  'bal-role-tare': {
    a: 'Remettre à 0 g pour ignorer l’éprouvette',
    explain: 'La touche TARE remet l’affichage à 0 g avec l’éprouvette vide, afin de ne mesurer ensuite que la masse du liquide versé.'
  },
  'bal-ordre-etapes': {
    a: [
      'Poser l’éprouvette vide',
      'Appuyer sur Tare',
      'Verser 20 mL d’éthanol',
      'Lire la masse affichée'
    ],
    explain: 'On pose d’abord le récipient vide, on fait la Tare (0 g), puis on verse le liquide et on lit directement sa masse.'
  },
  'bal-oubli-tare-1': {
    a: 120,
    explain: 'Sans Tare, on soustrait la masse de l’éprouvette vide : 162 − 42 = 120 g.'
  },
  'bal-oubli-tare-2': {
    a: 130,
    explain: 'Masse du sirop = masse totale − masse du bécher vide = 198,5 − 68,5 = 130 g.'
  },
  'bal-oubli-tare-3': {
    a: 19.5,
    explain: 'Masse de l’huile = 54,7 − 35,2 = 19,5 g.'
  },
  'bal-retire-eprouvette': {
    a: '−50 g',
    explain: 'La balance a mémorisé −50 g lors de la Tare. En retirant le bécher, elle affiche donc −50 g.'
  },

  /* 7. Miscible / non miscible */
  'misc-def-non-miscible': {
    a: 'on distingue plusieurs couches séparées',
    explain: 'Deux liquides non miscibles ne se mélangent pas : après repos, on voit plusieurs couches (mélange hétérogène).'
  },
  'misc-def-miscible': {
    a: 'un mélange homogène (une seule couche)',
    explain: 'Deux liquides miscibles se mélangent complètement pour former un mélange homogène à une seule phase.'
  },
  'misc-eau-huile': {
    a: 'non miscibles (mélange hétérogène)',
    explain: 'On distingue deux couches séparées (l’huile au-dessus de l’eau) : ils sont non miscibles et le mélange est hétérogène.'
  },
  'misc-eau-grenadine-agite': {
    a: 'miscibles',
    explain: 'S’ils ne forment plus qu’une seule couche homogène après agitation, c’est qu’ils sont miscibles !'
  },
  'misc-eau-ethanol': {
    a: 'miscibles',
    explain: 'Une seule phase limpide = mélange homogène : l’eau et l’éthanol sont miscibles.'
  },
  'misc-verser-doucement': {
    a: 'Pour éviter qu’ils ne se mélangent',
    explain: 'Comme l’eau et les sirops sont miscibles, verser très doucement le long de la paroi évite de les brasser et garde les couches visibles.'
  },

  /* 8. Déplacement d'eau */
  'dep-principe': {
    a: 'V₂ − V₁',
    explain: 'Le solide prend la place de l’eau qu’il fait monter : son volume est la différence V₂ − V₁.'
  },
  'dep-calc-caillou': {
    a: 18,
    explain: 'Étape 1 : V₁ = 50 mL, V₂ = 68 mL. Étape 2 : V_bille = 68 − 50 = 18 mL.'
  },
  'dep-calc-cle-cm3': {
    a: 14,
    explain: 'Étape 1 : V = 54 − 40 = 14 mL. Étape 2 : comme 1 mL = 1 cm³, la clé a un volume de 14 cm³.'
  },
  'dep-calc-ecrou': {
    a: 15,
    explain: 'Étape 1 : V = 77 − 62 = 15 mL. Étape 2 : 1 mL = 1 cm³, donc V_écrou = 15 cm³.'
  },
  'dep-calc-decimal': {
    a: 15.5,
    explain: 'Étape 1 : V = V₂ − V₁ = 48 − 32,5. Étape 2 : 48 − 32 = 16, puis 16 − 0,5 = 15,5 mL.'
  },
  'dep-condition-sucre': {
    a: 'Le sucre se dissout dans l’eau',
    explain: 'La méthode par déplacement d’eau ne marche que si le solide est totalement immergé, n’absorbe pas l’eau et ne s’y dissout pas.'
  }
});
