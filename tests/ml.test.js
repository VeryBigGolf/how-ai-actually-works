/* The lessons' maths against scikit-learn's answers on the same data (reference/ml.py). */
const test = require('node:test'), assert = require('node:assert'), { load, plain } = require('./load.js');
const { ML } = load(['ml.js'], ['ML']), D = require('./reference/ml.json');
const near = (a, b, e, m) => { a = plain([a].flat(9)); b = [b].flat(9); assert.equal(a.length, b.length); a.forEach((v, i) => assert.ok(Math.abs(v - b[i]) < e, `${m || ''} ${i}: ${v} is not ${b[i]}`)); };
const rows = D.X.map((x, i) => [...x, D.y[i]]), same = (a, b) => { const m = {}, w = {}; return a.every((v, i) => (m[v] ??= b[i]) === b[i] && (w[b[i]] ??= v) === v); };
test('line and logistic curve', () => { const l = ML.fitLine(D.x1.map((x, i) => [x, D.y1[i]])); near([l.w, l.b], D.line, 1e-9); const g = ML.fitLogistic(rows.map(r => [r[0], r[2]]), .05); near([g.w, g.b], D.logit, 1e-4); });
test('L1, elastic net and near-L2 weights', () => [[.1, 1], [.5, .5], [.3, .05]].forEach(([a, l], i) => { const m = ML.elastic(D.F, D.t, a, l); near([...m.w, m.b], D.elastic[i], 1e-5); }));
test('support vector machine', () => D.svm.forEach(s => { const m = ML.svm(D.X, D.y, s.C, s.k, 1); near(D.Q.map(q => m.f(q)), s.f, 2e-3, s.k); assert.deepEqual(plain(m.sv), s.sv); }));
test('trees', () => near(['gini', 'entropy'].flatMap(crit => [1, 2, 3].map(depth => 1 - ML.treeErr(ML.tree(rows, { crit, depth }), rows) / 40)), D.tree, 1e-9));
test('boosting', () => { const b = ML.boost(D.x1.map((x, i) => [x, D.y1[i]]), .3, 2); for (let i = 0; i < 20; i++) b.add(); near(D.x1.map(b.at), D.boost, 1e-6); });
test('naive Bayes', () => [1, .1].forEach((a, i) => { const m = ML.bayes(D.docs, D.lab, a); near(D.ask.map(q => m.score(q).spam), D.nb[i], 1e-9); }));
test('nearest neighbours', () => ['euclidean', 'manhattan', 'cosine'].forEach((k, i) => near(D.Q.map(q => ML.knn(D.X, D.y, q, 5, k)), D.knn[i], 1e-9, k)));
test('clusters', () => { const k = ML.kbest(D.B, 3); near(k.inertia, D.inertia, 1e-6); near(ML.silhouette(D.B, k.a), D.sil, 1e-9); assert.ok(same(plain(ML.dbscan(D.B, .45, 4).a), D.dbscan)); assert.ok(same(plain(ML.hier(D.B, 3, 'average').a), D.hier)); });
test('principal components', () => { const p = ML.pca2(D.X); near([p.l1, p.l2, ...p.v1.map(Math.abs)], D.pca, 1e-9); });
test('precision, recall, F1 and AUC', () => { const r = ML.rates(ML.confusion(D.y, D.s)); near([r.precision, r.recall, r.f1], D.prf, 1e-9); near(ML.auc(D.y, D.s), D.auc, 1e-9); const p = ML.roc(D.y, D.s); near(p.slice(1).reduce((a, q, i) => a + (q[0] - p[i][0]) * (q[1] + p[i][1]) / 2, 0), D.auc, 1e-9, 'area'); });
test('erf', () => near(D.erf.map((_, i) => ML.erf(-6 + i * .5)), D.erf, 1e-12));
test('every activation slope matches a small nudge', () => Object.entries(ML.ACT).forEach(([k, a]) => { if (k !== 'step') for (let z = -4.05; z < 5; z += .3) near(a.d(z), (a.f(z + 1e-5) - a.f(z - 1e-5)) / 2e-5, 1e-6, `${k} at ${z.toFixed(2)}`); }));
