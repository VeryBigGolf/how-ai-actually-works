const test = require('node:test'), assert = require('node:assert');
const { load, plain } = require('./load.js');
const { FOREST } = load(['forest-model.js'], ['FOREST']);
const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${a} is not ${b}`);

test('the mix (Gini) of a group, by hand', () => {
  near(FOREST.gini([1, 3]), 0.375); near(FOREST.gini([2, 1]), 4 / 9); near(FOREST.gini([0, 4]), 0); near(FOREST.gini([0, 0]), 0);
});
test('of the two splits in the worked example, the cleaner one is found', () => {
  const s = FOREST.SIX;
  near(FOREST.splitScore(s, 0, FOREST.SPLIT_A), 0.25); near(FOREST.splitScore(s, 1, FOREST.SPLIT_B), 4 / 9);
  const b = FOREST.bestSplit(s, [0, 1]); assert.equal(b.f, 0); near(b.score, 0.25);
});
test('three small trees in the worked example vote two to one', () => {
  const v = FOREST.THREE().map(t => FOREST.predict(t.tree, ...FOREST.NEWDOT));
  assert.equal(v.length, 3); assert.ok([1, 2].includes(v.reduce((a, b) => a + b)));
});
test('a full tree makes no mistake on the dots it was grown from', () => {
  for (let s = 1; s < 9; s++) { const d = FOREST.data(60, FOREST.rng(s)); assert.equal(FOREST.mistakes([FOREST.grow(d, {})], d), 0); }
});
test('identical dots with different colours stop the splitting', () => {
  const t = FOREST.grow([[1, 1, 0], [1, 1, 1], [1, 1, 1]], {}); assert.equal(FOREST.predict(t, 1, 1), 1);
});
test('a random sample has the same size and lists the dots it left out', () => {
  const d = FOREST.data(50, FOREST.rng(3)), s = FOREST.sample(d, FOREST.rng(4));
  assert.equal(s.rows.length, 50); assert.equal(s.out.length, d.filter(r => !s.rows.includes(r)).length); assert.ok(s.out.length > 8 && s.out.length < 30);
});
test('the same seed gives the same forest', () => {
  const go = () => { const r = FOREST.rng(7), d = FOREST.data(40, r); return plain(FOREST.grow(FOREST.sample(d, r).rows, { rnd: r, feats: 1 })); };
  assert.deepEqual(go(), go());
});
test('scikit-learn grows the same tree', () => {
  for (const c of require('./reference/forest.json')) {
    const t = FOREST.grow(c.rows, { depth: c.depth });
    assert.equal(t.f, c.f); near(t.t, c.t, 1e-9); near(t.score, c.score, 1e-9);
    assert.deepEqual(plain(c.ask.map(p => FOREST.predict(t, ...p))), c.says);
  }
});
test('the vote beats the average single tree nearly every time', () => {
  let wins = 0;
  for (let s = 1; s <= 30; s++) {
    const r = FOREST.rng(s * 97), d = FOREST.data(60, r), fresh = FOREST.data(200, r);
    const trees = Array.from({ length: 50 }, () => FOREST.grow(FOREST.sample(d, r).rows, { rnd: r, feats: 1 }));
    const one = trees.reduce((a, t) => a + FOREST.mistakes([t], fresh), 0) / 50;
    if (FOREST.mistakes(trees, fresh) < one) wins++;
  }
  assert.ok(wins >= 27, `only ${wins} of 30`);
});
test('a majority of separate voters, by hand', () => {
  near(FOREST.majority(1, .7), .7); near(FOREST.majority(3, .7), .784); near(FOREST.majority(5, .7), .83692); near(FOREST.majority(3, .4), .352);
});
test('two more voters add exactly what the proof says', () => {
  /* m = 2, p = 0.7: C(5,2) (0.21)^3 (0.4) = 0.0370440 */
  near(FOREST.majority(7, .7) - FOREST.majority(5, .7), .037044);
});
test('the variance formula agrees with the measured spread of the vote', () => {
  for (const B of [3, 8]) { const v = FOREST.spread(B, 12); near(v.cov + (v.one - v.cov) / B, v.avg, 1e-9); assert.ok(v.avg < v.one && v.cov > 0); }
});
