/**
 * Records locaux : { 'classe:entraînement:niveau': score }, sur cet appareil, sans prénom.
 * Avant : { prénom: { 'entraînement:niveau' ou 'classe:entraînement:niveau': score } }.
 * Pas de DOM : testé par node --test.
 */

const GRADE_PREFIX = /^(6e|5e|4e|3e):/;
const RECORD_KEY = /^(6e|5e|4e|3e):[a-z0-9-]+:(facile|moyen|expert)$/;

/** Clés d'anciennes versions à effacer au chargement : le prénom n'est plus jamais gardé. */
export const LEGACY_KEYS = Object.freeze(['physique-flash-player']);

/**
 * Ramène tout ancien format au tableau plat, sans jamais baisser un score :
 * les records rangés par prénom sont fusionnés (meilleur score par clé), et les clés d'avant
 * le choix de la classe passent en '6e:'.
 */
export function migrateRecords(records) {
  const out = {};
  if (!records || typeof records !== 'object' || Array.isArray(records)) return out;
  const keep = (key, score) => {
    if (typeof score !== 'number' || !Number.isFinite(score)) return;
    const k = GRADE_PREFIX.test(key) ? key : '6e:' + key;
    if (!RECORD_KEY.test(k)) return;
    out[k] = Math.max(out[k] || 0, score);
  };
  for (const [key, val] of Object.entries(records)) {
    if (val && typeof val === 'object' && !Array.isArray(val)) {
      for (const [k, score] of Object.entries(val)) keep(k, score);
    } else {
      keep(key, val);
    }
  }
  return out;
}
