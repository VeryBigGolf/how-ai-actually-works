const test = require('node:test'), assert = require('node:assert');
const { load, plain } = require('./load.js');
const { CNN } = load(['cnn-weights.js', 'cnn-model.js'], ['CNN']);
const same = (a, b, e = 1e-5) => { const p = plain(a).flat(9), q = b.flat(9); assert.equal(p.length, q.length); p.forEach((v, i) => assert.ok(Math.abs(v - q[i]) < e, `${v} is not ${q[i]} at ${i}`)); };
const cases = require('./reference/cnn.json');

test('one filter over a small drawing, by hand', () => {
  /* top left: 1 + 1 + 1. One step right the ink meets two weights of -1. */
  assert.deepEqual(plain(CNN.conv(CNN.HAND.X, CNN.HAND.K, 0)), [[3, -2], [-2, 3]]);
});
test('feature maps, scores and chances match PyTorch', () => {
  for (const c of cases) { const r = CNN.run(c.x); same(r.maps, c.maps); same(r.scores, c.scores); same(r.p, c.p); same(CNN.dense(c.x).scores, c.dense); }
});
test('the slope of the loss for every filter weight matches PyTorch', () => {
  for (const c of cases) { const g = CNN.grad(c.x, c.y); same(g.delta, c.delta); same(g.dK, c.dK); }
});
test('moving the drawing moves the map', () => {
  const X = CNN.shape('plus', 1, 2, 5), a = CNN.run(X).maps[0], b = CNN.run(CNN.shift(X, 1, 0)).maps[0];
  for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) assert.equal(b[i][j + 1], a[i][j]);
});
test('shift drops what leaves the edge and fills with empty squares', () => {
  const X = CNN.shape('box', 5, 0, 3), Y = plain(CNN.shift(X, 1, 0)); assert.equal(Y.flat().reduce((a, b) => a + b), 5); assert.deepEqual(Y.map(r => r[0]), [0, 0, 0, 0, 0, 0, 0, 0]);
});
test('the small CNN knows every shape in every place, the ordinary network does not', () => {
  const s = plain(CNN.everywhere()); assert.equal(s.cnn, s.n); assert.ok(s.dense < s.n / 2); assert.equal(s.n, 181);
});
test('the drawing used in the lesson fools the ordinary network after one step sideways', () => {
  const X = CNN.START(); assert.equal(CNN.dense(X).best, 0); assert.notEqual(CNN.dense(CNN.shift(X, 1, 0)).best, 0); assert.equal(CNN.run(CNN.shift(X, 1, 0)).best, 0);
});
test('empty and full drawings give finite answers', () => {
  for (const v of [0, 1]) { const r = CNN.run(Array.from({ length: 8 }, () => Array(8).fill(v))); assert.ok(r.p.every(Number.isFinite)); assert.ok(Math.abs(r.p.reduce((a, b) => a + b) - 1) < 1e-12); }
});
