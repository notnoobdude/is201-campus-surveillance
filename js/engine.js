// Rule engine: score = baseline + sum(rule effects) + sum(interaction effects), clamped to 0..100.
(function () {
  const D = window.SIM_DATA;
  const M = D.MODEL;
  const varById = Object.fromEntries(D.VARIABLES.map(v => [v.id, v]));
  const indById = Object.fromEntries(D.INDICATORS.map(i => [i.id, i]));
  const sign = n => (n > 0 ? "+" : n < 0 ? "\u2212" : "\u00b1") + Math.abs(n);

  function ruleEffect(r, opt) { return (r.score[opt] - 1) * M.unit; }
  function ruleActive(r, state) { return !r.requires || Object.keys(r.requires).every(k => r.requires[k].includes(state[k])); }
  function matches(when, state) { return Object.keys(when).every(k => when[k].includes(state[k])); }

  function compute(state) {
    const out = {};
    D.INDICATORS.forEach(i => { out[i.id] = { id: i.id, parts: [], raw: M.baseline, score: M.baseline }; });
    D.RULES.forEach(r => {
      const opt = state[r.varId];
      const active = ruleActive(r, state);
      const eff = active ? ruleEffect(r, opt) : 0;
      out[r.ind].parts.push({ key: r.id, kind: "rule", rule: r, effect: eff, opt, active, hyp: r.hyp });
    });
    D.INTERACTIONS.forEach(x => x.cases.forEach((c, ci) => {
      if (!matches(c.when, state)) return;
      Object.keys(c.effects).forEach(ind => out[ind].parts.push({ key: x.id + "." + (ci + 1), kind: "interaction", ix: x, case: c, effect: c.effects[ind], hyp: true, active: true }));
    }));
    Object.values(out).forEach(o => {
      o.raw = M.baseline + o.parts.reduce((s, p) => s + p.effect, 0);
      o.score = Math.max(M.min, Math.min(M.max, o.raw));
      o.clamped = o.raw !== o.score;
      o.hypCount = o.parts.filter(p => p.hyp && p.effect !== 0).length;
      o.firingCount = o.parts.filter(p => p.effect !== 0).length;
    });
    return out;
  }

  function ifText(p) {
    if (p.kind === "rule") return varById[p.rule.varId].label.replace(/ \(default.*$/, "") + " = " + varById[p.rule.varId].options[p.opt].label;
    return p.case.text;
  }

  // Why the scores changed: diff of contributions between two states, as generated sentences.
  function why(prevState, state) {
    const now = compute(state);
    if (!prevState) return { first: true, items: [], now };
    const before = compute(prevState);
    const items = [];
    D.INDICATORS.forEach(ind => {
      const a = before[ind.id], b = now[ind.id];
      const delta = b.score - a.score;
      const prevMap = Object.fromEntries(a.parts.map(p => [p.key, p]));
      const nowMap = Object.fromEntries(b.parts.map(p => [p.key, p]));
      const keys = new Set([...Object.keys(prevMap), ...Object.keys(nowMap)]);
      const causes = [];
      keys.forEach(k => {
        const pe = prevMap[k] ? prevMap[k].effect : 0, ne = nowMap[k] ? nowMap[k].effect : 0;
        if (pe !== ne) causes.push({ part: nowMap[k] || prevMap[k], from: pe, to: ne });
      });
      if (delta !== 0 || causes.length) items.push({ ind, delta, from: a.score, to: b.score, causes });
    });
    return { first: false, items, now };
  }

  // Trade-off for one variable: what each alternative option would do to every indicator versus the current one.
  function tradeoff(state, varId) {
    const cur = compute(state);
    const v = varById[varId];
    return v.options.map((o, idx) => {
      if (idx === state[varId]) return null;
      const alt = compute(Object.assign({}, state, { [varId]: idx }));
      const ups = [], downs = [];
      D.INDICATORS.forEach(ind => {
        const d = alt[ind.id].score - cur[ind.id].score;
        if (d > 0) ups.push({ ind, d }); else if (d < 0) downs.push({ ind, d });
      });
      return { idx, option: o, ups, downs };
    }).filter(Boolean);
  }

  // Compare two setups using the same compute() path. Delta is B minus A (signed).
  function compare(stateA, stateB) {
    const A = compute(stateA), B = compute(stateB);
    const vars = D.VARIABLES.filter(v => stateA[v.id] !== stateB[v.id]).map(v => ({
      id: v.id,
      label: v.label.replace(/ \(default.*$/, ""),
      optionA: v.options[stateA[v.id]],
      optionB: v.options[stateB[v.id]]
    }));
    const inds = D.INDICATORS.map(i => ({
      i,
      a: A[i.id],
      b: B[i.id],
      delta: B[i.id].score - A[i.id].score
    }));
    const diffs = [];
    D.INDICATORS.forEach(i => {
      const mapA = Object.fromEntries(A[i.id].parts.map(p => [p.key, p]));
      const mapB = Object.fromEntries(B[i.id].parts.map(p => [p.key, p]));
      const keys = new Set([...Object.keys(mapA), ...Object.keys(mapB)]);
      keys.forEach(k => {
        const pe = mapA[k] ? mapA[k].effect : 0;
        const ne = mapB[k] ? mapB[k].effect : 0;
        if (pe !== ne) diffs.push({ i, key: k, part: mapB[k] || mapA[k], from: pe, to: ne });
      });
    });
    return { A, B, vars, inds, diffs };
  }

  window.SIM_ENGINE = { compute, why, tradeoff, compare, ifText, sign, varById, indById, ruleEffect };

})();
