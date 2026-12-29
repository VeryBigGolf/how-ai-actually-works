/* A real decision tree and random forest. A dot is [x, y, colour], colour 0 (open) or 1 (filled). No page code here. */
const FOREST = (() => {
  const W = 10, H = 7;
  const rng = seed => { let s = seed % 2147483647 || 1; for (let i = 0; i < 5; i++) s = s * 16807 % 2147483647; return () => (s = s * 16807 % 2147483647) / 2147483647; };
  /* a wavy border, and one dot in seven has the "wrong" colour, as in real data */
  const truth = (x, y) => (y > 3.5 + 1.7 * Math.sin(x * .72) ? 1 : 0);
  const data = (n, rnd) => Array.from({ length: n }, () => { const x = .2 + rnd() * (W - .4), y = .2 + rnd() * (H - .4), c = truth(x, y); return [x, y, rnd() < 1 / 7 ? 1 - c : c]; });
  const count = rows => { const c = [0, 0]; rows.forEach(r => c[r[2]]++); return c; };
  const gini = ([a, b]) => { const n = a + b; return n ? 1 - (a / n) ** 2 - (b / n) ** 2 : 0; };
  function splitScore(rows, f, t) {
    const L = count(rows.filter(r => r[f] <= t)), Rr = count(rows.filter(r => r[f] > t)), nl = L[0] + L[1], nr = Rr[0] + Rr[1];
    return (nl * gini(L) + nr * gini(Rr)) / (nl + nr);
  }
  /* try every gap between neighbouring dots on the given axes; null when all dots sit in one place */
  function bestSplit(rows, feats) {
    let best = null; const all = count(rows), n = rows.length;
    for (const f of feats) {
      const s = [...rows].sort((a, b) => a[f] - b[f]), L = [0, 0];
      for (let i = 0; i < n - 1; i++) {
        L[s[i][2]]++; if (s[i][f] === s[i + 1][f]) continue;
        const score = ((i + 1) * gini(L) + (n - i - 1) * gini([all[0] - L[0], all[1] - L[1]])) / n;
        if (!best || score < best.score - 1e-12) best = { f, t: (s[i][f] + s[i + 1][f]) / 2, score };
      }
    }
    return best;
  }
  /* o.depth: how many questions deep; o.feats: how many axes a question may choose from (the forest uses 1 of 2, picked at random) */
  function grow(rows, o, d = 0) {
    const c = count(rows), leaf = { v: c[1] > c[0] ? 1 : 0, n: rows.length };
    if (!c[0] || !c[1] || d >= (o.depth == null ? 99 : o.depth)) return leaf;
    const first = o.feats === 1 && o.rnd() < .5 ? 1 : 0, s = o.feats === 1 ? bestSplit(rows, [first]) || bestSplit(rows, [1 - first]) : bestSplit(rows, [0, 1]);
    if (!s) return leaf;
    return { ...s, L: grow(rows.filter(r => r[s.f] <= s.t), o, d + 1), R: grow(rows.filter(r => r[s.f] > s.t), o, d + 1) };
  }
  const predict = (t, x, y) => { while (t.L) t = (t.f ? y : x) <= t.t ? t.L : t.R; return t.v; };
  const share = (trees, x, y) => trees.reduce((a, t) => a + predict(t, x, y), 0) / trees.length;
  const vote = (trees, x, y) => (share(trees, x, y) > .5 ? 1 : 0);
  const mistakes = (trees, rows) => rows.filter(r => vote(trees, r[0], r[1]) !== r[2]).length;
  function sample(rows, rnd) { const at = rows.map(() => Math.floor(rnd() * rows.length)), has = new Set(at); return { rows: at.map(i => rows[i]), at, out: rows.filter((_, i) => !has.has(i)) }; }
  const forestTree = (rows, rnd) => grow(sample(rows, rnd).rows, { rnd, feats: 1 });

  /* the example worked by hand: six dots, two possible lines, then three one-question trees */
  const SIX = [[1, 2, 1], [2, 5, 1], [4, 1, 0], [6, 3, 1], [7, 6, 0], [9, 4.6, 0]], SPLIT_A = 3, SPLIT_B = 3.8, NEWDOT = [5, 2];
  const THREE = () => [[0, 0, 1, 2, 4, 5], [0, 1, 3, 3, 4, 5], [1, 2, 3, 3, 5, 5]].map(at => ({ at, tree: grow(at.map(i => SIX[i]), { depth: 1 }) }));
  /* grow whole forests on fresh sets of dots, and see how much one tree and the vote change from set to set */
  function spread(B, sets = 40, N = 60) {
    const rnd = rng(21), ask = data(25, rnd), got = Array.from({ length: sets }, () => { const d = data(N, rnd), t = Array.from({ length: B }, () => forestTree(d, rnd)); return ask.map(a => share(t, a[0], a[1]) * B); });
    let one = 0, cov = 0, avg = 0;
    ask.forEach((_, j) => { const S = got.map(g => g[j]), mean = f => S.reduce((a, x) => a + f(x), 0) / sets, m = mean(x => x) / B; one += m * (1 - m); cov += mean(x => x * (x - 1)) / (B * (B - 1)) - m * m; avg += mean(x => (x / B) ** 2) - m * m; });
    return { one: one / ask.length, cov: cov / ask.length, avg: avg / ask.length };
  }
  const chooseN = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return r; };
  const majority = (B, p) => { let t = 0; for (let k = (B + 1) / 2; k <= B; k++) t += chooseN(B, k) * p ** k * (1 - p) ** (B - k); return t; };
  return { spread, majority, W, H, rng, truth, data, count, gini, splitScore, bestSplit, grow, predict, share, vote, mistakes, sample, forestTree, SIX, SPLIT_A, SPLIT_B, NEWDOT, THREE };
})();
