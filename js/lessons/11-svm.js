{
  const LIN = [[1.4, 6.8, 1], [2.2, 8.4, 1], [3, 5.9, 1], [3.6, 7.6, 1], [1.8, 4.6, 1], [4.6, 8.8, 1], [5.2, 2, 0], [6.4, 3.8, 0], [7.4, 1.6, 0], [8.2, 4.8, 0], [6.9, 5.6, 0], [8.8, 2.8, 0]];
  const RING = (() => { const u = ML.rng(8), a = []; for (let i = 0; i < 9; i++) { const t = 2 * Math.PI * u(), r = 1.5 * Math.sqrt(u()); a.push([5 + r * Math.cos(t), 5 + r * Math.sin(t), 1]); } for (let i = 0; i < 15; i++) { const t = 2 * Math.PI * (i + u() * .5) / 15, r = 3.2 + 1 * u(); a.push([5 + r * Math.cos(t), 5 + r * Math.sin(t), 0]); } return a; })();
  const S = { p: LIN.map(r => [...r]), ker: 'linear', set: 'lin' }, P = Plot({ x: [0, 10], y: [0, 10], w: 480, h: 440, xl: 'Weight', yl: 'Redness' }), CV = v => 10 ** v;
  const fit = () => ML.svm(S.p.map(r => [r[0], r[1]]), S.p.map(r => r[2]), CV(val('l11-c')), S.ker, val('l11-g'));
  /* lifting: points on a line, not separable, separable after adding x squared */
  const LP = [[-3, 0], [-2.4, 0], [-1, 1], [-.4, 1], [.3, 1], [1.1, 1], [2.3, 0], [3.1, 0]];
  lesson('svm', {
    lede: 'Many lines separate two groups. The support vector machine picks the one in the middle of the widest empty street.', needs: ['logistic-regression'],
    why: { h: 'Which of these lines would you trust?', html: `
<p>A sorting machine has to separate apples from tomatoes by weight and redness. Your examples form two clean groups, and dozens of lines split them without a mistake. Some pass within a millimetre of an apple.</p>
<p>All those lines score 100% today. But tomorrow's apple will be slightly redder than any you have seen. A line that hugs the apples will call it a tomato. A line that keeps its distance from both sides leaves room for surprises.</p>
<p>So let us ask for more than “no mistakes”. Let us ask for the most room.</p>
${guessBox('You have found the widest street. Now you delete a fruit that lies far away from it. What happens to the line?', ['Nothing at all', 'It turns a little', 'It moves towards the gap'], 0, 'Only the fruits that touch the edge of the street hold it in place. They are the support vectors. Drag a far one around in the lab: the street does not move until the point gets close.')}` },
    build: { h: 'The widest street', html: R`
<p>Take a line $\mathbf w\cdot\mathbf x+b=0$. On one side the value is positive, on the other negative. Now add two parallel lines, the kerbs of a street, where the value is exactly $+1$ and $-1$. The street between them is $\frac{2}{\|\mathbf w\|}$ wide. So a <em>small</em> $\mathbf w$ means a <em>wide</em> street, and we get a clean task:</p>
<blockquote>Make $\|\mathbf w\|$ as small as possible, while keeping every example on its own side of the street.</blockquote>
<p>The examples that end up on the kerb are the <b>support vectors</b>. Remove all others and you get the same answer.</p>
<h3>When no clean street exists</h3>
<p>Real data overlaps. So we let examples step into the street, or even cross it, for a fine. The knob $C$ sets the fine. With a large $C$ every trespass is expensive, so the street gets narrow to avoid them. With a small $C$ the street stays wide and a few trespassers are tolerated. It is the fit against simplicity trade again, as in lesson 8. This is called a <b>soft margin</b>.</p>
<h3>When no straight line could ever work</h3>
<p>Think of a red spot in the middle of a green ring. On flat paper no line separates them. Now lift the middle of the paper upwards. The spot is on a hill, and one flat cut through the hill does the job. Adding a new measurement, here the height, made a hard problem easy.</p>
<p>The <b>kernel trick</b> does this without ever computing the new measurements. The method only needs the dot product between pairs of examples, so we can swap it for a function that <em>equals</em> a dot product in the lifted space. The favourite is the RBF kernel: 1 for identical points, falling to 0 as they move apart. $\gamma$ sets how fast it falls.</p>
${note('Around 2000 SVMs beat neural networks on many tasks. They are still a strong choice for a few thousand rows of clean data.')}` },
    lab: { h: 'Drag the fruits, move the street', html: `${lab('l11', svgBox('l11-svg', 'Two groups, the separating line and the street around it', 480, 440) + classLegend('tomato', 'apple'), `${field('Data', seg('l11s', [['lin', 'Two groups'], ['ring', 'A spot in a ring']], 'lin', 'data'))}${field('Kernel', seg('l11k', [['linear', 'Linear'], ['rbf', 'RBF']], 'linear', 'kernel'))}${slider('l11-c', 'Fine $C$', -2, 3, .25, 2, 'fine for stepping into the street')}<div id="l11-gr">${slider('l11-g', 'Reach $\\gamma$', .05, 4, .05, .3, 'gamma of the RBF kernel')}</div>${statBox('l11-st')}${bar(btn('odd', 'Drop an apple among the tomatoes'), btn('reset', 'Reset', 'quiet'))}<p class="small">Black rings mark the support vectors. The solid line decides, the dashed lines are the kerbs.</p>`, ['Drag a dot far from the street: nothing changes. Drag a ringed one: everything does.', 'Drop the odd apple, then lower C. The line stops chasing it.', 'On the ring, linear fails. Switch to RBF. Then push γ to 4: every dot builds its own island, which is overfitting.'])}
<h3>Lift it, then cut it</h3><p>Eight points on a line, and no single cut separates them. Raise the slider to give each point a height of $x^2$.</p>${lab('l11b', svgBox('l11-lift', 'Points on a line, lifted by x squared', 520, 280), `${slider('l11-h', 'Lift', 0, 1, .02, 0, 'how much of x squared to add')}${say('l11-t')}`)}` },
    hand: { h: 'The street between two points', html: R`<p>The smallest case: one tomato at $(3,3)$ and one apple at $(1,1)$.</p>${hand('h11', [
      ['The direction', R`<p>The widest street runs straight across between them. So $\mathbf w$ points from apple to tomato: $\mathbf w=k\,(1,1)$.</p>`],
      ['Two conditions', R`<p>The tomato sits on the $+1$ kerb and the apple on the $-1$ kerb:</p>$$${aligned([R`6k+b&=+1`, R`2k+b&=-1`])}$$<p>Subtract: $4k=2$, so $k=0.5$ and $b=-2$.</p>`],
      ['The width', R`$$\frac{2}{\|\mathbf w\|}=\frac{2}{\sqrt{0.5^2+0.5^2}}=\boxed{${num(2 / Math.hypot(.5, .5), 2)}}$$<p>That is also the distance between the two points, $\sqrt{2^2+2^2}=${num(Math.sqrt(8), 2)}$. Correct: nothing wider fits.</p>`],
      ['Ask about a new fruit', R`<p>At $(3,2)$: $0.5\times3+0.5\times2-2=\boxed{0.5}$. Positive, so a tomato, but inside the street: not a confident answer.</p>`]])}` },
    maths: { parts: [
      ['Why the street is 2/‖w‖ wide', R`<p>Start on the $-1$ kerb at $\mathbf x$ and walk straight across, in the direction of $\mathbf w$, for a distance $t$: $\mathbf x'=\mathbf x+t\frac{\mathbf w}{\|\mathbf w\|}$. You reach the other kerb when</p>$$${aligned([R`\mathbf w\cdot\mathbf x'+b&=+1`, R`\underbrace{\mathbf w\cdot\mathbf x+b}_{-1}+t\frac{\mathbf w\cdot\mathbf w}{\|\mathbf w\|}&=1`, R`t\,\|\mathbf w\|&=2\;\Rightarrow\;t=\frac{2}{\|\mathbf w\|}`])}$$<p>$\square$</p>`],
      ['The soft margin as a loss', R`<p>With labels $y=\pm1$, a point is on the right side of its kerb when $y(\mathbf w\cdot\mathbf x+b)\ge1$. The fine is how far it falls short:</p>$$\min_{\mathbf w,b}\;\tfrac12\|\mathbf w\|^2+C\sum_i\max\bigl(0,\;1-y_i(\mathbf w\cdot\mathbf x_i+b)\bigr)$$<p>The second part is called the <b>hinge loss</b>. Compare it with lesson 8: data loss plus a ridge penalty. An SVM is a ridge model with a different loss, one that is exactly 0 for points that are safely right. That is why those points have no say.</p>`],
      ['Only support vectors matter, and only dot products appear', () => { const m = fit(), t = S.p.map((r, i) => [m.a[i], i]).filter(q => q[0] > 1e-7); return proof(R`<p>Give each condition a multiplier $\alpha_i\ge0$ and set the slope in $\mathbf w$ to zero. Two facts fall out:</p>$$\mathbf w=\sum_i\alpha_iy_i\,\mathbf x_i,\qquad\sum_i\alpha_iy_i=0$$<p>For points beyond the kerb the condition is not tight, so $\alpha_i=0$ and they vanish from the sum. Put this back, and the task becomes</p>$$\max_{\alpha}\;\sum_i\alpha_i-\tfrac12\sum_{i,j}\alpha_i\alpha_jy_iy_j\,(\mathbf x_i\cdot\mathbf x_j),\quad0\le\alpha_i\le C$$<p>The data appears only as $\mathbf x_i\cdot\mathbf x_j$. Replace that by any kernel $k(\mathbf x_i,\mathbf x_j)$ and you have the kernel trick. The lab solves exactly this. $\square$</p>`, R`<p>The model in the lab has ${t.length} support vectors out of ${S.p.length} points.</p>$$${aligned([R`\sum_i\alpha_i&=${num(ML.sum(m.a), 3)}`, R`\sum_i\alpha_iy_i&=${num(ML.sum(m.a.map((v, i) => v * (S.p[i][2] ? 1 : -1))), 3)}`, m.w ? R`\mathbf w&=(${num(m.w[0], 3)},\;${num(m.w[1], 3)})` : R`b&=${num(m.b, 3)}`])}$$`); }],
      ['A kernel really is a dot product somewhere', R`<p>Take $k(\mathbf a,\mathbf b)=(\mathbf a\cdot\mathbf b)^2$ in two dimensions:</p>$$${aligned([R`(a_1b_1+a_2b_2)^2&=a_1^2b_1^2+2a_1a_2b_1b_2+a_2^2b_2^2`, R`&=(a_1^2,\sqrt2a_1a_2,a_2^2)\cdot(b_1^2,\sqrt2b_1b_2,b_2^2)`])}$$<p>So squaring one number did the work of a trip to three dimensions and back. The RBF kernel does the same for a space with infinitely many dimensions. $\square$</p>`]] },
    code: { programs: [{ name: 'scikit-learn', tabs: [
      ['Data', `from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split

X, y = load_breast_cancer(return_X_y=True)     # 569 tissue samples, 30 measurements
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.25, random_state=0, stratify=y)`, 'Real measurements of cell nuclei, labelled malignant or benign.'],
      ['Train', `from sklearn.model_selection import GridSearchCV
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC

model = make_pipeline(StandardScaler(), SVC(kernel="rbf"))
search = GridSearchCV(model, {
    "svc__C": [0.1, 1, 10, 100],
    "svc__gamma": [0.001, 0.01, 0.1, "scale"]}, cv=5)
search.fit(X_train, y_train)
print(search.best_params_)`, 'Always scale: the street is measured with the same ruler in all directions. C and gamma work together, so tune them together.'],
      ['Use', `svc = search.best_estimator_[-1]
print("support vectors:", len(svc.support_), "of", len(X_train))
print("right on new samples:", round(search.score(X_test, y_test), 3))`, 'Only the support vectors have to be kept.']] }] },
    check: [
      { q: 'You double the number of examples, but all new ones lie far from the street. What changes?', o: ['The street gets wider', 'Nothing', 'The line moves towards the new examples'], a: 1, why: 'Points beyond their kerb have a multiplier of zero. They do not appear in the answer.', go: ['l11', 'Drag a far point'] },
      { q: 'One mislabelled example sits deep in the wrong group. The line contorts to fit it. What do you do?', o: ['Raise C', 'Lower C', 'Raise γ'], a: 1, why: 'A lower fine lets the model accept one mistake in exchange for a wider street.', go: ['l11', 'Drop the odd apple and lower C'] },
      { q: 'What does the kernel trick save you from?', o: ['Collecting labels', 'Computing the lifted coordinates', 'Choosing C'], a: 1, why: 'It gives the dot product in the lifted space straight from the original points. For RBF, that space has infinitely many dimensions, so computing it directly would be impossible.' }],
    init() {
      const svg = $('#l11-svg');
      const draw = () => {
        const m = fit(), C = CV(val('l11-c')), wrong = S.p.filter(r => m.f(r) > 0 !== !!r[2]).length, sv = new Set(m.sv); $('#l11-gr').hidden = S.ker === 'linear';
        svg.innerHTML = P.draw(contour(P, (a, b) => m.f([a, b]), 0, `stroke="${COL.accent}" stroke-width="3"`) + contour(P, (a, b) => m.f([a, b]), 1, `stroke="${COL.accent}" stroke-width="1.5" stroke-dasharray="2 6"`) + contour(P, (a, b) => m.f([a, b]), -1, `stroke="${COL.accent}" stroke-width="1.5" stroke-dasharray="2 6"`) + S.p.map((r, i) => (sv.has(i) ? ring(P.X(r[0]), P.Y(r[1]), 12) : '') + mark(P.X(r[0]), P.Y(r[1]), r[2], 7, `data-p="${i}"`)).join(''), '', region(P, (a, b) => m.f([a, b]), 8));
        $('#l11-st').innerHTML = stats([[!m.w ? 'curved' : 2 / ML.norm(m.w) > 50 ? 'none' : (2 / ML.norm(m.w)).toFixed(2), 'street width', 'ok'], [m.sv.length, 'support vectors'], [wrong, 'on the wrong side', 'hot']]);
      };
      const F = { 'l11-c': v => { const c = CV(v); return c >= 10 ? c.toFixed(0) : c >= 1 ? c.toFixed(1) : c.toFixed(2); } }, go = onSlide(['l11-c', 'l11-g'], draw, F);
      const load = s => { S.set = s; S.p = (s === 'lin' ? LIN : RING).map(r => [...r]); draw(); };
      onSeg($('#l11'), 'l11s', load); onSeg($('#l11'), 'l11k', v => { S.ker = v; draw(); });
      onAct($('#l11'), { odd() { if (S.p.length < 30) S.p.push([3.4 + .2 * (S.p.length % 3), 6.4, 0]); draw(); }, reset() { S.ker = 'linear'; setSeg($('#l11'), 'l11k', 'linear'); $('#l11-c').value = 2; $('#l11-g').value = .3; S.p = (S.set === 'lin' ? LIN : RING).map(r => [...r]); go(); } });
      draggable(svg, P, { move(i, x, y) { S.p[i][0] = x; S.p[i][1] = y; draw(); } });
      onSlide(['l11-h'], () => { const h = val('l11-h'), Q = Plot({ w: 520, h: 280, x: [-4, 4], y: [-1, 11], xl: 'The original measurement x', yl: 'Added height', nx: 8 }), hi = Math.min(...LP.filter(p => !p[1]).map(p => h * p[0] ** 2)), lo = Math.max(...LP.filter(p => p[1]).map(p => h * p[0] ** 2)), ok = hi - lo > .6, c = (hi + lo) / 2; $('#l11-lift').innerHTML = Q.draw((ok ? `<path d="M${Q.L} ${Q.Y(c)}H${Q.w}" stroke="${COL.accent}" stroke-width="3"/>` : '') + LP.map(p => mark(Q.X(p[0]), Q.Y(h * p[0] ** 2), p[1], 8)).join('')); $('#l11-t').innerHTML = ok ? `One flat cut at height ${plain(c, 1)} separates them. Back on the line, that cut is two cuts, at x = ±${plain(Math.sqrt(c / h), 2)}.` : 'Orange on both sides, blue in the middle. No single cut works yet.'; }, { 'l11-h': v => `${Math.round(v * 100)}%` }); initHand('h11');
    }
  });
}
