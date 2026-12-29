/* The small network's gradients against slopes measured by nudging every weight. */
const test = require('node:test'), assert = require('node:assert'), { load } = require('./load.js');
const { NET } = load(['ml.js', 'net.js'], ['NET']);
const X = [[.3, -.8], [1.1, .4], [-.6, -.2], [-.9, .7]], y = [1, 0, 0, 1];
for (const act of ['tanh', 'sigmoid', 'relu', 'gelu', 'linear']) test(`gradients of a 2-4-3-1 network, ${act}`, () => {
  const N = NET.make([2, 4, 3, 1], act, 3), g = NET.grads(N, X, y), e = 1e-6;
  N.W.forEach((W, l) => W.forEach((r, i) => r.forEach((v, j) => { r[j] = v + e; const a = NET.loss(N, X, y); r[j] = v - e; const b = NET.loss(N, X, y); r[j] = v; assert.ok(Math.abs((a - b) / 2 / e - g.gW[l][i][j]) < 1e-7); })));
  N.b.forEach((b, l) => b.forEach((v, j) => { b[j] = v + e; const p = NET.loss(N, X, y); b[j] = v - e; const q = NET.loss(N, X, y); b[j] = v; assert.ok(Math.abs((p - q) / 2 / e - g.gb[l][j]) < 1e-7); }));
});
test('one row at a time gives the same answer, and parameters are counted right', () => { const N = NET.make([2, 5, 1], 'silu', 2), A = NET.forward(N, X).A.at(-1); X.forEach((x, i) => assert.ok(Math.abs(NET.at(N, x) - A[i][0]) < 1e-12)); assert.equal(NET.params([2, 5, 1]), 21); });
