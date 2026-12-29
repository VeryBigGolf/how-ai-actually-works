/* A complete, tiny Transformer (Figure 1, N = 1) with reverse-mode autodiff.
   Rows are tokens, columns are features. Nothing here is mocked: every number
   on the Transformer page comes out of forward() and backward() below. */
(function (G) {
  'use strict';
  const VOCAB = ['<PAD>', '<BOS>', '<EOS>', 'I', 'love', 'AI', "j'aime", 'IA'];
  const CFG = { V: 8, d: 4, h: 2, dk: 2, dff: 8, eps: 1e-5 };
  const PAIRS = [
    { src: [3, 4, 5], inp: [1, 6, 7], lab: [6, 7, 2] },
    { src: [3, 4], inp: [1, 6], lab: [6, 2] },
    { src: [5], inp: [1, 7], lab: [7, 2] }
  ];

  /* ---------- tensors: v = value (array of rows), g = gradient ---------- */
  const zeros = (r, c) => Array.from({ length: r }, () => new Array(c).fill(0));
  const map = (A, f) => A.map((row, i) => row.map((x, j) => f(x, i, j)));
  let tape = [];
  function T(v, back) {
    const t = { v, g: zeros(v.length, v[0].length), back };
    if (back) tape.push(t);
    return t;
  }
  const raw = {
    matmul(A, B) {
      return A.map(r => B[0].map((_, j) => { let s = 0; for (let k = 0; k < B.length; k++) s += r[k] * B[k][j]; return s; }));
    },
    transpose: A => A[0].map((_, j) => A.map(r => r[j])),
    add: (A, B) => map(A, (x, i, j) => x + (B.length === 1 ? B[0][j] : B[i][j])),
    softmax: A => A.map(r => {
      const m = Math.max(...r), e = r.map(x => Math.exp(x - m)), s = e.reduce((a, b) => a + b, 0);
      return e.map(x => x / s);
    })
  };
  function matmul(A, B) {
    const t = T(raw.matmul(A.v, B.v), () => {
      for (let i = 0; i < A.v.length; i++) for (let j = 0; j < B.v[0].length; j++) {
        const g = t.g[i][j];
        for (let k = 0; k < B.v.length; k++) { A.g[i][k] += g * B.v[k][j]; B.g[k][j] += g * A.v[i][k]; }
      }
    });
    return t;
  }
  function add(A, B) { /* B may be one row (a bias) that is added to every row */
    const t = T(raw.add(A.v, B.v), () => t.g.forEach((r, i) => r.forEach((g, j) => {
      A.g[i][j] += g; B.g[B.v.length === 1 ? 0 : i][j] += g;
    })));
    return t;
  }
  function unary(A, f, df) {
    const t = T(map(A.v, f), () => t.g.forEach((r, i) => r.forEach((g, j) => { A.g[i][j] += g * df(A.v[i][j]); })));
    return t;
  }
  const scale = (A, s) => unary(A, x => x * s, () => s);
  const relu = A => unary(A, x => Math.max(0, x), x => (x > 0 ? 1 : 0));
  function transpose(A) {
    const t = T(raw.transpose(A.v), () => t.g.forEach((r, i) => r.forEach((g, j) => { A.g[j][i] += g; })));
    return t;
  }
  function softmax(A) {
    const t = T(raw.softmax(A.v), () => t.v.forEach((p, i) => {
      const dot = p.reduce((s, x, j) => s + x * t.g[i][j], 0);
      p.forEach((x, j) => { A.g[i][j] += x * (t.g[i][j] - dot); });
    }));
    return t;
  }
  function concat(A, B) {
    const n = A.v[0].length;
    const t = T(A.v.map((r, i) => r.concat(B.v[i])), () => t.g.forEach((r, i) => r.forEach((g, j) => {
      if (j < n) A.g[i][j] += g; else B.g[i][j - n] += g;
    })));
    return t;
  }
  function gather(E, ids) {
    const t = T(ids.map(i => E.v[i].slice()), () => ids.forEach((id, i) => t.g[i].forEach((g, j) => { E.g[id][j] += g; })));
    return t;
  }
  function layerNorm(A) { /* gamma = 1, beta = 0 */
    const st = A.v.map(r => {
      const mu = r.reduce((a, b) => a + b, 0) / r.length;
      const v = r.reduce((a, b) => a + (b - mu) ** 2, 0) / r.length;
      return { mu, v, s: Math.sqrt(v + CFG.eps) };
    });
    const t = T(A.v.map((r, i) => r.map(x => (x - st[i].mu) / st[i].s)), () => t.g.forEach((g, i) => {
      const d = g.length, mg = g.reduce((a, b) => a + b, 0) / d;
      const gy = g.reduce((a, b, j) => a + b * t.v[i][j], 0) / d;
      g.forEach((x, j) => { A.g[i][j] += (x - mg - gy * t.v[i][j]) / st[i].s; });
    }));
    t.stats = st;
    return t;
  }

  /* ---------- fixed pieces ---------- */
  const PE = (T_, d) => Array.from({ length: T_ }, (_, pos) => Array.from({ length: d }, (_, j) => {
    const a = pos / Math.pow(10000, (2 * Math.floor(j / 2)) / d);
    return j % 2 ? Math.cos(a) : Math.sin(a);
  }));
  const causal = n => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (j > i ? -Infinity : 0)));

  /* ---------- parameters ---------- */
  const SHAPES = { E: [8, 4] };
  for (const p of ['enc', 'dec', 'x']) {
    for (const h of [1, 2]) for (const m of ['Q', 'K', 'V']) SHAPES[`${p}.W${m}${h}`] = [4, 2];
    SHAPES[`${p}.WO`] = [4, 4];
  }
  for (const p of ['encff', 'decff']) Object.assign(SHAPES, { [`${p}.W1`]: [4, 8], [`${p}.b1`]: [1, 8], [`${p}.W2`]: [8, 4], [`${p}.b2`]: [1, 4] });
  Object.assign(SHAPES, { Wvocab: [4, 8], bvocab: [1, 8] });

  function rng(seed) { /* mulberry32 */
    return () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const r2 = x => Math.round(x * 100) / 100 + 0;
  function init(seed) {
    const u = rng(seed), P = {};
    for (const [k, [r, c]] of Object.entries(SHAPES)) {
      const lim = k === 'E' ? 0.6 : /\.b|bvocab/.test(k) ? 0 : Math.sqrt(6 / (r + c)) * 0.8;
      P[k] = map(zeros(r, c), () => r2((u() * 2 - 1) * lim));
    }
    return P;
  }
  const clone = P => Object.fromEntries(Object.entries(P).map(([k, v]) => [k, v.map(r => r.slice())]));
  const roundP = P => Object.fromEntries(Object.entries(P).map(([k, v]) => [k, map(v, r2)]));

  /* ---------- the machine ---------- */
  function forward(P, src, inp, opt) {
    opt = opt || {};
    tape = [];
    const p = {}; for (const k in P) p[k] = T(P[k]);
    const c = { p, src, inp };
    function embed(ids, tag) {
      const looked = gather(p.E, ids), emb = scale(looked, Math.sqrt(CFG.d));
      const pe = opt.zeroPE ? zeros(ids.length, CFG.d) : PE(ids.length, CFG.d);
      const x = add(emb, T(pe));
      c[tag] = { looked, emb, pe, x };
      return x;
    }
    function mha(tag, xq, xkv, mask) {
      const heads = [1, 2].map(h => {
        const Q = matmul(xq, p[`${tag}.WQ${h}`]), K = matmul(xkv, p[`${tag}.WK${h}`]), V = matmul(xkv, p[`${tag}.WV${h}`]);
        const S = matmul(Q, transpose(K)), Sc = scale(S, 1 / Math.sqrt(CFG.dk));
        const Sm = mask ? add(Sc, T(mask)) : Sc;
        const A = softmax(Sm), O = matmul(A, V);
        return { Q, K, V, S, Sc, Sm, A, O };
      });
      const C = concat(heads[0].O, heads[1].O), out = matmul(C, p[`${tag}.WO`]);
      c[tag] = { xq, xkv, mask, heads, C, out };
      return out;
    }
    function addNorm(tag, x, sub) { const sum = add(x, sub), y = layerNorm(sum); c[tag] = { x, sub, sum, y }; return y; }
    function ffn(tag, x) {
      const xw = matmul(x, p[`${tag}.W1`]), z = add(xw, p[`${tag}.b1`]), a = relu(z);
      const aw = matmul(a, p[`${tag}.W2`]), out = add(aw, p[`${tag}.b2`]);
      c[tag] = { x, z, a, out }; return out;
    }
    let e = embed(src, 'encIn');
    e = addNorm('encAN1', e, mha('enc', e, e, null));
    e = addNorm('encAN2', e, ffn('encff', e));
    let d = embed(inp, 'decIn');
    d = addNorm('decAN1', d, mha('dec', d, d, opt.noMask ? null : causal(inp.length)));
    d = addNorm('decAN2', d, mha('x', d, e, null));
    d = addNorm('decAN3', d, ffn('decff', d));
    const zw = matmul(d, p.Wvocab), z = add(zw, p.bvocab);
    c.H = d; c.z = z; c.P = raw.softmax(z.v); c.memory = e; c.tape = tape;
    return c;
  }
  /* mean cross-entropy; fills every gradient, starting from (p - y) at the logits */
  function backward(c, lab, weight) {
    const Tn = lab.length, w = (weight == null ? 1 : weight) / Tn;
    const losses = lab.map((y, t) => -Math.log(c.P[t][y]));
    c.z.v.forEach((_, t) => c.P[t].forEach((pr, k) => { c.z.g[t][k] += w * (pr - (k === lab[t] ? 1 : 0)); }));
    for (let i = c.tape.length - 1; i >= 0; i--) c.tape[i].back();
    return { losses, loss: losses.reduce((a, b) => a + b, 0) / Tn };
  }
  const lossOf = (P, pair, opt) => { const c = forward(P, pair.src, pair.inp, opt); return pair.lab.reduce((s, y, t) => s - Math.log(c.P[t][y]), 0) / pair.lab.length; };

  /* one optimiser step over the given pairs */
  function newOpt() { return { t: 0, m: {}, v: {} }; }
  function trainStep(P, st, o) {
    const pairs = o.pairs || PAIRS, G_ = {}; let loss = 0, last;
    for (const k in P) G_[k] = zeros(P[k].length, P[k][0].length);
    for (const pr of pairs) {
      const c = forward(P, pr.src, pr.inp, o), b = backward(c, pr.lab, 1 / pairs.length);
      loss += b.loss / pairs.length; last = c;
      for (const k in P) c.p[k].g.forEach((r, i) => r.forEach((g, j) => { G_[k][i][j] += g; }));
    }
    st.t++;
    const b1 = 0.9, b2 = 0.98, eps = 1e-9, wd = o.wd || 0;
    for (const k in P) {
      if (o.only && !o.only.includes(k)) continue;
      const decay = /\.b\d|bvocab/.test(k) ? 0 : wd;
      if (o.algo === 'sgd') { P[k] = map(P[k], (x, i, j) => x - o.lr * G_[k][i][j]); continue; }
      st.m[k] = st.m[k] || zeros(P[k].length, P[k][0].length); st.v[k] = st.v[k] || zeros(P[k].length, P[k][0].length);
      P[k] = map(P[k], (x, i, j) => {
        const g = G_[k][i][j], m = (st.m[k][i][j] = b1 * st.m[k][i][j] + (1 - b1) * g), v = (st.v[k][i][j] = b2 * st.v[k][i][j] + (1 - b2) * g * g);
        return x - o.lr * (m / (1 - b1 ** st.t) / (Math.sqrt(v / (1 - b2 ** st.t)) + eps) + decay * x);
      });
    }
    return { loss, grads: G_, cache: last };
  }
  function generate(P, src, opt, pick, max) {
    const inp = [1], steps = [];
    while (inp.length <= (max || 5)) {
      const c = forward(P, src, inp, opt), row = c.P[inp.length - 1], z = c.z.v[inp.length - 1];
      const k = pick ? pick(z, row) : row.indexOf(Math.max(...row));
      steps.push({ inp: inp.slice(), z, row, k });
      if (k === 2) break; inp.push(k);
    }
    return steps;
  }
  G.Toy = { VOCAB, CFG, PAIRS, SHAPES, PE, causal, raw, map, zeros, rng, init, clone, roundP, forward, backward, lossOf, newOpt, trainStep, generate };
})(typeof window !== 'undefined' ? window : globalThis);
