/* A real small CNN: 8 × 8 drawing, four 3 × 3 filters, ReLU, the largest value of each map, then three scores.
   Next to it, an ordinary network trained on the same drawings. Weights come from cnn-weights.js. No page code here. */
const CNN = (() => {
  const NAMES = ['plus', 'cross', 'box'], SIZES = { plus: [3, 5], cross: [3, 5], box: [3, 4, 5] }, N = 8, W = CNN_W;
  const blank = () => Array.from({ length: N }, () => Array(N).fill(0));
  function shape(name, x, y, s) {
    const g = blank(), h = Math.floor(s / 2);
    for (let i = 0; i < s; i++) {
      if (name === 'plus') g[y + h][x + i] = g[y + i][x + h] = 1;
      if (name === 'cross') g[y + i][x + i] = g[y + i][x + s - 1 - i] = 1;
      if (name === 'box') g[y][x + i] = g[y + s - 1][x + i] = g[y + i][x] = g[y + i][x + s - 1] = 1;
    }
    return g;
  }
  const shift = (X, dx, dy) => X.map((r, i) => r.map((_, j) => ((X[i - dy] || [])[j - dx] || 0)));
  /* one number per place the filter fits: multiply matching squares, add, add b */
  const conv = (X, K, b) => Array.from({ length: X.length - 2 }, (_, i) => Array.from({ length: X[0].length - 2 }, (_, j) => { let s = b; for (let m = 0; m < 3; m++) for (let n = 0; n < 3; n++) s += X[i + m][j + n] * K[m][n]; return s; }));
  const softmax = z => { const m = Math.max(...z), e = z.map(v => Math.exp(v - m)), t = e.reduce((a, v) => a + v); return e.map(v => v / t); };
  const row = (h, M, c) => c.map((b, k) => h.reduce((a, v, i) => a + v * M[i][k], b));
  const top = p => p.indexOf(Math.max(...p));
  function run(X) {
    const maps = W.K.map((K, f) => conv(X, K, W.b[f]));
    const peak = maps.map(M => { let q = { v: -Infinity }; M.forEach((r, i) => r.forEach((v, j) => { if (v > q.v) q = { v, i, j }; })); return q; });
    const h = peak.map(q => Math.max(0, q.v)), scores = row(h, W.W, W.c), p = softmax(scores);
    return { maps, peak, h, scores, p, best: top(p) };
  }
  function dense(X) { const scores = row(row(X.flat(), W.D1, W.d1).map(v => Math.max(0, v)), W.D2, W.d2), p = softmax(scores); return { scores, p, best: top(p) }; }
  /* slope of the loss -ln p[y]. Only the largest square of each map was used, so only that square carries a slope. */
  function grad(X, y) {
    const r = run(X), dz = r.p.map((p, k) => p - (k === y ? 1 : 0));
    const d = r.peak.map((q, f) => (q.v > 0 ? W.W[f].reduce((a, w, k) => a + w * dz[k], 0) : 0));
    const delta = r.maps.map((M, f) => M.map((s, i) => s.map((_, j) => (i === r.peak[f].i && j === r.peak[f].j ? d[f] : 0))));
    const dK = delta.map(D => [0, 1, 2].map(m => [0, 1, 2].map(n => { let s = 0; D.forEach((q, i) => q.forEach((v, j) => { s += v * X[i + m][j + n]; })); return s; })));
    return { delta, dK, loss: -Math.log(r.p[y]), run: r };
  }
  /* every shape and size in every place it fits */
  function everywhere() {
    const o = { n: 0, cnn: 0, dense: 0 };
    NAMES.forEach((name, k) => SIZES[name].forEach(s => { for (let y = 0; y <= N - s; y++) for (let x = 0; x <= N - s; x++) { const X = shape(name, x, y, s); o.n++; o.cnn += run(X).best === k; o.dense += dense(X).best === k; } }));
    return o;
  }
  /* is this drawing exactly one of the three shapes, somewhere? */
  const isShape = X => { const t = String(X); return NAMES.some(name => SIZES[name].some(s => { for (let y = 0; y <= N - s; y++) for (let x = 0; x <= N - s; x++) if (String(shape(name, x, y, s)) === t) return true; return false; })); };
  const START = () => shape('plus', 1, 1, 5);
  const HAND = { X: [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]], K: [[1, -1, -1], [-1, 1, -1], [-1, -1, 1]] };
  return { NAMES, SIZES, N, W, blank, shape, shift, conv, softmax, run, dense, grad, everywhere, isShape, START, HAND };
})();
