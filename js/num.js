/** Outils partagés par tous les générateurs : écriture française d'un nombre, tirage au sort. Pas de DOM. */

/** Écriture française d'un nombre. Gomme le bruit des flottants, garde 6 décimales au plus. */
export function fr(n) {
  const r = Math.round(n * 1e6) / 1e6;
  return (r === 0 ? 0 : r).toString().replace('.', ',');
}

export function pick(arr, rnd = Math.random) {
  return arr[Math.floor(rnd() * arr.length)];
}
