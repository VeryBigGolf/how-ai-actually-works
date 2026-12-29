{
  const D0 = [[.5, 0], [1, 0], [1.75, 0], [2.25, 0], [2.75, 1], [3.25, 0], [3.5, 0], [4, 1], [4.5, 1], [5, 0], [5.5, 1], [6.25, 1], [7, 1], [8, 1]], sig = ML.sig;
  const S = { p: D0.map(r => [...r]), w: .3, b: 0, n: 0 }, P = Plot({ x: [0, 9], y: [-.08, 1.08], xl: 'Hours studied', yl: 'Chance of passing', nx: 9, ty: v => `${Math.round(v * 100)}%` });
  const LP = Plot({ w: 520, h: 230, x: [.01, 1], y: [0, 5], xl: 'Chance the model gave to what really happened', yl: 'Loss', tx: v => `${Math.round(v * 100)}%`, B: 44 });
  lesson('logistic-regression', {
    lede: 'Some questions have two answers: pass or fail, spam or not. Here a straight line learns to answer with a chance.', needs: ['linear-regression', 'gradient-descent'],
    why: { h: 'A line that predicts 130% makes no sense', html: `
<p>Last time we predicted a score. Now the teacher only wants to know who will pass, so extra lessons can go to those who might not. The data is a list of hours, each with a 1 for pass or a 0 for fail.</p>
<p>You could fit a straight line through the zeros and ones. Near the middle that even looks fine. But a line does not stop: for ten hours it says 1.3, and for no hours it says −0.2. There is no such thing as a 130% chance.</p>
<p>It also treats easy cases badly. A student who studied 40 hours and passed is no surprise at all, yet they would pull the line hard to one side.</p>
${guessBox('Two students both failed. The model had given one a 60% chance of passing, and the other 99%. How much worse is the second mistake?', ['A little: 99 is not so far from 60', 'Much worse: being sure and wrong should hurt', 'The same: both were wrong'], 1, `With the loss in this lesson the first costs ${num(-Math.log(.4), 2)} and the second ${num(-Math.log(.01), 2)}, about five times as much. At 100% sure and wrong, the cost has no limit.`)}` },
    build: { h: 'Squash the line into a chance', html: R`
<p>Keep the line, because it is easy to train: $z=wx+b$. It gives any number at all, from very negative to very positive. Then pass it through a function that squeezes every number into the space between 0 and 1. That function is the <b>sigmoid</b>:</p>
$$\hat p=\sigma(z)=\frac{1}{1+e^{-z}}$$
<p>At $z=0$ it gives exactly 50%. Large positive $z$ comes out near 1, large negative $z$ near 0. It never quite reaches either end, so the model is never completely certain.</p>
<h3>What does z mean?</h3>
<p>If a horse wins 3 times for each time it loses, its <b>odds</b> are 3 to 1. Take the logarithm of the odds and you get $z$, the <b>log-odds</b>. So each extra hour adds the same amount $w$ to the log-odds. In everyday words: each hour multiplies the odds of passing by the same factor.</p>
<h3>Where does it change its mind?</h3>
<p>If we say “pass” above 50%, the switch happens where $z=0$, at $x=-b/w$. This point is the <b>decision boundary</b>. With two inputs it is a straight line on the map, and with more it is a flat sheet. However curved the S looks, the boundary of logistic regression is always straight.</p>
<h3>A loss that hates false confidence</h3>
<p>Look at the chance the model gave to what really happened. If that was high, the cost should be small. If it was nearly 0, the cost should be huge. The negative logarithm does exactly this. Averaged over the students, it is called <b>binary cross-entropy</b>.</p>
${note('The name says regression, but the job is classification. Statisticians named it for the line inside.')}` },
    lab: { h: 'Shape the S', html: `<p>Blue dots passed, orange rings failed. Click a student to flip the result.</p>${lab('l7', svgBox('l7-svg', 'Chance of passing against hours studied') + classLegend('passed', 'failed'), `${bar(btn('train', 'Train', 'go'), btn('step', 'Step once'), btn('reset', 'Reset', 'quiet'))}${statBox('l7-st')}${slider('l7-w', 'Weight $w$', -1, 5, .05, .3, 'weight')}${slider('l7-b', 'Bias $b$', -18, 4, .1, 0, 'bias')}${slider('l7-x', 'A new student', 0, 9, .25, 4, 'hours of a new student')}${say('l7-t')}`, ['The weight sets how steep the S is. The bias slides it left and right.', 'Dots far from the switch hardly care. The ones near it do the pulling.', 'Flip the student at 5 hours to a pass and at 2.75 to a fail. Now nothing overlaps, and training makes the S steeper for as long as you let it run.'])}
<h3>The price of a wrong belief</h3>${lab('l7b', svgBox('l7-loss', 'Cross-entropy loss against the chance given to the right answer', 520, 230), `${slider('l7-p', 'Chance given', .01, .99, .01, .6, 'chance given to what really happened')}${statBox('l7-s2')}<p class="small">A squared error would never charge more than 1, even for certainty in the wrong answer.</p>`)}` },
    hand: { h: 'One student, by hand', html: hand('h7', [
      ['Predict', R`<p>Say $w=1$ and $b=-4$. A student studied 5 hours.</p>$$z=1\times5-4=1\qquad\hat p=\frac{1}{1+e^{-1}}=\frac{1}{1+0.368}=\boxed{${num(sig(1), 3)}}$$`],
      ['Read it as odds', R`<p>The odds are $e^1=2.72$ to 1. One more hour gives $e^2=7.39$ to 1, which is again 2.72 times as much.</p>`],
      ['The student failed. What does it cost?', R`<p>The model gave failing a chance of $1-${num(sig(1), 3)}=${num(1 - sig(1), 3)}$.</p>$$\cM{\mathcal L}=-\ln(${num(1 - sig(1), 3)})=\boxed{${num(-Math.log(1 - sig(1)), 3)}}$$`],
      ['One step of learning', R`<p>The slope is simply the miss times the input: $(${num(sig(1), 3)}-0)\times5=${num(5 * sig(1), 3)}$ for $w$, and $${num(sig(1), 3)}$ for $b$. With $\alpha=0.1$:</p>$$w=1-0.1(${num(5 * sig(1), 3)})=${num(1 - .5 * sig(1), 3)}\qquad b=-4-0.1(${num(sig(1), 3)})=${num(-4 - .1 * sig(1), 3)}$$<p>The chance for this student drops from 73% to ${num(100 * sig(5 * (1 - .5 * sig(1)) - 4 - .1 * sig(1)), 0)}%.</p>`]]) },
    maths: { parts: [
      ['From odds to the sigmoid', R`<p>Assume the log-odds are a straight line, and solve for $p$:</p>$$${aligned([R`\ln\frac{p}{1-p}&=z`, R`p&=e^z(1-p)`, R`p(1+e^z)&=e^z`, R`p&=\frac{e^z}{1+e^z}=\frac{1}{1+e^{-z}}`])}$$<p>So the sigmoid is not an arbitrary squashing function. It is the line on the odds scale, translated back. $\square$</p>${needs('logs', 'logarithms')}`],
      ['Where cross-entropy comes from', R`<p>The chance the model gives to the real result $y$ is $\hat p$ if $y=1$ and $1-\hat p$ if $y=0$. In one formula: $\hat p^{\,y}(1-\hat p)^{1-y}$. Multiply over all students for the chance of the whole data set. We want it as large as possible, so take $-\ln$, which turns the product into a sum and “large” into “small”:</p>$$\cM{\mathcal L}=-\frac1n\sum_i\bigl[y_i\ln\hat p_i+(1-y_i)\ln(1-\hat p_i)\bigr]$$`],
      ['The slope is beautifully simple', () => { const g = ML.bceGrad(S.p, S.w, S.b); return proof(R`<p>First the slope of the sigmoid is $\sigma'(z)=\hat p(1-\hat p)$. Then, for one student, use the chain rule:</p>$$${aligned([R`\frac{\partial\cM{\mathcal L}}{\partial\hat p}&=-\frac{y}{\hat p}+\frac{1-y}{1-\hat p}=\frac{\hat p-y}{\hat p(1-\hat p)}`, R`\frac{\partial\cM{\mathcal L}}{\partial z}&=\frac{\hat p-y}{\hat p(1-\hat p)}\cdot\hat p(1-\hat p)=\hat p-y`, R`\frac{\partial\cM{\mathcal L}}{\partial w}&=(\hat p-y)\,x`])}$$<p>The awkward part cancels, and what is left is prediction minus truth. The same thing happens at the output of every language model. $\square$</p>${needs('chain-rule', 'the chain rule')}`, R`<p>For the model in the lab, with $w=${num(S.w, 2)}$ and $b=${num(S.b, 2)}$, averaged over ${S.p.length} students:</p>$$${aligned([R`\frac{\partial\cM{\mathcal L}}{\partial w}&=\boxed{${num(g[0], 4)}}`, R`\frac{\partial\cM{\mathcal L}}{\partial b}&=\boxed{${num(g[1], 4)}}`])}$$`); }],
      ['Why there is only one valley', R`<p>Take the slope of the slope. For one weight it is $\frac1n\sum\hat p_i(1-\hat p_i)x_i^2$, a sum of things that are never negative. A curve that never bends downwards has a single lowest region, so gradient descent cannot get stuck. If the two groups can be split perfectly there is no lowest point at all: a steeper S is always slightly better, and $w$ grows for ever. The cure is a penalty on large weights, which is the next lesson. $\square$</p>`]] },
    code: { programs: [{ name: 'scikit-learn', tabs: [
      ['Data', `import numpy as np

hours  = np.array([.5, 1, 1.75, 2.25, 2.75, 3.25, 3.5, 4, 4.5, 5, 5.5, 6.25, 7, 8]).reshape(-1, 1)
passed = np.array([0, 0, 0, 0, 1, 0, 0, 1, 1, 0, 1, 1, 1, 1])`, 'The same fourteen students as in the lab.'],
      ['Train', `from sklearn.linear_model import LogisticRegression

model = LogisticRegression(alpha=1e-6)     # almost no penalty
model.fit(hours, passed)
print("w =", model.coef_[0][0].round(2), " b =", model.intercept_[0].round(2))`, 'By default scikit-learn holds the weights back a little (lesson 8). Here that is almost switched off, so you get the same S as in the lab. With scikit-learn older than 1.10, write <code>C=1e6</code> instead of <code>alpha=1e-6</code>.'],
      ['Use', `chance = model.predict_proba([[4]])[0, 1]
print(f"4 hours: {chance:.0%} chance of passing")

# who gets extra lessons? Choose the cut-off yourself
needs_help = model.predict_proba(hours)[:, 1] < 0.7
print(needs_help.sum(), "students")`, 'predict() cuts at 50%. If a missed student is worse than an unneeded lesson, choose your own cut-off from the chance.']] }] },
    check: [
      { q: 'With $w=2$, what does one more hour do?', o: ['It adds 2 to the chance', 'It multiplies the odds by about 7.4', 'It doubles the chance'], a: 1, why: `The weight adds 2 to the <em>log-odds</em>, so the odds are multiplied by $e^2=${num(Math.exp(2), 2)}$. How much the chance moves depends on where you are on the S.`, go: ['l7', 'Move the new student along the S'] },
      { q: 'Why not use the squared error here?', o: ['It charges at most 1 for being certain and wrong', 'It cannot be computed with zeros and ones', 'It is always larger'], a: 0, why: 'And there is a second problem: at the flat ends of the S its slope almost vanishes, so a model that is confidently wrong would hardly learn.', go: ['l7b', 'Look at the price of a wrong belief'] },
      { q: 'Your data forms a circle: passes inside, fails outside. Can logistic regression on x and y separate them?', o: ['Yes, the S can bend', 'No, its boundary is a straight line', 'Yes, with a lower learning rate'], a: 1, why: 'You would need new inputs, such as $x^2+y^2$, or a model that can bend. Lesson 8 does the first, lesson 19 the second.' }],
    init() {
      const svg = $('#l7-svg'), host = $('#l7');
      const draw = () => {
        const f = x => sig(S.w * x + S.b), cut = Math.abs(S.w) > .01 ? -S.b / S.w : NaN, q = val('l7-x'), p = f(q), inn = cut > 0 && cut < 9;
        svg.innerHTML = P.draw((inn ? `<path d="M${P.X(cut)} ${P.T}V${P.h - P.B}" stroke="${COL.accent}" stroke-width="1.5" stroke-dasharray="5 4"/>` : '') + S.p.map(([x, y]) => `<path d="M${P.X(x)} ${P.Y(y)}V${P.Y(f(x))}" stroke="${COL.loss}" stroke-opacity=".45" stroke-width="2"/>`).join('') + P.line(f, COL.accent) + S.p.map(([x, y], i) => `<g data-p="${i}" style="cursor:pointer">${`<circle cx="${P.X(x)}" cy="${P.Y(y)}" r="15" fill="transparent"/>`}${mark(P.X(x), P.Y(y), y, 7)}</g>`).join('') + `<path d="M${P.X(q)} ${P.Y(0)}V${P.Y(p)}H${P.X(0)}" fill="none" stroke="${COL.ink}" stroke-width="1.5"/><circle cx="${P.X(q)}" cy="${P.Y(p)}" r="5" fill="${COL.ink}"/>`);
        const right = S.p.filter(([x, y]) => (f(x) >= .5) === !!y).length;
        $('#l7-st').innerHTML = stats([[ML.bce(S.p, S.w, S.b).toFixed(3), 'loss', 'hot'], [`${right}/${S.p.length}`, 'right'], [Number.isFinite(cut) ? `${plain(cut, 1)} h` : 'none', 'switch at'], [S.n, 'steps']]);
        $('#l7-t').innerHTML = `${plain(q, 2)} hours: z = ${plain(S.w * q + S.b, 2)}, so a <b>${(p * 100).toFixed(0)}%</b> chance.`;
        $('#l7-w').value = S.w; $('#l7-b').value = S.b; setOut('l7-w', plain(S.w, 2)); setOut('l7-b', plain(S.b, 1)); setOut('l7-x', `${plain(q, 2)} h`);
      };
      const step = n => { for (let i = 0; i < n; i++) { const xs = S.p.map(r => r[0]), m = ML.mean(xs), [gw, gb] = ML.bceGrad(S.p, S.w, S.b); let c = S.b + S.w * m; S.w -= 1 * (gw - m * gb) / ML.variance(xs) * 1.2; c -= 1.2 * gb; S.b = c - S.w * m; S.n++; } };
      const run = runner($('[data-act=train]', host), () => { step(2); draw(); const [a, b] = ML.bceGrad(S.p, S.w, S.b); return Math.hypot(a, b) > 1e-4 && S.w < 4.98 && S.n < 4000; });
      onAct(host, { train: () => run.toggle(), step() { run.stop(); step(1); draw(); }, reset() { run.stop(); Object.assign(S, { p: D0.map(r => [...r]), w: .3, b: 0, n: 0 }); draw(); } });
      ['w', 'b'].forEach(k => $('#l7-' + k).addEventListener('input', e => { run.stop(); S[k] = +e.target.value; S.n = 0; draw(); })); $('#l7-x').addEventListener('input', draw);
      svg.addEventListener('click', e => { const t = e.target.closest('[data-p]'); if (t) { run.stop(); S.p[+t.dataset.p][1] ^= 1; S.n = 0; draw(); } });
      onSlide(['l7-p'], () => { const p = val('l7-p'), L = -Math.log(p); $('#l7-loss').innerHTML = LP.draw(LP.line(x => -Math.log(x), COL.loss) + LP.line(x => (1 - x) ** 2, COL.edge) + `<circle cx="${LP.X(p)}" cy="${LP.Y(L)}" r="7" fill="${COL.loss}"/>`, `<text x="${LP.X(.02)}" y="${LP.Y(.12)}">squared error</text>`); $('#l7-s2').innerHTML = stats([[L.toFixed(2), 'cross-entropy', 'hot'], [((1 - p) ** 2).toFixed(2), 'squared error']]); }, { 'l7-p': v => `${Math.round(v * 100)}%` });
      draw(); initHand('h7');
    }
  });
}
