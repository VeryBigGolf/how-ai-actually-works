/* The maths is in forest-model.js, tested against scikit-learn. */
{
  const F = FOREST, SEED = 4, N = 60, FRESH = 100;
  const start = () => { const rnd = F.rng(SEED), data = F.data(N, rnd), fresh = F.data(FRESH, rnd); return { rnd, data, fresh, trees: [], out: [], hist: [], left: [], one: [] }; };
  let s = start(), feats = 1, view = 'vote';
  function addTree(o, f = 1) { const p = F.sample(o.data, o.rnd); o.trees.push(F.grow(p.rows, { rnd: o.rnd, feats: f })); o.out.push(new Set(p.out)); o.left.push(p.out.length); o.hist.push(F.mistakes(o.trees, o.fresh)); o.one.push(F.mistakes([o.trees.at(-1)], o.fresh)); }
  const single = o => ML.mean(o.one);
  function oob(o) { let bad = 0, n = 0; o.data.forEach(r => { const T = o.trees.filter((_, i) => o.out[i].has(r)); if (!T.length) return; n++; bad += F.vote(T, r[0], r[1]) !== r[2]; }); return n ? bad / n : NaN; }
  const P = Plot({ w: 500, h: 380, x: [0, 10], y: [0, 7], xl: 'Measurement 1', yl: 'Measurement 2' });
  const paint = (P_, trees, rows) => P_.draw(rows.map(r => (trees.length && F.vote(trees, r[0], r[1]) !== r[2] ? ring(P_.X(r[0]), P_.Y(r[1]), 9) : '') + mark(P_.X(r[0]), P_.Y(r[1]), r[2], 5)).join(''), '', trees.length ? region(P_, (x, y) => F.vote(trees, x, y) - .5, 4) : '');
  const S6 = F.SIX, three = F.THREE(), votes = three.map(t => F.predict(t.tree, ...F.NEWDOT)), yes = ML.sum(votes);
  const mine = () => { if (s.trees.length > 2) return { o: s, n: s.trees.length, note: `Your forest has ${s.trees.length} trees.` }; const d = { ...start(), rnd: F.rng(99) }; for (let i = 0; i < 13; i++) addTree(d); return { o: d, n: 13, note: 'This uses 13 trees. Add three or more in the lab to see your own.' }; };
  const DATA = `from sklearn.datasets import make_moons
from sklearn.model_selection import train_test_split

# 500 dots in two colours, with some noise
X, y = make_moons(n_samples=500, noise=0.35, random_state=0)
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.3, random_state=0)`;
  const B2 = Plot({ w: 520, h: 230, x: [1, 101], y: [0, .3], xl: 'Trees', yl: 'Wobble (variance)', nx: 5, ny: 3 });
  lesson('random-forest', {
    lede: 'One deep tree is clever and unreliable. A hundred of them, each a little different, are clever and calm.', needs: ['decision-trees'],
    why: { h: 'The tree changes its mind too easily', html: `
<p>Give a deep decision tree sixty dots, and it learns them perfectly. Then swap a few dots for others from the same source, and it draws a completely different map. It is not wrong on average. It is <em>nervous</em>: high variance, in the words of lesson 4.</p>
<div class="pair"><div><p class="cap"><b>${N} dots it learned from</b></p><svg id="l13-a" class="plot" viewBox="0 0 400 310" role="img" aria-label="A deep tree on its own training dots"></svg><p class="small" id="l13-at"></p></div><div><p class="cap"><b>${FRESH} new dots</b></p><svg id="l13-b" class="plot" viewBox="0 0 400 310" role="img" aria-label="The same tree on new dots"></svg><p class="small" id="l13-bt"></p></div></div>
<p>When one nervous adviser is not enough, ask many and count votes. It only helps if they do not all make the same mistake.</p>
${guessBox('What will cut the mistakes on new dots?', ['One tree with more questions', 'Many different trees that vote', 'The same tree, copied a hundred times'], 1, 'Copies all make the same mistakes, so their vote is the same as one tree. The trees must differ. In the lab each one gets a different sample and random questions.')}` },
    build: { h: 'Make the trees disagree, then let them vote', html: R`
<h3>First trick: everyone gets a different sample</h3>
<p>We only have one data set. So make new ones out of it. Draw 60 times from the 60 dots, putting each dot back after drawing it. Some dots come up twice or three times, and some never. That is a <b>bootstrap</b> sample. Each tree learns from its own. Averaging models built this way is called <b>bagging</b>, short for bootstrap aggregating.</p>
<h3>Second trick: limit the questions</h3>
<p>If one column is very strong, every tree asks about it first and the trees look alike again. So at each split a tree may only choose from a few randomly picked columns. Each single tree gets a bit worse. The <em>vote</em> gets better, because the mistakes stop lining up.</p>
<h3>A free exam</h3>
<p>Each tree missed about 37% of the dots, because they never came up in its draw. For those dots the tree is an honest examiner. Let each dot be judged only by trees that never saw it, and you get the <b>out-of-bag error</b>: an estimate for new data, without setting any aside.</p>
<h3>Can you add too many trees?</h3>
<p>No. More trees do not make a forest overfit, they only make the vote steadier. After a while nothing improves any more, and you are just using electricity.</p>` },
    lab: { h: 'Plant a forest', html: `${lab('l13', svgBox('l13-svg', 'New dots and what the forest says', 500, 380) + classLegend('kind A', 'kind B'), `${bar(btn('one', 'Add a tree', 'go'), btn('ten', 'Add 10'), btn('reset', 'Reset', 'quiet'))}${field('Show', seg('l13v', [['vote', 'The vote'], ['last', 'The last tree alone']], 'vote', 'what to show'))}${field('Each split may use', seg('l13f', [[1, 'One random direction'], [2, 'Either direction']], 1, 'columns per split'))}${statBox('l13-st')}<div id="l13-h"></div>`, ['Look at the last tree alone: ragged, with odd slivers. The vote smooths them away.', 'The out-of-bag error uses only the 60 training dots, yet it lands a few points from the error on new ones. It tends to be a little too gloomy, because only about a third of the trees vote on each dot.', 'One dot in seven has the “wrong” colour on purpose, so nobody can get to zero.'])}
<h3>Where does the improvement stop?</h3><p>We grew whole forests on 40 fresh sets of dots, and measured how much their answers wobble from set to set.</p>${lab('l13b', svgBox('l13-var', 'Variance against the number of trees', 520, 230), `${slider('l13-n', 'Trees', 1, 101, 1, 1, 'trees in the forest')}${slider('l13-r', 'Likeness $\\rho$', 0, 1, .01, .3, 'correlation between trees')}${statBox('l13-s2')}${bar(btn('meas', 'Use the measured likeness'))}`, ['At likeness 1, all trees are copies and voting does nothing.', 'The curve flattens at a floor. Only making the trees less alike lowers the floor.'])}` },
    hand: { h: 'Three tiny trees vote', html: hand('h13', [
      ['Draw a sample', R`<p>Six dots, numbered 1 to 6. Roll a die six times: 1, 1, 2, 3, 5, 6. Tree 1 sees dot 1 twice and never sees dot 4.</p>`],
      ['Do it three times', R`<p>Each tree may ask one question about its own sample:</p>${table(['Tree', 'Sample', 'Never saw', 'Its question', 'Says about the new dot'], three.map((t, i) => [i + 1, t.at.map(k => k + 1).join(' '), [0, 1, 2, 3, 4, 5].filter(k => !t.at.includes(k)).map(k => k + 1).join(' '), `${t.tree.f ? 'measurement 2' : 'measurement 1'} ≤ ${plain(t.tree.t, 1)}?`, votes[i] ? 'A' : 'B']))}`],
      ['Count the votes', R`<p>${votes.map(v => (v ? 'A' : 'B')).join(', ')}. The answer is <b>${yes > 1 ? 'A' : 'B'}</b>, ${Math.max(yes, 3 - yes)} to ${Math.min(yes, 3 - yes)}.</p>`],
      ['How often is a dot left out?', R`<p>One roll misses dot 4 with chance $\frac56$. All six miss it with chance $(\frac56)^6=\boxed{${num((5 / 6) ** 6, 3)}}$. With more dots this settles at 37%.</p>`]]) },
    maths: { parts: [
      ['Each tree never sees about 37% of the dots', () => { const { o, note: t } = mine(), a = ML.mean(o.left) / N; return proof(R`<p>A sample is $n$ random picks from $n$ dots, each put back.</p>$$${aligned([R`\Pr(\text{one pick misses a dot})&=1-\tfrac1n`, R`\Pr(\text{all }n\text{ picks miss it})&=\left(1-\tfrac1n\right)^n\;\longrightarrow\;\tfrac1e\approx0.368`])}$$<p>The picks do not affect each other, so the chances multiply. $\square$</p>${needs('limit-e', 'why it settles at 1/e')}`, R`<p>${t}</p>$$${aligned([R`\left(1-\tfrac1{${N}}\right)^{${N}}&=\boxed{${num((1 - 1 / N) ** N, 3)}}`, R`\text{last tree missed}&:\;\tfrac{${o.left.at(-1)}}{${N}}=${num(o.left.at(-1) / N, 3)}`, R`\text{average tree}&:\;${num(a, 3)}`])}$$`); }],
      ['Averaging helps exactly as much as the trees differ', () => { const { n, note: t } = mine(), B = Math.max(2, Math.min(n, 23)), v = F.spread(B), rho = v.cov / v.one; return proof(R`<p>Fresh training data would change each tree $T_b$. Call the size of that change its variance $\sigma^2$, and let $\rho$ say how alike two trees are. The variance of a sum has $B$ terms of each tree with itself and $B(B-1)$ pairs:</p>$$${aligned([R`\operatorname{Var}\!\left(\frac1B\sum_{b=1}^{B}T_b\right)&=\frac{1}{B^2}\left[B\sigma^2+B(B-1)\rho\sigma^2\right]`, R`&=\rho\sigma^2+\frac{1-\rho}{B}\sigma^2`])}$$<p>More trees shrink the second part to nothing. The first part is the floor. Random columns lower $\rho$, and that is why they help. $\square$</p>${needs('variance', 'variance of a sum')}`, R`<p>${t} For ${B} trees, measured on 40 fresh sets of dots:</p>$$${aligned([R`\sigma^2&=${num(v.one, 3)}\qquad\rho=${num(rho, 2)}`, R`\text{formula}&=\boxed{${num(rho * v.one + (1 - rho) / B * v.one, 3)}}`, R`\text{measured}&=${num(v.avg, 3)}`])}$$`); }],
      ['Three voters beat one, if each is right more than half the time', () => { const { o, note: t } = mine(), p = 1 - single(o) / FRESH, Q = F.majority(3, p); return proof(R`<p>Each voter is right with chance $p$, independently. The majority is right when all three are, or exactly two:</p>$$${aligned([R`P_3&=p^3+3p^2(1-p)=3p^2-2p^3`, R`P_3-p&=p(1-p)(2p-1)`])}$$<p>The first two factors are positive. The last is positive exactly when $p>\frac12$. Below a half, voting makes things worse. $\square$</p>`, R`<p>${t} One tree is right on ${(p * 100).toFixed(0)}% of new dots.</p>$$${aligned([R`P_3&=3(${num(p, 3)})^2-2(${num(p, 3)})^3=\boxed{${num(Q, 3)}}`, R`P_3-p&=${num(Q - p, 3)}`])}$$`); }],
      ['Two more voters always help again', () => { const { o, n, note: t } = mine(), p = 1 - single(o) / FRESH, B = n % 2 ? n : n + 1, real = 1 - o.hist.at(-1) / FRESH; return proof(R`<p>Take $2m+1$ voters and add two. The result only flips if the vote was one apart: $m$ right and both new ones right, or $m+1$ right and both new ones wrong.</p>$$${aligned([R`P_{2m+3}-P_{2m+1}&=\binom{2m+1}{m}\left[p^m(1-p)^{m+1}p^2-p^{m+1}(1-p)^m(1-p)^2\right]`, R`&=\binom{2m+1}{m}\bigl[p(1-p)\bigr]^{m+1}(2p-1)`])}$$<p>Positive when $p>\frac12$. $\square$</p>${needs('choose', 'counting choices')}`, R`<p>${t}</p>$$${aligned([R`&\text{${B} separate voters}:\;\boxed{${num(F.majority(B, p), 3)}}`, R`&\text{your forest}:\;${num(real, 3)}`])}$$<p>${real < F.majority(B, p) ? 'The forest gains less, because its trees learned from the same dots and share some mistakes.' : 'With so few trees, luck on these 100 dots can put the forest ahead. Add more and compare again.'}</p>`); }],
      ['A split never makes the mix worse', () => { const d = s.data, b = F.bestSplit(d, [0, 1]), L = F.count(d.filter(r => r[b.f] <= b.t)), Q = F.count(d.filter(r => r[b.f] > b.t)), w = (L[0] + L[1]) / N, pl = L[1] / (L[0] + L[1]), pr = Q[1] / (Q[0] + Q[1]); return proof(R`<p>A share $w$ of the dots goes left. The sides have shares $p_L$ and $p_R$ of kind A, so $p=wp_L+(1-w)p_R$. With $G(p)=2p-2p^2$:</p>$$${aligned([R`\text{drop}&=G(p)-wG(p_L)-(1-w)G(p_R)`, R`&=2\left[wp_L^2+(1-w)p_R^2-p^2\right]`, R`&=2w(1-w)(p_L-p_R)^2\;\ge 0`])}$$<p>It is zero only when both sides have the same mix. $\square$</p>`, R`<p>The best first split of all ${N} dots:</p>$$${aligned([R`w&=${num(w, 3)}\quad p_L=${num(pl, 3)}\quad p_R=${num(pr, 3)}`, R`\text{mix}&:\;${num(F.gini(F.count(d)), 3)}\to${num(b.score, 3)}`, R`\text{drop}&=\boxed{${num(2 * w * (1 - w) * (pl - pr) ** 2, 3)}}`])}$$`); }]] },
    code: { programs: [{ name: 'The forest', tabs: [
      ['Data', DATA, 'One row is one dot. Three dots in ten are kept back, to act as new dots.'],
      ['Train', `from sklearn.ensemble import RandomForestClassifier
from sklearn.tree import DecisionTreeClassifier

tree = DecisionTreeClassifier(random_state=0)
tree.fit(X_train, y_train)

forest = RandomForestClassifier(
    n_estimators=200, max_features="sqrt", oob_score=True, random_state=0)
forest.fit(X_train, y_train)`, 'n_estimators is the number of trees. max_features limits the columns per split. oob_score asks for the free exam.'],
      ['Use', `print("One tree:   ", round(tree.score(X_test, y_test), 3))
print("Forest:     ", round(forest.score(X_test, y_test), 3))
print("Out-of-bag: ", round(forest.oob_score_, 3))
print("New dot:    ", forest.predict([[0.5, 0.2]])[0])`, 'score() is the share of new dots that are right.']] },
    { name: 'Tune it with Optuna', tabs: [
      ['Data', DATA, 'The same dots. Tuning never looks at the test dots.'],
      ['Train', `import optuna
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import cross_val_score

def objective(trial):
    forest = RandomForestClassifier(
        n_estimators=trial.suggest_int("n_estimators", 20, 200),
        max_depth=trial.suggest_int("max_depth", 2, 12),
        random_state=0)
    return cross_val_score(forest, X_train, y_train, cv=5).mean()

study = optuna.create_study(direction="maximize")
study.optimize(objective, n_trials=20)`, 'Optuna tries 20 settings. The first 10 are random, and later ones lean towards what scored well.'],
      ['Use', `best = RandomForestClassifier(**study.best_params, random_state=0)
best.fit(X_train, y_train)
print("Best settings:", study.best_params)
print("On new dots:  ", best.score(X_test, y_test))`, 'Train once more with the best settings, then check the test dots one time.']] }] },
    check: [
      { q: 'Why does each split only see some of the columns?', o: ['To save time, mostly', 'To keep the trees from looking alike', 'To make each tree more accurate'], a: 1, why: 'Each tree gets slightly worse, but the trees agree less in their mistakes, and that lowers the floor of the vote.', go: ['l13b', 'Lower the likeness'] },
      { q: 'Your forest has 100 trees and does well. A colleague fears that 1,000 will overfit. Right?', o: ['Yes, more trees memorise more', 'No, more trees only make the vote steadier'], a: 1, why: 'The variance formula has no part that grows with the number of trees. It just stops improving.', go: ['l13b', 'Slide the number of trees'] },
      { q: 'You have no data to spare for a test set. What does a forest offer?', o: ['Training accuracy', 'The out-of-bag error', 'Nothing'], a: 1, why: 'Every dot was left out by about 37% of the trees, and those can judge it honestly.', go: ['l13', 'Compare it with the error on new dots'] }],
    init(el) {
      const host = $('#l13'), Q = Plot({ w: 400, h: 310, x: [0, 10], y: [0, 7], L: 28, B: 26, T: 8, Rr: 17 }), deep = [F.grow(s.data, {})];
      $('#l13-a').innerHTML = paint(Q, deep, s.data); $('#l13-b').innerHTML = paint(Q, deep, s.fresh); $('#l13-at').textContent = `${F.mistakes(deep, s.data)} mistakes.`; $('#l13-bt').textContent = `${F.mistakes(deep, s.fresh)} mistakes, ringed.`;
      const draw = () => {
        const n = s.trees.length, m = s.hist[n - 1], O = n > 4 ? oob(s) : NaN;
        $('#l13-svg').innerHTML = paint(P, view === 'last' && n ? [s.trees.at(-1)] : s.trees, s.fresh);
        $('#l13-st').innerHTML = stats([[n, n === 1 ? 'tree' : 'trees'], [n ? `${m}%` : '?', 'wrong, the vote', 'hot'], [n ? `${single(s).toFixed(0)}%` : '?', 'wrong, one tree'], [Number.isNaN(O) ? '?' : `${(O * 100).toFixed(0)}%`, 'out-of-bag', 'ok']]);
        $('#l13-h').innerHTML = n > 1 ? '<p class="cap">Wrong on new dots, as trees join</p>' + spark(s.hist, { h: 90, color: COL.loss, label: 'Mistakes on new dots', x: 'more tree' }) : '';
        $('[data-act=one]', host).disabled = n >= 99; $('[data-act=ten]', host).disabled = n > 90;
      };
      const add = k => { for (let i = 0; i < k; i++) addTree(s, feats); draw(); };
      onAct(host, { one: () => add(1), ten: () => add(10), reset() { s = start(); draw(); } }); onSeg(host, 'l13v', v => { view = v; draw(); }); onSeg(host, 'l13f', v => { const n = s.trees.length; feats = +v; s = start(); for (let i = 0; i < n; i++) addTree(s, feats); draw(); }); draw();
      let ms = null; const m = () => (ms = ms || F.spread(11)), v2 = () => { const n = val('l13-n'), r = val('l13-r'), s2 = m().one, f = k => r * s2 + (1 - r) / k * s2; $('#l13-var').innerHTML = B2.draw(B2.line(f, COL.accent) + `<path d="M${B2.L} ${B2.Y(r * s2)}H${B2.w}" stroke="${COL.soft}" stroke-dasharray="5 4"/><circle cx="${B2.X(n)}" cy="${B2.Y(f(n))}" r="7" fill="${COL.accent}"/>`, `<text x="${B2.w - 18}" y="${B2.Y(r * s2) + (r * s2 < .04 ? -8 : 18)}" text-anchor="end">the floor</text>`); $('#l13-s2').innerHTML = stats([[f(n).toFixed(3), 'wobble of the vote', 'hot'], [s2.toFixed(3), 'wobble of one tree']]); };
      const g = onSlide(['l13-n', 'l13-r'], v2); onAct($('#l13b'), { meas() { $('#l13-r').value = m().cov / m().one; g(); } }); initHand('h13');
    }
  });
}
