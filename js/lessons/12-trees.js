{
  const u = ML.rng(23), truth = (x, y) => (x < 4.2 ? y > 2.6 : y > 6.8), gen = n => Array.from({ length: n }, () => { const x = .2 + 9.6 * u(), y = .2 + 9.6 * u(), c = truth(x, y) ? 1 : 0; return [+x.toFixed(2), +y.toFixed(2), u() < .13 ? 1 - c : c]; });
  const TR = gen(70), TE = gen(300), P = Plot({ x: [0, 10], y: [0, 10], w: 480, h: 400, xl: 'Weeks since the last visit', yl: 'Visits last year' }), FN = ['weeks', 'visits'];
  /* the whole tree is grown once; the slider opens its questions in order of how many mistakes in the mix they remove */
  const orders = {}; function plan(crit) { if (orders[crit]) return orders[crit]; const root = ML.tree(TR, { crit }), open = [root], seq = []; while (open.length) { open.sort((a, b) => (b.L ? b.n * b.gain : -1) - (a.L ? a.n * a.gain : -1)); const t = open.shift(); if (!t.L) break; seq.push(t); open.push(t.L, t.R); } return (orders[crit] = { root, seq }); }
  let crit = 'gini'; const at = (root, on, r) => { let t = root; while (t.L && on.has(t)) t = r[t.f] <= t.t ? t.L : t.R; return t; }, errs = (root, on, rows) => rows.filter(r => at(root, on, r).v !== r[2]).length / rows.length;
  /* the one-split lab */
  const ONE = [[1.1, 1], [1.9, 1], [2.6, 1], [3.3, 0], [3.9, 1], [4.6, 1], [5.6, 0], [6.2, 0], [6.9, 1], [7.7, 0], [8.5, 0], [9.2, 0]], rows1 = ONE.map(r => [r[0], r[1]]);
  const E = ML.IMP.entropy, GI = ML.IMP.gini, WEA = [['Sunny', 0], ['Sunny', 0], ['Sunny', 1], ['Rain', 1], ['Rain', 1], ['Rain', 0], ['Cloudy', 1], ['Cloudy', 1]];
  lesson('decision-trees', {
    lede: 'Twenty questions, played by a machine that always asks the question that tidies up the most.', needs: ['evaluation'],
    why: { h: 'Will this customer come back?', html: `
<p>A small gym wants to know which members are about to leave, so it can call them. It has two facts per member: weeks since the last visit, and visits last year.</p>
<p>A straight line does badly here. New absences do not matter for people who came a hundred times, but they matter a lot for people who came twice. The answer depends on <em>combinations</em>. An experienced manager would say: “If they were here in the last month, look at one thing. If not, look at another.”</p>
<p>That is a set of nested IF–THEN rules, as in lesson 2. The difference is that nobody writes them. The data does.</p>
${guessBox('A tree may ask as many questions as it likes. How many mistakes will it make on the members it learned from?', ['Zero', 'About one in eight, the share of odd cases', 'It depends on the learning rate'], 0, 'It keeps asking until every member sits in a pure box, even if that takes a box for a single person. In the lab, watch what this does to the error on new members.')}` },
    build: { h: 'Ask the question that tidies up most', html: R`
<p>Put all members into one box. It is a mix of stayers and leavers. Now draw one straight cut, such as “more than 4 weeks away?”, and look at the two boxes you get. A good cut leaves each box with mostly one kind.</p>
<p>So we need a number for how <b>mixed</b> a box is. There are two popular ones, and both are 0 for a pure box and largest at half and half:</p>
<ul class="plain"><li><b>Gini impurity</b>: pick two members at random. How likely is it that they differ? $G=1-\sum_kp_k^2$, at most $0.5$ for two classes.</li><li><b>Entropy</b>: how many yes-or-no questions do you need on average to find out what a random member is? $H=-\sum_kp_k\log_2p_k$, at most 1 for two classes.</li></ul>
<p>Try every cut on every column. For each, take the mix of the two boxes, weighted by how many members are in them. The drop compared with the box before is the <b>information gain</b>. Take the cut with the largest gain, then do the same inside each new box.</p>
<h3>When to stop</h3>
<p>If it never stops, it memorises. Each odd member gets a private box, and the next person who falls into it gets a silly answer. You can stop early, with a limit on depth or on how few members a box may hold. Or you can let it grow and then cut back the branches that hardly helped, which is called <b>pruning</b>. Either way, held-out data decides how far.</p>
${note('A tree needs no scaling. “Is it above 4?” gives the same boxes in weeks, days or seconds.')}` },
    lab: { h: 'One cut first, then the whole tree', html: `<p>Twelve members, sorted by weeks away. Blue ones stayed. Move the cut and watch the mix on both sides.</p>${lab('l12a', svgBox('l12-one', 'Twelve members on a line, a cut, and the mix for every cut', 520, 290), `${slider('l12-t', 'Cut at', .5, 9.7, .1, 2, 'where to cut')}${statBox('l12-s1')}${bar(btn('best', 'Find the best cut', 'go'))}`, ['The curve below the dots shows the weighted mix for every possible cut. The tree takes the lowest point.', 'A cut near either end barely helps: one side is pure but tiny.'])}
<h3>Grow it question by question</h3>${lab('l12', svgBox('l12-svg', 'Members, boxes and predictions', 480, 400) + classLegend('stayed', 'left'), `${slider('l12-q', 'Questions', 0, 22, 1, 3, 'number of questions')}${field('Mix measured by', seg('l12c', [['gini', 'Gini'], ['entropy', 'Entropy']], 'gini', 'impurity'))}${statBox('l12-st')}${svgBox('l12-err', 'Error against the number of questions', 520, 200)}${bar(btn('reset', 'Reset', 'quiet'))}`, ['Two or three questions find the real pattern.', 'After that, known members keep getting better and new ones do not. The thin slivers on the map are single odd members.', 'Moving the slider back is pruning.'])}<div class="treebox" id="l12-tree"></div>` },
    hand: { h: 'Which question first?', html: R`<p>Eight days. Did the children play outside? Sunny: no, no, yes. Rain: yes, yes, no. Cloudy: yes, yes. So 5 yes and 3 no.</p>${hand('h12', [
      ['How mixed is the whole box?', R`$$H=-\tfrac58\log_2\tfrac58-\tfrac38\log_2\tfrac38=\boxed{${num(E([3, 5]), 3)}}\text{ bits}$$`],
      ['Ask “is it cloudy?”', R`<p>Yes: 2 days, both played, $H=0$. No: 6 days, 3 against 3, $H=1$.</p>$$\text{after}=\tfrac28(0)+\tfrac68(1)=0.75$$`],
      ['The gain', R`$$${num(E([3, 5]), 3)}-0.75=\boxed{${num(E([3, 5]) - .75, 3)}}$$`],
      ['Compare: “is it sunny?”', R`<p>Yes: 1 of 3 played, $H=${num(E([2, 1]), 3)}$. No: 4 of 5 played, $H=${num(E([1, 4]), 3)}$.</p>$$\text{gain}=${num(E([3, 5]), 3)}-\left(\tfrac38(${num(E([2, 1]), 3)})+\tfrac58(${num(E([1, 4]), 3)})\right)=\boxed{${num(E([3, 5]) - 3 / 8 * E([2, 1]) - 5 / 8 * E([1, 4]), 3)}}$$<p>Smaller, so “cloudy” is asked first.</p>`],
      ['The same with Gini', R`<p>Before: $1-(\frac58)^2-(\frac38)^2=${num(GI([3, 5]), 3)}$. After “cloudy”: $\frac68(0.5)=0.375$. After “sunny”: $\frac38(${num(GI([2, 1]), 3)})+\frac58(${num(GI([1, 4]), 3)})=${num(3 / 8 * GI([2, 1]) + 5 / 8 * GI([1, 4]), 3)}$. ${3 / 8 * GI([2, 1]) + 5 / 8 * GI([1, 4]) < .375 ? 'Gini prefers “sunny”, by a hair. The two measures usually agree, but not always.' : 'Same winner.'}</p>`]])}` },
    maths: { parts: [
      ['Why entropy has a logarithm in it', R`<p>We want a number for surprise. Something certain should not surprise: $s(1)=0$. Rarer should surprise more. And two unrelated events together should surprise by the sum: $s(pq)=s(p)+s(q)$. Only a logarithm turns products into sums, so $s(p)=-\log_2p$. Entropy is the average surprise:</p>$$H=\sum_kp_k\cdot(-\log_2p_k)$$<p>In base 2 it counts bits. A fair coin has 1 bit, one yes-or-no question. $\square$</p>${needs('logs', 'logarithms')}`],
      ['No question can make things worse', R`<p>Let $f$ be Gini or entropy as a function of the share $p$. Both curves bulge upwards. A split divides the box into parts with shares $p_L,p_R$ and sizes $w,1-w$, and the parts average back to the whole: $p=wp_L+(1-w)p_R$. For a curve that bulges upwards, the chord lies below the curve:</p>$$wf(p_L)+(1-w)f(p_R)\le f\bigl(wp_L+(1-w)p_R\bigr)=f(p)$$<p>So the gain is never negative, and it is 0 only when both sides have the same mix. This is also why the tree cannot tell by itself when to stop: any question looks helpful on the training data. $\square$</p>`],
      ['Pruning with a price per leaf', R`<p>Give each leaf a price, like the rent on weights in lesson 8:</p>$$\cM{\mathcal L}_\alpha(T)=\text{error}(T)+\alpha\cdot(\text{number of leaves})$$<p>A branch that lowers the error by $\Delta$ and has $m$ extra leaves is worth keeping only while $\Delta>\alpha m$. Raise $\alpha$ from 0 and the weakest branch falls first, with $\alpha=\Delta/m$. That gives one sequence of ever smaller trees, and cross-validation picks from it.</p>`],
      ['Greedy is not perfect', R`<p>The tree takes the best question <em>now</em> and never looks ahead. With an XOR pattern (blue in two opposite corners) no single cut has any gain, although two cuts together solve it. Finding the smallest perfect tree is known to be NP-hard, so everyone uses the greedy way. The next two lessons show how many quick trees make up for it.</p>`]] },
    code: { programs: [{ name: 'scikit-learn', tabs: [
      ['Data', `from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split

data = load_breast_cancer(as_frame=True)
X_train, X_test, y_train, y_test = train_test_split(
    data.data, data.target, test_size=0.3, random_state=0)`, 'The tissue samples from the last lesson. No scaling this time.'],
      ['Train', `from sklearn.model_selection import GridSearchCV
from sklearn.tree import DecisionTreeClassifier

wild = DecisionTreeClassifier(random_state=0).fit(X_train, y_train)

search = GridSearchCV(DecisionTreeClassifier(random_state=0), {
    "ccp_alpha": [0, 0.002, 0.005, 0.01, 0.02, 0.05]}, cv=5)
search.fit(X_train, y_train)
pruned = search.best_estimator_`, 'ccp_alpha is the price per leaf from the maths section. Cross-validation chooses it.'],
      ['Use', `from sklearn.tree import export_text

for name, t in [("wild", wild), ("pruned", pruned)]:
    print(f"{name:7s} leaves {t.get_n_leaves():3d}   known {t.score(X_train, y_train):.3f}   new {t.score(X_test, y_test):.3f}")
print(export_text(pruned, feature_names=list(X_train.columns), max_depth=2))`, 'The last line prints the rules. You can show them to a doctor, and few other models allow that.']] }] },
    check: [
      { q: 'A split sends 1 member left (pure) and 99 right (still 50 to 49). Is it a good question?', o: ['Yes, one side is perfectly pure', 'No, almost nobody got sorted'], a: 1, why: 'The mix is weighted by size, so a pure box with one member counts for only 1%.', go: ['l12a', 'Put the cut near the end'] },
      { q: 'Known members: 100% right. New members: 78%. What do you do?', o: ['Ask more questions', 'Allow fewer questions, or bigger boxes', 'Scale the columns'], a: 1, why: 'The gap is the sign of memorising. Scaling does nothing for a tree.', go: ['l12', 'Move the slider back'] },
      { q: 'Why do the boxes always have horizontal and vertical edges?', o: ['Because each question looks at one column', 'Because the screen is square', 'Because of Gini'], a: 0, why: '“Is weeks above 4.2?” is a straight cut at right angles to the weeks axis. A slanted border has to be built as a staircase.' }],
    init() {
      const O = Plot({ w: 520, h: 290, x: [0, 10], y: [0, 1.6], xl: 'Weeks since the last visit', yl: '', L: 44, ny: 1, ty: () => '' }), curve = () => { const p = []; for (let i = 0; i < ONE.length - 1; i++) { const t = (ONE[i][0] + ONE[i + 1][0]) / 2, v = ML.splitImp(rows1, 0, t, 'gini'); p.push([ONE[i][0], v], [ONE[i + 1][0], v]); } return p; }, all = GI(ML.count(rows1));
      const one = () => {
        const t = val('l12-t'), L = ML.count(rows1.filter(r => r[0] <= t)), Q = ML.count(rows1.filter(r => r[0] > t)), a = L[0] + L[1], b = Q[0] + Q[1], v = a && b ? ML.splitImp(rows1, 0, t, 'gini') : all, big = c => c[1] > c[0];
        $('#l12-one').innerHTML = O.draw(`<path d="M${O.X(0)} ${O.Y(1.15)}H${O.X(10)}" stroke="${COL.edge}"/>` + `<path d="${linePath(curve().map(p => [O.X(p[0]), O.Y(p[1] * 1.6)]))}" fill="none" stroke="${COL.loss}" stroke-width="2"/><circle cx="${O.X(t)}" cy="${O.Y(v * 1.6)}" r="6" fill="${COL.loss}"/>` + ONE.map(r => mark(O.X(r[0]), O.Y(1.32), r[1], 9)).join('') + `<path d="M${O.X(t)} ${O.T}V${O.h - O.B}" stroke="${COL.accent}" stroke-width="3"/>`, `<text x="${O.X(.1)}" y="${O.Y(.88)}">weighted mix after the cut</text>`, `<rect x="${O.X(0)}" y="${O.T}" width="${O.X(t) - O.X(0)}" height="${O.Y(1.05) - O.T}" fill="${big(L) ? COL.oneBg : COL.zeroBg}"/><rect x="${O.X(t)}" y="${O.T}" width="${O.X(10) - O.X(t)}" height="${O.Y(1.05) - O.T}" fill="${big(Q) ? COL.oneBg : COL.zeroBg}"/>`);
        $('#l12-s1').innerHTML = stats([[a ? GI(L).toFixed(2) : 'empty', `mix left (${a})`], [b ? GI(Q).toFixed(2) : 'empty', `mix right (${b})`], [v.toFixed(3), 'together', 'hot'], [(all - v).toFixed(3), 'gain', 'ok']]);
      };
      const g1 = onSlide(['l12-t'], one); onAct($('#l12a'), { best() { const b = ML.bestSplit(rows1, 'gini'); $('#l12-t').value = b.t; g1(); } });
      const draw = () => {
        const { root, seq } = plan(crit), q = Math.min(val('l12-q'), seq.length), on = new Set(seq.slice(0, q)), f = (a, b) => at(root, on, [a, b]).v - .5; let cuts = '';
        (function box(t, x0, x1, y0, y1) { if (!t.L || !on.has(t)) return; if (t.f === 0) { cuts += `M${P.X(t.t)} ${P.Y(y0)}V${P.Y(y1)}`; box(t.L, x0, t.t, y0, y1); box(t.R, t.t, x1, y0, y1); } else { cuts += `M${P.X(x0)} ${P.Y(t.t)}H${P.X(x1)}`; box(t.L, x0, x1, y0, t.t); box(t.R, x0, x1, t.t, y1); } })(root, 0, 10, 0, 10);
        $('#l12-svg').innerHTML = P.draw(`<path d="${cuts}" stroke="${COL.accent}" stroke-width="2" fill="none"/>` + TR.map(r => (at(root, on, r).v !== r[2] ? ring(P.X(r[0]), P.Y(r[1]), 10) : '') + mark(P.X(r[0]), P.Y(r[1]), r[2], 5.5)).join(''), '', region(P, f, 4));
        const E1 = [], E2 = []; for (let k = 0; k <= seq.length; k++) { const s = new Set(seq.slice(0, k)); E1.push([k, errs(root, s, TR)]); E2.push([k, errs(root, s, TE)]); }
        const Q = Plot({ w: 520, h: 200, x: [0, seq.length], y: [0, .5], xl: 'Questions', nx: 5, ny: 2, ty: v => `${Math.round(v * 100)}%`, B: 42 }); $('#l12-q').max = seq.length;
        $('#l12-err').innerHTML = Q.draw([[E1, COL.soft, 'stroke-dasharray="5 4"'], [E2, COL.loss, '']].map(([e, c, d]) => `<path d="${linePath(e.map(p => [Q.X(p[0]), Q.Y(p[1])]))}" fill="none" stroke="${c}" stroke-width="2.25" ${d}/>`).join('') + `<path d="M${Q.X(q)} ${Q.T}V${Q.h - Q.B}" stroke="${COL.ink}" stroke-width="1.5"/>`, `<text x="${Q.X(seq.length) - 4}" y="${Q.Y(E2.at(-1)[1]) - 8}" text-anchor="end">new members</text><text x="${Q.X(seq.length) - 4}" y="${Q.Y(.05) - 4}" text-anchor="end">known members</text>`);
        const best = E2.reduce((a, b) => (b[1] < a[1] ? b : a)); $('#l12-st').innerHTML = stats([[`${(E1[q][1] * 100).toFixed(0)}%`, 'wrong, known'], [`${(E2[q][1] * 100).toFixed(0)}%`, 'wrong, new', 'hot'], [q + 1, q ? 'boxes' : 'box']]);
        /* the tree itself, to four levels */
        const W = 960, nodes = []; let li = 0; const lv = t => (t.L && on.has(t) && t.d < 4 ? lv(t.L) + lv(t.R) : 1), n = lv(root), place = t => { let x; if (t.L && on.has(t) && t.d < 4) { const a = place(t.L), b = place(t.R); x = (a + b) / 2; nodes.push({ t, x, a, b }); } else { x = (li++ + .5) * W / n; nodes.push({ t, x, leaf: true }); } return x; }; place(root);
        const dep = Math.max(...nodes.map(k => k.t.d)), y = d => 26 + d * 62, wide = W / n > 92; $('#l12-tree').innerHTML = q ? `<svg viewBox="0 0 ${W} ${y(dep) + 34}" role="img" aria-label="The tree as questions">${nodes.map(k => (k.leaf ? '' : `<path d="M${k.a} ${y(k.t.d + 1) - 16}L${k.x} ${y(k.t.d) + 8}L${k.b} ${y(k.t.d + 1) - 16}" fill="none" stroke="${COL.edge}" stroke-width="1.5"/>`)).join('')}${nodes.map(k => (k.leaf ? `${mark(k.x, y(k.t.d), k.t.v, 9)}<text x="${k.x}" y="${y(k.t.d) + 27}" text-anchor="middle" font-size="14">${k.t.L && on.has(k.t) ? '…' : k.t.n}</text>` : `<text x="${k.x}" y="${y(k.t.d)}" text-anchor="middle" font-size="${wide ? 16 : 14}" font-weight="600">${FN[k.t.f]} ≤ ${plain(k.t.t, 1)}?</text>`)).join('')}</svg><p class="small">Left means yes. The number under a dot is how many members ended up there.</p>` : '';
        return best;
      };
      const g2 = onSlide(['l12-q'], draw); onSeg($('#l12'), 'l12c', v => { crit = v; g2(); }); onAct($('#l12'), { reset() { crit = 'gini'; setSeg($('#l12'), 'l12c', 'gini'); $('#l12-q').value = 3; g2(); } }); initHand('h12');
    }
  });
}
