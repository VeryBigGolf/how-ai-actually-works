/* A small fully connected network with exact gradients. No page code. Rows are samples, W[l] is [inputs × neurons].
   The last layer has one neuron with a sigmoid, and the loss is cross-entropy. Checked in tests/net.test.js by finite differences. */
const NET = (() => {
  const { rng, gauss, sig, ACT } = ML;
  const mul = (A, B) => A.map(r => B[0].map((_, j) => { let s = 0; for (let k = 0; k < r.length; k++) s += r[k] * B[k][j]; return s; }));
  const T = A => A[0].map((_, j) => A.map(r => r[j]));
  function make(sizes, act = 'tanh', seed = 1, gain = null) {
    const u = rng(seed * 97 + 5), W = [], b = []; for (let l = 1; l < sizes.length; l++) { const g = gain == null ? (act === 'relu' ? Math.SQRT2 : 1) * 1.2 : gain; W.push(Array.from({ length: sizes[l - 1] }, () => Array.from({ length: sizes[l] }, () => g * gauss(u) / Math.sqrt(sizes[l - 1])))); b.push(Array.from({ length: sizes[l] }, () => (gain == null ? (u() - .5) * .6 : 0))); }
    return { sizes, act, W, b };
  }
  function forward(N, X) { const A = [X], Z = [], L = N.W.length; N.W.forEach((W, l) => { const z = mul(A[l], W).map(r => r.map((v, j) => v + N.b[l][j])); Z.push(z); const f = l === L - 1 ? sig : ACT[N.act].f; A.push(z.map(r => r.map(v => f(v)))); }); return { A, Z }; }
  const lossZ = (z, y) => ML.mean(z.map((r, i) => Math.max(r[0], 0) - r[0] * y[i] + Math.log1p(Math.exp(-Math.abs(r[0])))));
  const loss = (N, X, y) => lossZ(forward(N, X).Z.at(-1), y);
  /* D[l] is the slope of the loss for each raw sum of layer l */
  function grads(N, X, y) {
    const { A, Z } = forward(N, X), L = N.W.length, n = X.length, gW = [], gb = [], Ds = []; let D = A[L].map((r, i) => [(r[0] - y[i]) / n]);
    for (let l = L - 1; l >= 0; l--) { Ds[l] = D; gW[l] = mul(T(A[l]), D); gb[l] = D[0].map((_, j) => ML.sum(D.map(r => r[j]))); if (l) D = mul(D, T(N.W[l])).map((r, i) => r.map((v, j) => v * ACT[N.act].d(Z[l - 1][i][j]))); }
    return { gW, gb, A, Z, D: Ds };
  }
  function step(N, X, y, lr) { const g = grads(N, X, y); N.W = N.W.map((W, l) => W.map((r, i) => r.map((v, j) => v - lr * g.gW[l][i][j]))); N.b = N.b.map((b, l) => b.map((v, j) => v - lr * g.gb[l][j])); return g; }
  const right = (N, X, y) => forward(N, X).A.at(-1).filter((r, i) => (r[0] > .5) === !!y[i]).length / X.length;
  const at = (N, x) => { let a = x; const L = N.W.length; for (let l = 0; l < L; l++) { const W = N.W[l], b = N.b[l], o = []; for (let j = 0; j < b.length; j++) { let s = b[j]; for (let k = 0; k < a.length; k++) s += a[k] * W[k][j]; o.push(l === L - 1 ? sig(s) : ACT[N.act].f(s)); } a = o; } return a[0]; };
  const params = s => { let n = 0; for (let l = 1; l < s.length; l++) n += (s[l - 1] + 1) * s[l]; return n; };
  return { mul, T, make, forward, loss, grads, step, right, at, params };
})();
