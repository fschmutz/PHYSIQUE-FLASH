/**
 * Banques de questions 6e–3e : une ligne par item,
 * [id, mode, source, minLvl, type, tag, énoncé, options, réponse, explication, calcSpec?, tolérance?].
 * Les énoncés (prompts) et les corrigés (answers) sont séparés par `id`. Pas de DOM.
 */
export function splitBank(raw) {
  const prompts = raw.map(([id, mode, source, minLvl, type, tag, t, options, _a, _explain, calcSpec]) => {
    const item = { id, mode, source, minLvl, type, tag, t };
    if (type === 'mcq') item.options = options;
    if (type === 'order') item.orderItems = options;
    if (calcSpec) item.calcSpec = calcSpec;
    return item;
  });
  const answers = Object.freeze(
    raw.reduce((acc, [id, , , , , , , , a, explain, , tol]) => {
      const ans = { a, explain };
      if (typeof tol === 'number' && tol > 0) ans.tol = tol;
      acc[id] = ans;
      return acc;
    }, {})
  );
  return { prompts, answers };
}
