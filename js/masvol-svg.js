/**
 * Petits schémas SVG pour le chapitre 6ème « Masse et volume ».
 * Aucun attribut style= (compatible CSP strict), aucune dépendance DOM.
 */

const LIQUID_COLORS = {
  grenadine: { fill: '#e63956', text: '#fff' },
  menthe: { fill: '#27ae60', text: '#fff' },
  orange: { fill: '#f39c12', text: '#1a1205' },
  eau: { fill: '#4fc3f7', text: '#06182b' },
  huile: { fill: '#f4d03f', text: '#1a1205' },
  ethanol: { fill: '#b8e9f5', text: '#06182b' },
  miel: { fill: '#c87d1a', text: '#fff' },
  mystereA: { fill: '#ff7096', text: '#fff' },
  mystereB: { fill: '#7fd4ff', text: '#06182b' }
};

const DEFAULT_COLOR = { fill: '#7fd4ff', text: '#06182b' };

/** Couleur d'un liquide connu ; une clé du prototype (`constructor`…) n'en est pas une. */
function liquid(key) {
  return Object.hasOwn(LIQUID_COLORS, key) ? LIQUID_COLORS[key] : DEFAULT_COLOR;
}

/** Les valeurs injectées dans le balisage sont des nombres finis, jamais du texte brut. */
function num(x, name, { positive = false } = {}) {
  const n = typeof x === 'number' ? x : NaN;
  if (!Number.isFinite(n) || (positive && n <= 0)) {
    throw new Error('schéma : ' + name + ' doit être un nombre' + (positive ? ' positif' : '') + ', reçu ' + String(x));
  }
  return n;
}

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Éprouvette graduée avec ménisque concave.
 * Optionnel : ligne pointillée `beforeMl` + solide immergé (déplacement d'eau),
 * ou repère d'œil à hauteur du ménisque (`showEye`).
 */
export function svgCylinder({
  levelMl,
  maxMl = 100,
  majorStep = 20,
  minorStep = 2,
  beforeMl = null,
  showEye = false,
  hideValue = true
}) {
  levelMl = num(levelMl, 'levelMl');
  maxMl = num(maxMl, 'maxMl', { positive: true });
  majorStep = num(majorStep, 'majorStep', { positive: true });
  minorStep = num(minorStep, 'minorStep', { positive: true });
  if (beforeMl !== null) beforeMl = num(beforeMl, 'beforeMl');
  const topY = 18;
  const botY = 132;
  const cylH = botY - topY;
  const xL = 86;
  const xR = 148;
  const yOf = (ml) => botY - (ml / maxMl) * cylH;

  const yLvl = yOf(levelMl);
  const parts = [
    `<svg xmlns="http://www.w3.org/2000/svg" class="masvol-svg" viewBox="0 0 240 150" role="img" aria-label="Éprouvette graduée">`
  ];

  // Socle de l'éprouvette
  parts.push(`<rect x="68" y="132" width="98" height="8" rx="4" fill="#1d4a6e" stroke="#7fd4ff" stroke-width="1.5"/>`);

  // Liquide avec ménisque concave (le bas du ménisque est exactement à yLvl)
  const rimY = Math.max(topY + 2, yLvl - 4.5);
  parts.push(
    `<path d="M ${xL + 2} ${rimY.toFixed(1)} Q ${(xL + xR) / 2} ${(yLvl + 4.5).toFixed(1)} ${xR - 2} ${rimY.toFixed(1)} L ${xR - 2} ${botY} L ${xL + 2} ${botY} Z" fill="#4fc3f7" fill-opacity="0.72"/>`,
    `<path d="M ${xL + 2} ${rimY.toFixed(1)} Q ${(xL + xR) / 2} ${(yLvl + 4.5).toFixed(1)} ${xR - 2} ${rimY.toFixed(1)}" fill="none" stroke="#eef7ff" stroke-width="2"/>`
  );

  // Solide immergé si déplacement d'eau
  if (beforeMl !== null) {
    const yBefore = yOf(beforeMl);
    parts.push(
      `<polygon points="104,130 112,115 126,113 134,124 128,130" fill="#8fb3cc" stroke="#eef7ff" stroke-width="1.2"/>`,
      `<line x1="${xL - 8}" y1="${yBefore.toFixed(1)}" x2="${xR + 6}" y2="${yBefore.toFixed(1)}" stroke="#ffc93c" stroke-width="1.5" stroke-dasharray="4 3"/>`,
      `<text x="${xR + 10}" y="${(yBefore + 4).toFixed(1)}" fill="#ffc93c" font-family="Trebuchet MS, sans-serif" font-size="11" font-weight="700">V₁ = ${beforeMl} mL</text>`,
      `<line x1="${xR + 2}" y1="${yLvl.toFixed(1)}" x2="${xR + 8}" y2="${yLvl.toFixed(1)}" stroke="#2bd9d2" stroke-width="1.5"/>`,
      `<text x="${xR + 10}" y="${(yLvl + 4).toFixed(1)}" fill="#2bd9d2" font-family="Trebuchet MS, sans-serif" font-size="11" font-weight="700">V₂ = ${levelMl} mL</text>`
    );
  }

  // Parois de l'éprouvette
  parts.push(
    `<path d="M ${xL - 4} ${topY - 4} L ${xL} ${topY} L ${xL} ${botY} L ${xR} ${botY} L ${xR} ${topY} L ${xR + 4} ${topY - 4}" fill="none" stroke="#7fd4ff" stroke-width="2.2" stroke-linejoin="round"/>`,
    `<text x="${xL}" y="12" fill="#8fb3cc" font-family="Trebuchet MS, sans-serif" font-size="10" font-weight="700">mL</text>`
  );

  // Graduations
  for (let v = minorStep; v <= maxMl; v += minorStep) {
    const y = yOf(v);
    const isMajor = v % majorStep === 0;
    const isMid = !isMajor && v % (majorStep / 2) === 0;
    const len = isMajor ? 16 : isMid ? 11 : 6;
    parts.push(
      `<line x1="${xL}" y1="${y.toFixed(1)}" x2="${xL + len}" y2="${y.toFixed(1)}" stroke="${isMajor ? '#eef7ff' : '#8fb3cc'}" stroke-width="${isMajor ? 1.5 : 1}"/>`
    );
    if (isMajor) {
      parts.push(
        `<text x="${xL - 5}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" fill="#eef7ff" font-family="ui-monospace, monospace" font-size="10.5" font-weight="700">${v}</text>`
      );
    }
  }

  // Repère œil à hauteur du bas du ménisque
  if (showEye) {
    const ex = xR + 28;
    parts.push(
      `<line x1="${xR + 2}" y1="${yLvl.toFixed(1)}" x2="${ex - 14}" y2="${yLvl.toFixed(1)}" stroke="#ffc93c" stroke-width="1.5" stroke-dasharray="3 3"/>`,
      `<path d="M ${ex - 12} ${yLvl.toFixed(1)} Q ${ex} ${(yLvl - 9).toFixed(1)} ${ex + 12} ${yLvl.toFixed(1)} Q ${ex} ${(yLvl + 9).toFixed(1)} ${ex - 12} ${yLvl.toFixed(1)} Z" fill="none" stroke="#ffc93c" stroke-width="1.8"/>`,
      `<circle cx="${ex}" cy="${yLvl.toFixed(1)}" r="3.5" fill="#ffc93c"/>`
    );
  } else if (!hideValue && beforeMl === null) {
    parts.push(
      `<text x="${xR + 10}" y="${(yLvl + 4).toFixed(1)}" fill="#2bd9d2" font-family="ui-monospace, monospace" font-size="12" font-weight="700">${levelMl} mL</text>`
    );
  }

  parts.push('</svg>');
  return parts.join('');
}

/**
 * Verre à couches superposées (du BAS vers le HAUT).
 * `layers`: tableau de `{ color, label }` ordonné du bas (index 0) vers le haut.
 */
export function svgLayeredGlass({ layers }) {
  const xL = 72;
  const xR = 168;
  const topY = 18;
  const botY = 132;
  const n = layers.length;
  const layerH = (botY - topY - 12) / n;

  const parts = [
    `<svg xmlns="http://www.w3.org/2000/svg" class="masvol-svg" viewBox="0 0 240 148" role="img" aria-label="Verre de liquides superposés">`
  ];

  layers.forEach((layer, idx) => {
    const y2 = botY - idx * layerH;
    const y1 = y2 - layerH;
    const style = liquid(layer.color);
    parts.push(
      `<rect x="${xL + 2}" y="${y1.toFixed(1)}" width="${xR - xL - 4}" height="${layerH.toFixed(1)}" fill="${style.fill}"/>`,
      `<text x="${(xL + xR) / 2}" y="${((y1 + y2) / 2 + 4).toFixed(1)}" text-anchor="middle" fill="${style.text}" font-family="Trebuchet MS, sans-serif" font-size="11.5" font-weight="700">${esc(layer.label)}</text>`
    );
  });

  // Contour du verre
  parts.push(
    `<path d="M ${xL} ${topY} L ${xL} ${botY} Q ${xL} ${botY + 5} ${xL + 6} ${botY + 5} L ${xR - 6} ${botY + 5} Q ${xR} ${botY + 5} ${xR} ${botY} L ${xR} ${topY}" fill="none" stroke="#eef7ff" stroke-width="2.5" stroke-linejoin="round"/>`,
    `<text x="34" y="34" fill="#8fb3cc" font-family="Trebuchet MS, sans-serif" font-size="10.5" font-weight="700">HAUT</text>`,
    `<text x="38" y="128" fill="#8fb3cc" font-family="Trebuchet MS, sans-serif" font-size="10.5" font-weight="700">BAS</text>`,
    `<line x1="50" y1="40" x2="50" y2="116" stroke="#8fb3cc" stroke-width="1.3"/>`,
    `<polygon points="47,43 50,36 53,43" fill="#8fb3cc"/>`,
    `<polygon points="47,113 50,120 53,113" fill="#8fb3cc"/>`
  );

  parts.push('</svg>');
  return parts.join('');
}

/**
 * Balance électronique avec affichage LCD et bouton TARE.
 */
export function svgBalance({ display, tared = false, withCylinder = true, liquidColor = null }) {
  const parts = [
    `<svg xmlns="http://www.w3.org/2000/svg" class="masvol-svg" viewBox="0 0 240 144" role="img" aria-label="Balance électronique">`
  ];

  // Éprouvette posée sur le plateau
  if (withCylinder) {
    if (liquidColor) {
      const col = Object.hasOwn(LIQUID_COLORS, liquidColor) ? LIQUID_COLORS[liquidColor].fill : '#4fc3f7';
      parts.push(`<rect x="106" y="42" width="28" height="36" fill="${col}" fill-opacity="0.8"/>`);
    }
    parts.push(
      `<path d="M 104 18 L 104 78 L 136 78 L 136 18" fill="none" stroke="#7fd4ff" stroke-width="2.2"/>`,
      `<rect x="98" y="78" width="44" height="5" rx="2" fill="#1d4a6e" stroke="#7fd4ff" stroke-width="1.3"/>`
    );
  }

  // Plateau + corps de balance
  parts.push(
    `<rect x="66" y="83" width="108" height="7" rx="3" fill="#8fb3cc"/>`,
    `<rect x="44" y="90" width="152" height="44" rx="10" fill="#0d2c47" stroke="#2b7fa8" stroke-width="2"/>`,
    // Écran LCD
    `<rect x="58" y="100" width="84" height="24" rx="5" fill="#06182b" stroke="#2bd9d2" stroke-width="1.5"/>`,
    `<text x="136" y="117" text-anchor="end" fill="#3ee7b8" font-family="ui-monospace, monospace" font-size="14" font-weight="700">${esc(display)}</text>`,
    // Bouton TARE
    `<rect x="150" y="101" width="36" height="22" rx="6" fill="${tared ? '#ffc93c' : '#15405f'}" stroke="${tared ? '#fff' : '#7fd4ff'}" stroke-width="1.5"/>`,
    `<text x="168" y="116" text-anchor="middle" fill="${tared ? '#1a1205' : '#eef7ff'}" font-family="Trebuchet MS, sans-serif" font-size="10" font-weight="700">TARE</text>`
  );

  parts.push('</svg>');
  return parts.join('');
}

export function buildMasvolSvg(spec) {
  if (!spec) return null;
  if (spec.kind === 'cylinder') return svgCylinder(spec);
  if (spec.kind === 'glass') return svgLayeredGlass(spec);
  if (spec.kind === 'balance') return svgBalance(spec);
  return null;
}
