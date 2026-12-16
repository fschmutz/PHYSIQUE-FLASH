/**
 * Records locaux : { prénom: { 'classe:entraînement:niveau': score } }.
 * Avant le choix de la classe, la clé était 'entraînement:niveau' et ne couvrait que la 6ème.
 * Pas de DOM : testé par node --test.
 */

const GRADE_PREFIX = /^(6e|5e|4e|3e):/;

/** Recopie les records d'avant le choix de la classe sous '6e:', sans jamais baisser un score. */
export function migrateRecords(records) {
  const out = {};
  if (!records || typeof records !== 'object' || Array.isArray(records)) return out;
  for (const [name, rec] of Object.entries(records)) {
    if (!rec || typeof rec !== 'object' || Array.isArray(rec)) continue;
    const next = {};
    for (const [key, score] of Object.entries(rec)) {
      if (typeof score !== 'number' || !Number.isFinite(score)) continue;
      const k = GRADE_PREFIX.test(key) ? key : '6e:' + key;
      next[k] = Math.max(next[k] || 0, score);
    }
    out[name] = next;
  }
  return out;
}
