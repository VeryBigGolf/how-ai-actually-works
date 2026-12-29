const test = require('node:test'), assert = require('node:assert');
const { load, plain } = require('./load.js');
const { RAG } = load(['rag-model.js'], ['RAG']);
const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${a} is not ${b}`);
const ref = () => require('./reference/rag.json');

test('angles in the worked example, by hand', () => {
  near(RAG.cosine([1, 1], [2, 1]), 3 / Math.sqrt(10)); near(RAG.cosine([1, 1], [0, 3]), Math.SQRT1_2); near(RAG.cosine([0, 0], [1, 2]), 0);
});
test('the word counts of the worked example are the real counts', () => {
  const count = t => ['library', 'lunch'].map(w => (t.toLowerCase().match(new RegExp(w, 'g')) || []).length), h = RAG.HAND;
  assert.deepEqual([count(h.Q), count(h.A), count(h.B)], plain([h.q, h.a, h.b]));
});
test('words, weights and page vectors match scikit-learn', () => {
  const m = RAG.model, r = ref(); assert.deepEqual(plain(m.words), r.words);
  r.idf.forEach((v, i) => near(m.idf[i], v)); r.P.flat().forEach((v, i) => near(m.P.flat()[i], v));
});
test('every score matches scikit-learn, also for odd questions', () => {
  for (const c of ref().cases) { const s = RAG.search(c.q); assert.equal(s.length, 6); s.forEach(h => near(h.score, c.scores[h.i])); for (let i = 1; i < 6; i++) assert.ok(s[i - 1].score >= s[i].score); }
});
test('each offered question finds its page, except the one that uses other words', () => {
  const best = RAG.ASK.map(q => RAG.search(q)[0]); assert.deepEqual(plain(best.slice(0, 2).map(h => RAG.PAGES[h.i][0])), ['Library', 'Homework']); assert.equal(best[2].score, 0);
});
test('empty and unknown questions score zero, never NaN', () => {
  for (const q of ['', '   ', '?!', 'the of and', 'qwerty']) assert.ok(RAG.search(q).every(h => h.score === 0));
});
test('the prompt holds only pages that match, and the question as typed', () => {
  const p = RAG.prompt('When does the library open?', true); assert.match(p, /8 am to 4 pm/); assert.doesNotMatch(p, /Bikes/); assert.match(p, /Question: When does the library open\?$/);
  assert.doesNotMatch(RAG.prompt('When does the library open?', false), /8 am/); assert.match(RAG.prompt('phone', true), /no page found/);
});
