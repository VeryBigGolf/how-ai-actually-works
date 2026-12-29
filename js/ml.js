/* The maths behind the lessons, with no page code, so that tests can compare it with scikit-learn and with finite differences.
   Rows are samples. Labels are 0 or 1 unless a comment says otherwise. */
const ML = (() => {
  const rng = seed => { let s = seed % 2147483647 || 1; for (let i = 0; i < 5; i++) s = s * 16807 % 2147483647; return () => (s = s * 16807 % 2147483647) / 2147483647; };
  const gauss = u => Math.sqrt(-2 * Math.log(u() || 1e-12)) * Math.cos(2 * Math.PI * u());
  const sum = a => a.reduce((x, y) => x + y, 0), mean = a => sum(a) / a.length, dot = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
  const variance = a => { const m = mean(a); return mean(a.map(v => (v - m) ** 2)); }, std = a => Math.sqrt(variance(a)), norm = a => Math.sqrt(dot(a, a));
  const sig = z => (z >= 0 ? 1 / (1 + Math.exp(-z)) : Math.exp(z) / (1 + Math.exp(z)));
  const softmax = z => { const m = Math.max(...z), e = z.map(v => Math.exp(v - m)), t = sum(e); return e.map(v => v / t); };
  /* Gaussian elimination with pivoting */
  function solve(A, b) {
    const n = b.length, M = A.map((r, i) => [...r, b[i]]);
    for (let i = 0; i < n; i++) { let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(M[r][i]) > Math.abs(M[p][i])) p = r; [M[i], M[p]] = [M[p], M[i]]; if (Math.abs(M[i][i]) < 1e-14) return null; for (let r = 0; r < n; r++) if (r !== i) { const f = M[r][i] / M[i][i]; for (let c = i; c <= n; c++) M[r][c] -= f * M[i][c]; } }
    return M.map((r, i) => r[n] / r[i]);
  }

  /* ---------- lines ---------- */
  function fitLine(p) { const mx = mean(p.map(q => q[0])), my = mean(p.map(q => q[1])), sxx = sum(p.map(q => (q[0] - mx) ** 2)), sxy = sum(p.map(q => (q[0] - mx) * (q[1] - my))); const w = sxx ? sxy / sxx : 0; return { w, b: my - w * mx, mx, my, sxx, sxy }; }
  const mse = (p, w, b) => mean(p.map(([x, y]) => (w * x + b - y) ** 2));
  const mseGrad = (p, w, b) => { const e = p.map(([x, y]) => w * x + b - y); return [2 * mean(e.map((v, i) => v * p[i][0])), 2 * mean(e)]; };
  function polyfit(p, deg, sc = x => x) { const n = deg + 1, F = p.map(([x]) => Array.from({ length: n }, (_, k) => sc(x) ** k)); const A = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => sum(F.map(r => r[i] * r[j])))), b = Array.from({ length: n }, (_, i) => sum(F.map((r, k) => r[i] * p[k][1]))); return solve(A, b); }
  const polyval = (c, x) => c.reduceRight((s, k) => s * x + k, 0);
  const bce = (p, w, b) => mean(p.map(([x, y]) => { const z = w * x + b; return Math.max(z, 0) - z * y + Math.log1p(Math.exp(-Math.abs(z))); }));
  const bceGrad = (p, w, b) => { const e = p.map(([x, y]) => sig(w * x + b) - y); return [mean(e.map((v, i) => v * p[i][0])), mean(e)]; };
  /* exact minimum of the (optionally ridge-penalised) logistic loss in one variable, by Newton's method */
  function fitLogistic(p, l2 = 0) { let w = 0, b = 0; for (let t = 0; t < 60; t++) { let [gw, gb] = bceGrad(p, w, b); gw += l2 * w; let a = l2, c = 0, d = 1e-12; p.forEach(([x]) => { const s = sig(w * x + b), v = s * (1 - s) / p.length; a += v * x * x; c += v * x; d += v; }); const D = a * d - c * c; if (Math.abs(D) < 1e-14) break; w -= (d * gw - c * gb) / D; b -= (a * gb - c * gw) / D; } return { w, b }; }

  /* ---------- features and penalties ---------- */
  const columns = X => X[0].map((_, j) => X.map(r => r[j]));
  const scaler = X => { const c = columns(X), m = c.map(mean), s = c.map(v => std(v) || 1); return { m, s, f: Y => Y.map(r => r.map((v, j) => (v - m[j]) / s[j])) }; };
  /* minimises 1/(2n)|y-Xw-b|^2 + l*(r|w|_1 + (1-r)/2 |w|_2^2), the objective of scikit-learn's ElasticNet, by coordinate descent */
  function elastic(X, y, l, r, steps = 2000) {
    const n = y.length, d = X[0].length, m = columns(X).map(mean), my = mean(y), Z = X.map(q => q.map((v, j) => v - m[j])), w = new Array(d).fill(0), res = y.map(v => v - my), nrm = columns(Z).map(c => dot(c, c) / n);
    for (let t = 0; t < steps; t++) { let big = 0; for (let j = 0; j < d; j++) { if (!nrm[j]) continue; let g = 0; for (let i = 0; i < n; i++) g += Z[i][j] * res[i]; g = g / n + nrm[j] * w[j]; const v = Math.sign(g) * Math.max(Math.abs(g) - l * r, 0) / (nrm[j] + l * (1 - r)), dv = v - w[j]; if (dv) { for (let i = 0; i < n; i++) res[i] -= dv * Z[i][j]; w[j] = v; big = Math.max(big, Math.abs(dv)); } } if (big < 1e-9) break; }
    return { w, b: my - dot(w, m) };
  }
  const linPred = (M, X) => X.map(r => dot(M.w, r) + M.b);

  /* ---------- scoring ---------- */
  function confusion(y, s, t = .5) { const c = { tp: 0, fp: 0, tn: 0, fn: 0 }; y.forEach((v, i) => { const p = s[i] >= t; c[v ? (p ? 'tp' : 'fn') : (p ? 'fp' : 'tn')]++; }); return c; }
  function rates({ tp, fp, tn, fn }) { const precision = tp + fp ? tp / (tp + fp) : 0, recall = tp + fn ? tp / (tp + fn) : 0; return { accuracy: (tp + tn) / (tp + tn + fp + fn), precision, recall, f1: precision + recall ? 2 * precision * recall / (precision + recall) : 0, fpr: fp + tn ? fp / (fp + tn) : 0 }; }
  function roc(y, s) { const P = sum(y), N = y.length - P, at = [...new Set(s)].sort((a, b) => b - a), pts = [[0, 0]]; at.forEach(t => { const c = confusion(y, s, t); pts.push([c.fp / N, c.tp / P]); }); return pts; }
  /* chance that a random positive scores above a random negative, ties count half */
  const auc = (y, s) => { let w = 0, n = 0; y.forEach((a, i) => { if (a) y.forEach((b, j) => { if (!b) { n++; w += s[i] > s[j] ? 1 : s[i] === s[j] ? .5 : 0; } }); }); return w / n; };

  /* ---------- neighbours ---------- */
  const DIST = { euclidean: (a, b) => Math.sqrt(sum(a.map((v, i) => (v - b[i]) ** 2))), manhattan: (a, b) => sum(a.map((v, i) => Math.abs(v - b[i]))), cosine: (a, b) => 1 - dot(a, b) / ((norm(a) * norm(b)) || 1) };
  const nearest = (X, q, k, d = 'euclidean') => X.map((x, i) => [DIST[d](x, q), i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, k);
  const knn = (X, y, q, k, d) => mean(nearest(X, q, k, d).map(n => y[n[1]]));

  /* ---------- naive Bayes on word counts ---------- */
  const tokens = t => (t.toLowerCase().match(/[a-z']+/g) || []);
  function bayes(docs, labels, alpha) {
    const vocab = [...new Set(docs.flatMap(tokens))].sort(), n = [0, 0], c = [{}, {}], total = [0, 0];
    docs.forEach((d, i) => { n[labels[i]]++; tokens(d).forEach(w => { c[labels[i]][w] = (c[labels[i]][w] || 0) + 1; total[labels[i]]++; }); });
    const p = (w, k) => ((c[k][w] || 0) + alpha) / (total[k] + alpha * vocab.length), prior = n.map(v => v / docs.length);
    return { vocab, c, total, prior, p, score(t) { const ws = tokens(t).filter(w => vocab.includes(w)), L = [0, 1].map(k => Math.log(prior[k]) + sum(ws.map(w => Math.log(p(w, k))))); const a = L[1], b = L[0]; return { ws, L, spam: a === -Infinity && b === -Infinity ? NaN : a === -Infinity ? 0 : b === -Infinity ? 1 : sig(a - b) }; } };
  }

  /* ---------- support vector machine: the dual, solved two multipliers at a time (Platt's SMO, most violating pair) ---------- */
  function svm(X, y01, C, kernel = 'linear', gamma = 1, steps = 20000) {
    const n = X.length, y = y01.map(v => (v ? 1 : -1)), k = kernel === 'linear' ? dot : (a, b) => Math.exp(-gamma * ((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2)), K = X.map(a => X.map(b => k(a, b))), a = new Array(n).fill(0), g = new Array(n).fill(-1);
    let up = 0, lo = 0, i, j, t = 0;
    for (; t < steps; t++) {
      up = -Infinity; lo = Infinity; i = j = -1;
      for (let q = 0; q < n; q++) { const v = -y[q] * g[q]; if ((y[q] > 0 ? a[q] < C - 1e-12 : a[q] > 1e-12) && v > up) { up = v; i = q; } if ((y[q] > 0 ? a[q] > 1e-12 : a[q] < C - 1e-12) && v < lo) { lo = v; j = q; } }
      if (i < 0 || j < 0 || up - lo < 1e-5) break;
      let d = (up - lo) / Math.max(K[i][i] + K[j][j] - 2 * K[i][j], 1e-12); d = Math.min(d, y[i] > 0 ? C - a[i] : a[i], y[j] > 0 ? a[j] : C - a[j]);
      a[i] += y[i] * d; a[j] -= y[j] * d; for (let q = 0; q < n; q++) g[q] += y[q] * d * (K[q][i] - K[q][j]);
    }
    const b = (up + lo) / 2, sv = a.map((v, q) => (v > 1e-7 ? q : -1)).filter(q => q >= 0), f = x => { let s = b; for (const q of sv) s += a[q] * y[q] * k(X[q], x); return s; };
    const w = kernel === 'linear' ? [0, 1].map(c => sum(sv.map(q => a[q] * y[q] * X[q][c]))) : null;
    return { a, b, sv, f, w, steps: t };
  }

  /* ---------- trees on two or more features; rows are [x1, x2, ..., label] ---------- */
  const IMP = { gini: ([a, b]) => { const n = a + b; return n ? 1 - (a / n) ** 2 - (b / n) ** 2 : 0; }, entropy: ([a, b]) => { const n = a + b; return n ? -[a, b].filter(Boolean).reduce((s, v) => s + v / n * Math.log2(v / n), 0) : 0; } };
  const count = rows => { const c = [0, 0]; rows.forEach(r => c[r[r.length - 1]]++); return c; };
  const splitImp = (rows, f, t, crit) => { const L = count(rows.filter(r => r[f] <= t)), Rr = count(rows.filter(r => r[f] > t)), l = L[0] + L[1], q = Rr[0] + Rr[1]; return (l * IMP[crit](L) + q * IMP[crit](Rr)) / (l + q); };
  function bestSplit(rows, crit, minLeaf = 1) {
    let best = null; const d = rows[0].length - 1, all = count(rows), n = rows.length;
    for (let f = 0; f < d; f++) { const s = [...rows].sort((a, b) => a[f] - b[f]), L = [0, 0]; for (let i = 0; i < n - 1; i++) { L[s[i][d]]++; if (s[i][f] === s[i + 1][f] || i + 1 < minLeaf || n - i - 1 < minLeaf) continue; const v = ((i + 1) * IMP[crit](L) + (n - i - 1) * IMP[crit]([all[0] - L[0], all[1] - L[1]])) / n; if (!best || v < best.v - 1e-12) best = { f, t: (s[i][f] + s[i + 1][f]) / 2, v }; } }
    return best;
  }
  function tree(rows, { crit = 'gini', depth = 99, minLeaf = 1 } = {}, d = 0) {
    const c = count(rows), node = { c, n: rows.length, imp: IMP[crit](c), v: c[1] > c[0] ? 1 : 0, d };
    if (d >= depth || !c[0] || !c[1]) return node; const s = bestSplit(rows, crit, minLeaf); if (!s) return node;
    return { ...node, f: s.f, t: s.t, gain: node.imp - s.v, L: tree(rows.filter(r => r[s.f] <= s.t), { crit, depth, minLeaf }, d + 1), R: tree(rows.filter(r => r[s.f] > s.t), { crit, depth, minLeaf }, d + 1) };
  }
  const treeAt = (t, x) => { while (t.L) t = x[t.f] <= t.t ? t.L : t.R; return t; };
  const leaves = t => (t.L ? leaves(t.L) + leaves(t.R) : 1);
  const treeErr = (t, rows) => rows.filter(r => treeAt(t, r).v !== r[r.length - 1]).length;

  /* regression tree on one input, for boosting: p = [[x, target]] */
  function regTree(p, depth) {
    const v = mean(p.map(q => q[1])); if (!depth || p.length < 2) return { v };
    const s = [...p].sort((a, b) => a[0] - b[0]), T = sum(s.map(q => q[1])); let L = 0, best = null;
    for (let i = 0; i < s.length - 1; i++) { L += s[i][1]; if (s[i][0] === s[i + 1][0]) continue; const g = L * L / (i + 1) + (T - L) ** 2 / (s.length - i - 1); if (!best || g > best.g + 1e-12) best = { g, i, t: (s[i][0] + s[i + 1][0]) / 2 }; }
    return best ? { v, t: best.t, L: regTree(s.slice(0, best.i + 1), depth - 1), R: regTree(s.slice(best.i + 1), depth - 1) } : { v };
  }
  const regAt = (t, x) => { while (t.L) t = x <= t.t ? t.L : t.R; return t.v; };
  const boost = (p, lr, depth) => { const base = mean(p.map(q => q[1])), trees = [], at = x => base + lr * sum(trees.map(t => regAt(t, x))); return { base, trees, at, residual: () => p.map(([x, y]) => [x, y - at(x)]), add() { trees.push(regTree(p.map(([x, y]) => [x, y - at(x)]), depth)); }, err: q => mean(q.map(([x, y]) => (y - at(x)) ** 2)) }; };

  /* ---------- clusters ---------- */
  const d2 = (a, b) => sum(a.map((v, i) => (v - b[i]) ** 2));
  const assign = (X, C) => X.map(x => { let b = 0; C.forEach((c, i) => { if (d2(x, c) < d2(x, C[b]) - 1e-12) b = i; }); return b; });
  const centres = (X, a, C) => C.map((c, k) => { const m = X.filter((_, i) => a[i] === k); return m.length ? c.map((_, j) => mean(m.map(x => x[j]))) : c; });
  const inertia = (X, a, C) => sum(X.map((x, i) => d2(x, C[a[i]])));
  function kmeans(X, C) { let a = assign(X, C); for (let t = 0; t < 100; t++) { C = centres(X, a, C); const b = assign(X, C); if (b.every((v, i) => v === a[i])) break; a = b; } return { a, C, inertia: inertia(X, a, C) }; }
  /* k-means++ starts, best of several */
  function kbest(X, k, seed = 3, tries = 12) { const u = rng(seed); let best = null; for (let t = 0; t < tries; t++) { const C = [X[Math.floor(u() * X.length)]]; while (C.length < k) { const w = X.map(x => Math.min(...C.map(c => d2(x, c)))), T = sum(w); let r = u() * T, i = 0; while (i < X.length - 1 && (r -= w[i]) > 0) i++; C.push(X[i]); } const m = kmeans(X, C); if (!best || m.inertia < best.inertia) best = m; } return best; }
  function silhouette(X, a) { const ks = [...new Set(a)]; if (ks.length < 2) return 0; return mean(X.map((x, i) => { const av = k => { const m = X.filter((_, j) => a[j] === k && j !== i); return m.length ? mean(m.map(q => Math.sqrt(d2(x, q)))) : null; }, s = av(a[i]); if (s === null) return 0; const o = Math.min(...ks.filter(k => k !== a[i]).map(av)); return (o - s) / Math.max(o, s); })); }
  /* -1 is noise */
  function dbscan(X, eps, min) { const a = X.map(() => -2), near = X.map(x => X.map((q, j) => (d2(x, q) <= eps * eps ? j : -1)).filter(j => j >= 0)); let k = -1; X.forEach((_, i) => { if (a[i] !== -2) return; if (near[i].length < min) { a[i] = -1; return; } k++; a[i] = k; const q = [...near[i]]; while (q.length) { const j = q.pop(); if (a[j] === -1) a[j] = k; if (a[j] !== -2) continue; a[j] = k; if (near[j].length >= min) q.push(...near[j]); } }); return { a, core: near.map(n => n.length >= min) }; }
  function hier(X, k, link = 'single') { let G = X.map((_, i) => [i]); const D = X.map(x => X.map(q => Math.sqrt(d2(x, q)))), gap = (p, q) => { const v = p.flatMap(i => q.map(j => D[i][j])); return link === 'single' ? Math.min(...v) : link === 'complete' ? Math.max(...v) : mean(v); }; const merges = []; while (G.length > k) { let b = [Infinity, 0, 0]; for (let i = 0; i < G.length; i++) for (let j = i + 1; j < G.length; j++) { const v = gap(G[i], G[j]); if (v < b[0]) b = [v, i, j]; } merges.push(b[0]); G[b[1]] = G[b[1]].concat(G[b[2]]); G.splice(b[2], 1); } const a = []; G.forEach((g, i) => g.forEach(j => { a[j] = i; })); return { a, merges }; }

  /* ---------- principal components of two columns, exact ---------- */
  function pca2(X) { const m = columns(X).map(mean), Z = X.map(r => [r[0] - m[0], r[1] - m[1]]), n = X.length - 1, a = sum(Z.map(z => z[0] ** 2)) / n, c = sum(Z.map(z => z[1] ** 2)) / n, b = sum(Z.map(z => z[0] * z[1])) / n; const h = Math.sqrt(((a - c) / 2) ** 2 + b * b), l1 = (a + c) / 2 + h, l2 = (a + c) / 2 - h, th = .5 * Math.atan2(2 * b, a - c); return { m, cov: [[a, b], [b, c]], l1, l2, th, v1: [Math.cos(th), Math.sin(th)] }; }
  /* ---------- isolation forest ---------- */
  const EULER = 0.5772156649, cN = n => (n > 2 ? 2 * (Math.log(n - 1) + EULER) - 2 * (n - 1) / n : n === 2 ? 1 : 0);
  function isoTree(X, u, lim, d = 0) { if (d >= lim || X.length < 2) return { n: X.length, d }; const f = u() < .5 ? 0 : 1, v = X.map(r => r[f]), a = Math.min(...v), b = Math.max(...v); if (a === b) return { n: X.length, d }; const t = a + u() * (b - a); return { f, t, d, n: X.length, L: isoTree(X.filter(r => r[f] < t), u, lim, d + 1), R: isoTree(X.filter(r => r[f] >= t), u, lim, d + 1) }; }
  function isoForest(X, trees, seed, size = 64) { const u = rng(seed), m = Math.min(size, X.length), T = Array.from({ length: trees }, () => { const p = [...X]; for (let i = p.length - 1; i > 0; i--) { const j = Math.floor(u() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } return isoTree(p.slice(0, m), u, Math.ceil(Math.log2(m))); }); const path = (t, x) => { while (t.L) t = x[t.f] < t.t ? t.L : t.R; return t.d + cN(t.n); }; const depth = x => mean(T.map(t => path(t, x))); return { depth, score: x => 2 ** (-depth(x) / cN(m)), c: cN(m), path, T }; }

  /* ---------- the perceptron: rows [x1, x2, label] ---------- */
  const percStep = (w, r, lr) => { const z = w[0] * r[0] + w[1] * r[1] + w[2], p = z >= 0 ? 1 : 0, e = r[2] - p; return { z, p, e, w: [w[0] + lr * e * r[0], w[1] + lr * e * r[1], w[2] + lr * e] }; };

  /* ---------- activation functions with their exact slopes ---------- */
  const erf = x => { const s = Math.sign(x), a = Math.abs(x); if (a > 6) return s; let t = a, v = a; if (a < 3) { for (let n = 1; n < 120; n++) { t *= -a * a / n; const q = t / (2 * n + 1); v += q; if (Math.abs(q) < 1e-17) break; } return s * v * 2 / Math.sqrt(Math.PI); } let f = 0; for (let k = 60; k > 0; k--) f = k / 2 / (a + f); return s * (1 - Math.exp(-a * a) / Math.sqrt(Math.PI) / (a + f)); };
  const phi = z => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI), Phi = z => .5 * (1 + erf(z / Math.SQRT2)), sp = z => (z > 30 ? z : Math.log1p(Math.exp(z)));
  const SA = 1.6732632423543772, SL = 1.0507009873554805;
  const ACT = {
    step: { f: z => (z >= 0 ? 1 : 0), d: () => 0 }, linear: { f: z => z, d: () => 1 },
    sigmoid: { f: sig, d: z => sig(z) * (1 - sig(z)) }, tanh: { f: Math.tanh, d: z => 1 - Math.tanh(z) ** 2 },
    relu: { f: z => Math.max(0, z), d: z => (z > 0 ? 1 : 0) }, leaky: { f: (z, a = .1) => (z > 0 ? z : a * z), d: (z, a = .1) => (z > 0 ? 1 : a) },
    elu: { f: z => (z > 0 ? z : Math.exp(z) - 1), d: z => (z > 0 ? 1 : Math.exp(z)) }, selu: { f: z => SL * (z > 0 ? z : SA * (Math.exp(z) - 1)), d: z => SL * (z > 0 ? 1 : SA * Math.exp(z)) },
    softplus: { f: sp, d: sig }, gelu: { f: z => z * Phi(z), d: z => Phi(z) + z * phi(z) },
    silu: { f: z => z * sig(z), d: z => sig(z) + z * sig(z) * (1 - sig(z)) }, mish: { f: z => z * Math.tanh(sp(z)), d: z => { const t = Math.tanh(sp(z)); return t + z * (1 - t * t) * sig(z); } }
  };

  /* ---------- optimisers: one state per run, one call per step ---------- */
  const OPT = {
    sgd: lr => (w, g) => w.map((v, i) => v - lr * g[i]),
    momentum: (lr, m = .9) => { let v = null; return (w, g) => { v = g.map((q, i) => m * (v ? v[i] : 0) + q); return w.map((x, i) => x - lr * v[i]); }; },
    rmsprop: (lr, b = .9, e = 1e-8) => { let s = null; return (w, g) => { s = g.map((q, i) => b * (s ? s[i] : 0) + (1 - b) * q * q); return w.map((x, i) => x - lr * g[i] / (Math.sqrt(s[i]) + e)); }; },
    adam: (lr, b1 = .9, b2 = .999, e = 1e-8, wd = 0) => { let m = null, s = null, t = 0; return (w, g) => { t++; m = g.map((q, i) => b1 * (m ? m[i] : 0) + (1 - b1) * q); s = g.map((q, i) => b2 * (s ? s[i] : 0) + (1 - b2) * q * q); return w.map((x, i) => x - lr * wd * x - lr * (m[i] / (1 - b1 ** t)) / (Math.sqrt(s[i] / (1 - b2 ** t)) + e)); }; },
    adamw: (lr, wd = .1) => OPT.adam(lr, .9, .999, 1e-8, wd)
  };
  return { rng, gauss, sum, mean, dot, variance, std, norm, sig, softmax, solve, fitLine, mse, mseGrad, polyfit, polyval, bce, bceGrad, fitLogistic, columns, scaler, elastic, linPred, confusion, rates, roc, auc, DIST, nearest, knn, tokens, bayes, svm, IMP, count, splitImp, bestSplit, tree, treeAt, leaves, treeErr, regTree, regAt, boost, assign, centres, inertia, kmeans, kbest, silhouette, dbscan, hier, pca2, cN, isoForest, percStep, erf, ACT, OPT };
})();
