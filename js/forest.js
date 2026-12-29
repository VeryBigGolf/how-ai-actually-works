/* Lesson: random forest. The maths is in forest-model.js, the frame in lesson.js. */
{
  const F = FOREST, SEED = 4, N = 60, FRESH = 100, C = '#1c776b', BAD = '#a3213f';
  /* one simulation, shared by all screens and the proof pages */
  const sim = st => {
    if (!st.sim) { const rnd = F.rng(SEED), data = F.data(N, rnd), fresh = F.data(FRESH, rnd); st.sim = { rnd, data, fresh, trees: [], hist: [], left: [] }; }
    return st.sim;
  };
  function addTree(s) { const p = F.sample(s.data, s.rnd); s.trees.push(F.grow(p.rows, { rnd: s.rnd, feats: 1 })); s.left.push(p.out.length); s.hist.push(F.mistakes(s.trees, s.fresh)); }
  const single = s => s.trees.reduce((a, t) => a + F.mistakes([t], s.fresh), 0) / s.trees.length;

  const U = 40, dot = (r, bad) => { const x = r[0] * U, y = (F.H - r[1]) * U; return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r[2] ? 5.2 : 4.6}" fill="${r[2] ? C : '#fff'}" stroke="${r[2] ? '#fff' : '#15171c'}" stroke-width="${r[2] ? .8 : 1.3}"/>${bad ? `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="9" fill="none" stroke="${BAD}" stroke-width="1.8"/>` : ''}`; };
  /* the side the trees call "filled", painted in thin strips */
  function area(trees) {
    const q = .08; let d = '';
    for (let y = q / 2; y < F.H; y += q) {
      let from = null;
      for (let x = q / 2; x < F.W + q; x += q) { const on = x < F.W && F.vote(trees, x, y); if (on && from === null) from = x - q / 2; if (!on && from !== null) { d += `M${(from * U).toFixed(1)} ${((F.H - y - q / 2) * U).toFixed(1)}H${((x - q / 2) * U).toFixed(1)}v${q * U + .3}H${(from * U).toFixed(1)}z`; from = null; } }
    }
    return `<path d="${d}" fill="#d3e6e3"/>`;
  }
  const plot = (trees, rows, label) => `<svg viewBox="0 0 ${F.W * U} ${F.H * U}" role="img" aria-label="${label}"><rect width="100%" height="100%" rx="8" fill="#fff"/>${trees.length ? area(trees) : ''}${rows.map(r => dot(r, trees.length && F.vote(trees, r[0], r[1]) !== r[2])).join('')}</svg>`;

  const problem = {
    html(st) {
      const s = sim(st), deep = [F.grow(s.data, {})], a = F.mistakes(deep, s.data), b = F.mistakes(deep, s.fresh);
      return split(`<div class="pair"><div><p class="cap"><b>${N} dots it learned from</b><br>${a} mistakes</p>${plot(deep, s.data, `The tree sorts all ${N} dots it learned from: ${a} mistakes`)}</div><div><p class="cap"><b>${FRESH} new dots</b><br>${b} mistakes, ringed in red</p>${plot(deep, s.fresh, `The same tree on ${FRESH} new dots: ${b} mistakes`)}</div></div>`,
        guess('A decision tree asks yes or no questions until every dot is sorted. The green area is where it says “filled”.', [['big', 'One bigger tree'], ['many', 'Many different trees']]));
    }
  };

  const tryIt = {
    html: () => split('<div class="plot"></div>', `<p class="say">Each tree gets its own random sample of the dots. Each split may use one direction, across or up, picked at random. So the trees make different mistakes.</p>${act('Add a tree', resetLink)}<div class="big"></div><div class="hist"></div><p class="after" role="status"></p>`),
    init(host, st, used) {
      const s = sim(st), b = $('[data-act="main"]', host);
      const draw = () => {
        const n = s.trees.length, m = s.hist[n - 1];
        $('.plot', host).innerHTML = plot(s.trees, s.fresh, n ? `${n} trees vote: ${m} of ${FRESH} new dots wrong` : `${FRESH} new dots, no tree yet`);
        $('.big', host).innerHTML = n ? `<div><b>${n}</b>${n === 1 ? 'tree' : 'trees'}</div><div class="hot"><b>${m}</b>wrong by vote</div><div><b>${single(s).toFixed(1)}</b>wrong by one tree</div>` : `<div><b>0</b>trees</div>`;
        $('.hist', host).innerHTML = n > 1 ? '<p class="cap">Mistakes, as trees join</p>' + spark(s.hist, { h: 84, color: C, label: 'Mistakes on new dots', x: 'more tree' }) : '';
        $('.after', host).innerHTML = (n ? aloud(`${n} ${n === 1 ? 'tree' : 'trees'}, ${m} mistakes on ${FRESH} new dots.`) : '') + (n > 3 ? guessed(st, 'many') : '');
        b.textContent = n < 3 ? 'Add a tree' : n < 53 ? 'Add 10 trees' : 'That is enough trees'; b.disabled = n >= 53;
      };
      onAct(host, {
        main() { for (let i = s.trees.length < 3 ? 1 : 10; i > 0 && s.trees.length < 53; i--) addTree(s); draw(); used(); },
        reset() { Object.assign(s, { trees: [], hist: [], left: [] }); draw(); }
      });
      st.redraw = draw; draw();
    },
    enter: (host, st) => st.redraw()
  };

  /* six dots, by hand */
  const six = (() => {
    const S = F.SIX, A = F.SPLIT_A, B = F.SPLIT_B, parts = (f, t) => [F.count(S.filter(r => r[f] <= t)), F.count(S.filter(r => r[f] > t))];
    const [al, ar] = parts(0, A), three = F.THREE(), votes = three.map(t => F.predict(t.tree, ...F.NEWDOT)), yes = votes.reduce((a, b) => a + b), say = v => (v ? 'filled' : 'open');
    const mix = ([o, f]) => R`1-\left(\tfrac{${f}}{${o + f}}\right)^2-\left(\tfrac{${o}}{${o + f}}\right)^2=${+F.gini([o, f]).toFixed(3)}`, tot = c => c[0] + c[1];
    const X = x => x * U, Y = y => (F.H - y) * U;
    const v = (x, t, on, y = 16, before) => `<path d="M${X(x)} 0V${Y(0)}" stroke="${on ? C : '#8b909a'}" stroke-width="2"/><text x="${X(x) + (before ? -6 : 6)}"${before ? ' text-anchor="end"' : ''} y="${y}" font-size="14" fill="#15171c">${t}</text>`;
    const pic = k => {
      let o = '';
      if (k <= 3) o = `<rect x="${k === 2 ? X(A) : 0}" width="${k === 1 ? X(A) : k === 2 ? X(10 - A) : X(10)}" height="${Y(0)}" fill="#d3e6e3" opacity=".6"/>${v(A, 'Split A', 1)}`;
      if (k === 4) o = `<path d="M0 ${Y(B)}H${X(10)}" stroke="${C}" stroke-width="2"/><text x="6" y="${Y(B) - 7}" font-size="14" fill="#15171c">Split B</text>`;
      if (k === 5) o = three.map((t, i) => v(t.tree.t, `Tree ${i + 1}`, 1, 272, i === 1)).join('') + `<circle cx="${X(F.NEWDOT[0])}" cy="${Y(F.NEWDOT[1])}" r="12" fill="#fff" stroke="${C}" stroke-width="2" stroke-dasharray="4 3"/><text x="${X(F.NEWDOT[0])}" y="${Y(F.NEWDOT[1]) + 5}" text-anchor="middle" font-size="15" fill="#15171c">?</text>`;
      return `<svg viewBox="0 0 400 280" role="img" aria-label="Six dots, step ${k}"><rect width="400" height="280" rx="8" fill="#fff"/>${o}${S.map(r => dot(r).replace(/r="(5.2|4.6)"/, 'r="9"')).join('')}</svg>`;
    };
    return {
      html: () => split('<div class="six"></div>', R`<p class="say">The mix is 0 when a side has one colour. Lower is cleaner.</p><div class="act"><button type="button" class="btn go" data-act="main">Next step</button>${resetLink}</div><div class="steps">
<p class="stp"><b>A, left:</b> ${al[1]} filled, ${al[0]} open. $${mix(al)}$</p>
<p class="stp"><b>A, right:</b> ${ar[1]} filled, ${ar[0]} open. $${mix(ar)}$</p>
<p class="stp"><b>Weigh by size:</b> $\tfrac{${tot(al)}}{6}(${num(F.gini(al), 0)})+\tfrac{${tot(ar)}}{6}(${num(F.gini(ar), 3)})=${num(F.splitScore(S, 0, A), 2)}$</p>
<p class="stp"><b>B, the same way:</b> $${num(F.splitScore(S, 1, B), 2)}$. A is cleaner, so the tree picks A.</p>
<p class="stp"><b>Three trees vote on “?”:</b> ${votes.map(say).join(', ')}. The answer is ${say(yes > 1)}, ${Math.max(yes, 3 - yes)} to ${Math.min(yes, 3 - yes)}.</p></div>`),
      init: (host, st, used) => stepper(host, st, 'step', used, k => { $('.six', host).innerHTML = pic(k); })
    };
  })();

  const DATA = `from sklearn.datasets import make_moons
from sklearn.model_selection import train_test_split

# 500 dots in two colours, with some noise
X, y = make_moons(n_samples=500, noise=0.35, random_state=0)
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.3, random_state=0)`;
  const code = codeScreen([
    { name: 'The forest', parts: [
      ['Data', DATA, 'One row is one dot. Three dots in ten are kept back, to act as new dots.'],
      ['Train', `from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier

tree = DecisionTreeClassifier(random_state=0)
tree.fit(X_train, y_train)

forest = RandomForestClassifier(n_estimators=100, random_state=0)
forest.fit(X_train, y_train)`, 'n_estimators is the number of trees. fit() does the random samples and the splits you just did.'],
      ['Use', `print("One tree:", tree.score(X_test, y_test))
print("Forest:  ", forest.score(X_test, y_test))
print("New dot: ", forest.predict([[0.5, 0.2]])[0])`, 'score() is the share of new dots that are right.']
    ] },
    { name: 'Tune it with Optuna', parts: [
      ['Data', DATA, 'The same dots as before. Tuning never looks at the test dots.'],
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
print("On new dots:  ", best.score(X_test, y_test))`, 'Train once more with the best settings, then check the test dots one time.']
    ] }
  ]);

  /* ---------- the proofs ---------- */
  const pct = x => `${(x * 100).toFixed(0)}%`;
  const ready = st => { const s = sim(st); if (s.trees.length > 2) return { s, n: s.trees.length, note: `Your forest has ${s.trees.length} trees.` }; const d = { ...s, rnd: F.rng(99), trees: [], hist: [], left: [] }; for (let i = 0; i < 13; i++) addTree(d); return { s: d, n: 13, note: 'This uses 13 trees. Add three or more in the lesson to see your own.' }; };

  const proofs = [
    { t: 'The mix is the chance that two random picks have different colours', html(st) {
      const c = F.count(sim(st).data), p = c[1] / N;
      return proof(M(R`<p>Let $p$ be the share of filled dots. Pick a dot, put it back, pick again.</p>$$${aligned([R`\Pr(\text{both filled})&=p^2\qquad \Pr(\text{both open})=(1-p)^2`, R`G&=1-p^2-(1-p)^2 \why{what is left is “different”}`, R`&=2p(1-p)=\tfrac12-2\left(p-\tfrac12\right)^2`])}$$<p>So $G$ is 0 for one colour and largest at half and half. With more colours, the same step gives $G=1-\sum_k p_k^2$.</p>`),
        M(R`<p>${c[1]} of the ${N} dots are filled.</p>$$${aligned([R`p&=\tfrac{${c[1]}}{${N}}=${num(p, 3)}`, R`G&=1-${num(p, 3)}^2-${num(1 - p, 3)}^2`, R`&=\boxed{${num(F.gini(c), 3)}}`])}$$`));
    } },
    { t: 'A split never makes the mix worse, so the tree takes the split that lowers it most', html(st) {
      const d = sim(st).data, b = F.bestSplit(d, [0, 1]), L = F.count(d.filter(r => r[b.f] <= b.t)), Q = F.count(d.filter(r => r[b.f] > b.t)), w = (L[0] + L[1]) / N, pl = L[1] / (L[0] + L[1]), pr = Q[1] / (Q[0] + Q[1]);
      return proof(M(R`<p>A share $w$ of the dots goes left. The sides have filled shares $p_L$ and $p_R$, so $p=wp_L+(1-w)p_R$. Use $G(p)=2p-2p^2$.</p>$$${aligned([R`\text{drop}&=G(p)-wG(p_L)-(1-w)G(p_R)`, R`&=2\left[wp_L^2+(1-w)p_R^2-p^2\right] \why{the $2p$ parts cancel}`.replace(/\$/g, ''), R`&=2w(1-w)(p_L-p_R)^2\;\ge 0 \why{put in p and expand}`])}$$<p>It is zero only when both sides have the same mix. The best split has the largest drop.</p>`),
        M(R`<p>The best first split of the ${N} dots is ${b.f ? 'height' : 'left to right'}, at ${num(b.t, 2)}.</p>$$${aligned([R`w&=${num(w, 3)}\quad p_L=${num(pl, 3)}\quad p_R=${num(pr, 3)}`, R`\text{mix}&:\;${num(F.gini(F.count(d)), 3)}\to${num(b.score, 3)}`, R`\text{drop}&=2(${num(w, 3)})(${num(1 - w, 3)})(${num(pl - pr, 3)})^2`, R`&=\boxed{${num(2 * w * (1 - w) * (pl - pr) ** 2, 3)}}`])}$$`));
    } },
    { t: 'Each tree never sees about 37% of the dots', html(st) {
      const { s, note } = ready(st), a = s.left.reduce((x, y) => x + y, 0) / s.left.length / N;
      return proof(M(R`<p>A tree's sample is made by $n$ random picks from $n$ dots. Each pick is put back, so some dots come up twice and some never do.</p>$$${aligned([R`\Pr(\text{one pick misses a dot})&=1-\tfrac1n`, R`\Pr(\text{all $n$ picks miss it})&=\left(1-\tfrac1n\right)^n \why{picks do not affect each other}`.replace(/\$/g, ''), R`&\to\tfrac1e\approx0.368 \why{as n grows}`])}$$<p>This is one reason the trees differ. The other is the random direction at each split. The missed dots can also test the tree for free.</p>`) + needs('limit-e', 'why it settles at 1/e'),
        M(R`<p>${note}</p>$$${aligned([R`\left(1-\tfrac1{${N}}\right)^{${N}}&=\boxed{${num((1 - 1 / N) ** N, 3)}}`, R`\text{last tree missed}&:\;\tfrac{${s.left[s.left.length - 1]}}{${N}}=${num(s.left[s.left.length - 1] / N, 3)}`, R`\text{average tree}&:\;${num(a, 3)}`])}$$`));
    } },
    { t: 'Averaging trees that differ makes the answer steadier', html(st) {
      const { n, note } = ready(st), B = Math.min(n, 23), v = F.spread(B), rho = v.cov / v.one;
      return proof(M(R`<p>New training dots would change each tree $T_b$. Call the size of that change its variance $\sigma^2$, and let $\rho$ say how alike two trees are.</p>$$${aligned([R`\operatorname{Var}\!\left(\frac1B\sum_{b=1}^{B}T_b\right)&=\frac{1}{B^2}\left[B\sigma^2+B(B-1)\rho\sigma^2\right]`, R`&=\rho\sigma^2+\frac{1-\rho}{B}\sigma^2`])}$$<p>More trees shrink the second part to nothing. The first part stays, so a forest keeps its trees different with random samples and random split directions.</p>`) + needs('variance', 'variance of a sum'),
        M(R`<p>${note} For ${B} trees, measured on 40 fresh sets of dots:</p>$$${aligned([R`\sigma^2&=${num(v.one, 3)}\qquad\rho=${num(rho, 2)}`, R`\text{formula}&=${num(v.cov, 3)}+\tfrac{${num(1 - rho, 2)}}{${B}}(${num(v.one, 3)})`, R`&=\boxed{${num(rho * v.one + (1 - rho) / B * v.one, 3)}}`, R`\text{measured}&=${num(v.avg, 3)}`])}$$`));
    } },
    { t: 'Three voters beat one, if each is right more than half the time', html(st) {
      const { s, note } = ready(st), p = 1 - single(s) / FRESH, P = F.majority(3, p);
      return proof(M(R`<p>Each voter is right with chance $p$, and one voter's mistake says nothing about another's. The majority is right when all three are, or exactly two.</p>$$${aligned([R`P_3&=p^3+3p^2(1-p)=3p^2-2p^3`, R`P_3-p&=p(1-p)(2p-1) \why{factorise}`])}$$<p>The first two factors are positive. The last is positive exactly when $p>\tfrac12$. Below a half, voting makes things worse.</p>`),
        M(R`<p>${note} On average one tree is right on ${pct(p)} of new dots.</p>$$${aligned([R`P_3&=3(${num(p, 3)})^2-2(${num(p, 3)})^3`, R`&=\boxed{${num(P, 3)}}`, R`P_3-p&=${num(P - p, 3)}`])}$$`));
    } },
    { t: 'Two more voters help again, if each is right more than half the time', html(st) {
      const { s, n, note } = ready(st), p = 1 - single(s) / FRESH, B = n % 2 ? n : n + 1, real = 1 - s.hist[s.hist.length - 1] / FRESH;
      return proof(M(R`<p>Take $2m+1$ voters and add two. The result only flips if the vote was one apart: $m$ right and both new ones right, or $m+1$ right and both new ones wrong.</p>$$${aligned([R`P_{2m+3}-P_{2m+1}&=\binom{2m+1}{m}\left[p^m(1-p)^{m+1}p^2-p^{m+1}(1-p)^m(1-p)^2\right]`, R`&=\binom{2m+1}{m}\bigl[p(1-p)\bigr]^{m+1}(2p-1)`])}$$<p>Choosing who is right also chooses who is wrong, so both cases have the same count. The result is positive when $p>\tfrac12$.</p>`) + needs('choose', 'counting choices'),
        M(R`<p>${note}</p>$$${aligned([R`&\text{${B} separate voters}:\;\boxed{${num(F.majority(B, p), 3)}}`, R`&\text{your forest}:\;${num(real, 3)}`])}$$<p>${real < F.majority(B, p) ? 'The forest gains less, because its trees learned from the same dots and share some mistakes. Some new dots also have the odd colour, which no tree can know.' : 'With so few trees, luck on these 100 dots can put the forest ahead. Add more trees and compare again.'}</p>`));
    } }
  ];

  lesson({ id: 'random-forest', name: 'Random forest', ch: 2, line: 'Many trees vote',
    points: ['One deep tree memorises its dots, so it gets many new dots wrong.', 'Many weak trees vote, and the vote beats most single trees.', 'A tree picks the split with the cleanest sides, then the trees vote.', 'In scikit-learn, a whole forest takes a few lines.'],
    screens: [problem, tryIt, six, code], proofs });
}
