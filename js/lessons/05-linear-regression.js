{
  const P0 = () => [[1, 32], [2, 41], [3.5, 48], [5, 60], [6.5, 69], [8, 83]]; const S = { p: P0(), w: 2, b: 60, n: 0 };
  const P = Plot({ x: [0, 10], y: [0, 100], xl: 'Hours studied', yl: 'Exam score' }), H3 = [[1, 2], [2, 3], [3, 7]];
  lesson('linear-regression', {
    lede: 'Draw the line that misses the points by as little as possible. It is the oldest trick in machine learning, and the rest is built on it.', needs: ['data-maths'],
    why: { h: 'Five hours of study. What score?', html: `
<p>A student tells you they studied five hours for the exam and asks what they will get. No expert has a rule for that. But the teacher kept last year's list: hours on one side, scores on the other.</p>
<p>Rules fail here, because there is nothing to write down. Two students who both studied five hours got different scores. The relationship is real but fuzzy: more hours, <em>roughly</em> more points. We need something that can live with “roughly”.</p>
<p>So instead of a rule, choose a shape. The simplest shape is a straight line. Then let the old results decide where the line goes.</p>
${guessBox('One student studied 9 hours and scored 5, because they were ill. You add this dot to the data. What happens to the best line?', ['Hardly anything. It is one dot', 'It tilts strongly towards the odd dot', 'It ignores dots that look wrong'], 1, 'Each miss is squared, so one miss of 80 points counts as much as 64 misses of 10. The line bends over backwards for it. Press “Add an odd student” in the lab.')}` },
    build: { h: 'A line, its misses, and one number for how bad it is', html: R`
<p>A line needs two numbers. The <b>slope</b> $w$ says how many extra points an extra hour brings. The <b>intercept</b> $b$ says what you would get with zero hours. Together they turn hours into a prediction:</p>
$$\hat y=w\,x+b$$
<p>The little hat on $\hat y$ means “predicted”. The real score is $y$. The gap between them, $\hat y-y$, is the <b>residual</b>: how far the line missed that student.</p>
<h3>Why square the misses?</h3>
<p>We want one number that says how bad the whole line is. Adding up the misses does not work, because +10 and −10 would cancel and a terrible line could look perfect. So we square each miss first. Squares are never negative, and a big miss costs far more than several small ones. The average of the squares is the <b>mean squared error</b>, or MSE. It is our first <b>loss</b>, a number that training makes small.</p>
${note('In the lab the squares are real squares. Their area is the loss.')}
<h3>Two ways to find the best line</h3>
<p>For a line, algebra gives the exact answer in one go: this is the <b>closed form</b>. The other way is to start anywhere, feel which way the loss goes down, and take a small step, again and again. That is <b>gradient descent</b>. It looks like the long way round. But the closed form exists for almost nothing except lines, and gradient descent works for everything, up to and including ChatGPT.</p>` },
    lab: { h: 'Fit the line yourself, then let the computer try', html: `<p>Drag the two square handles until the orange squares are as small as you can make them. Then press <b>Train</b>.</p>${lab('l5', svgBox('l5-svg', 'Students as dots, your line, and the squared misses'), `${bar(btn('train', 'Train', 'go'), btn('step', 'Step once'), btn('exact', 'Best line at once'), btn('reset', 'Reset', 'quiet'))}${statBox('l5-st')}${slider('l5-w', 'Slope $w$', -5, 20, .1, 2, 'slope')}${slider('l5-b', 'Intercept $b$', -20, 100, .5, 60, 'intercept')}${bar(btn('odd', 'Add an odd student', 'small'))}<p class="small">Drag a dot to move a student, or click an empty spot to add one.</p>`, ['Near the bottom, the loss barely changes when you move the line a little. Far away it changes a lot.', 'Training lands on the same line as the exact formula.', 'Add the odd student and train again. One dot drags the whole line down.'])}` },
    hand: { h: 'The exact answer for three points', html: hand('h5', [
      ['Find the middle', R`<p>The points are $(1,2)$, $(2,3)$ and $(3,7)$. The average $x$ is $2$, and the average $y$ is $12/3=4$. The best line always passes through $(2,4)$.</p>`],
      ['Measure from the middle', R`<p>$x$ minus its average: $-1,\;0,\;1$. $y$ minus its average: $-2,\;-1,\;3$.</p>`],
      ['The slope', R`<p>Multiply the pairs and add, then divide by the sum of the squared $x$ distances:</p>$$w=\frac{(-1)(-2)+(0)(-1)+(1)(3)}{(-1)^2+0^2+1^2}=\frac{5}{2}=\boxed{2.5}$$`],
      ['The intercept', R`<p>Make it pass through the middle: $b=4-2.5\times2=\boxed{-1}$.</p>`],
      ['How good is it?', R`<p>Predictions: $1.5,\;4,\;6.5$. Misses: $-0.5,\;1,\;-0.5$. Squared and averaged:</p>$$\cM{\mathcal L}=\frac{0.25+1+0.25}{3}=\boxed{${num(ML.mse(H3, 2.5, -1), 2)}}$$`]]) },
    maths: { parts: [
      ['Where the slope of the loss comes from', R`<p>Hold $b$ still and change $w$. For one student, the squared miss is $(wx_i+b-y_i)^2$. The chain rule says: slope of the square, times slope of what is inside.</p>$$${aligned([R`\frac{\partial\cM{\mathcal L}}{\partial w}&=\frac1n\sum_i 2(wx_i+b-y_i)\cdot x_i`, R`\frac{\partial\cM{\mathcal L}}{\partial b}&=\frac1n\sum_i 2(wx_i+b-y_i)\cdot 1`])}$$<p>In words: each student votes for a change, in proportion to how badly they were missed and how many hours they studied.</p>${needs('chain-rule', 'slopes and the chain rule')}`],
      ['The closed form, from setting both slopes to zero', () => { const f = ML.fitLine(S.p); return proof(R`<p>At the bottom of a valley the ground is flat, so both slopes are 0. From the second one:</p>$$${aligned([R`\sum_i(wx_i+b-y_i)=0&\;\Rightarrow\;b=\bar y-w\bar x`])}$$<p>So the line goes through the middle. Put that into the first one, and measure from the middle:</p>$$${aligned([R`\sum_i\bigl(w(x_i-\bar x)-(y_i-\bar y)\bigr)(x_i-\bar x)&=0`, R`w&=\frac{\sum_i(x_i-\bar x)(y_i-\bar y)}{\sum_i(x_i-\bar x)^2}`])}$$<p>The loss is a sum of squares, so it curves upwards everywhere and this flat point is the lowest one. $\square$</p>`, R`<p>Your ${S.p.length} students in the lab:</p>$$${aligned([R`\bar x&=${num(f.mx, 2)},\;\bar y=${num(f.my, 2)}`, R`w&=\frac{${num(f.sxy, 1)}}{${num(f.sxx, 1)}}=\boxed{${num(f.w, 2)}}`, R`b&=${num(f.my, 2)}-${num(f.w, 2)}(${num(f.mx, 2)})=\boxed{${num(f.b, 2)}}`])}$$`); }],
      ['Many features at once: the normal equation', R`<p>With several features, stack the students as rows of $\mathbf X$ (plus a column of ones for $b$). The slopes of the loss, all together, are</p>$$\nabla\cM{\mathcal L}=\frac2n\mathbf X^\top(\mathbf X\mathbf w-\mathbf y)=\mathbf 0\;\Rightarrow\;\mathbf w=(\mathbf X^\top\mathbf X)^{-1}\mathbf X^\top\mathbf y$$<p>Solving this costs time that grows with the cube of the number of features. For 20 features it is instant. For a million it is hopeless, which is one more reason to learn gradient descent.</p>`],
      ['Why squares and not plain distances?', R`<p>Suppose real scores are the line plus many small unrelated influences: sleep, luck, breakfast. Such sums follow the bell curve, so the chance of a miss $r$ is proportional to $e^{-r^2/2\sigma^2}$. The chance of all the misses together is the product, and its negative logarithm is</p>$$\frac{1}{2\sigma^2}\sum_ir_i^2+\text{a constant}$$<p>So the line with the smallest squared error is the line that makes the data most likely. If your data has wild outliers, that assumption is wrong, and the mean <em>absolute</em> error is a better choice. $\square$</p>${needs('logs', 'logarithms')}`]] },
    code: { programs: [{ name: 'scikit-learn', tabs: [
      ['Data', `import numpy as np

hours = np.array([[1], [2], [3.5], [5], [6.5], [8]])   # one row per student
score = np.array([32, 41, 48, 60, 69, 83])`, 'The same six students as in the lab. The inputs are a table even with one feature, because a second feature would be a second column.'],
      ['Train', `from sklearn.linear_model import LinearRegression

model = LinearRegression()
model.fit(hours, score)          # solves the normal equation
print("w =", model.coef_[0].round(2), " b =", model.intercept_.round(2))`, 'One line, and it should match “Best line at once” in the lab.'],
      ['Use', `print(model.predict([[5]]))      # a new student, five hours

from sklearn.metrics import mean_squared_error, r2_score
print("MSE:", round(mean_squared_error(score, model.predict(hours)), 2))
print("R2: ", round(r2_score(score, model.predict(hours)), 3))`, 'R² compares the loss with always guessing the average score. 1 is perfect and 0 is no better than the average.']] },
    { name: 'From scratch', tabs: [
      ['Data', `import numpy as np

x = np.array([1, 2, 3.5, 5, 6.5, 8])
y = np.array([32, 41, 48, 60, 69, 83])`, 'Plain arrays are enough.'],
      ['Train', `w, b, rate = 0.0, 0.0, 0.02
for step in range(5000):
    miss = w * x + b - y
    w -= rate * 2 * (miss * x).mean()
    b -= rate * 2 * miss.mean()
print(round(w, 2), round(b, 2))`, 'Four lines of gradient descent. It arrives at the same line.'],
      ['Use', `print(round(w * 5 + b, 1))`, 'A prediction is one multiplication and one addition.']] }] },
    check: [
      { q: 'Why do we square the misses instead of adding them as they are?', o: ['To make the numbers bigger', 'So that misses above and below the line cannot cancel', 'Because a line needs squares'], a: 1, why: 'Without squaring, a line that is 50 too high for half the students and 50 too low for the rest would score a perfect 0.' },
      { q: 'The model says w = 7. A student studies two hours more. What does the model predict?', o: ['7 more points', '14 more points', 'It depends on b'], a: 1, why: 'Each extra hour brings $w=7$ points, so two bring 14. The intercept shifts everyone equally and drops out of the comparison.', go: ['l5', 'Try it with the slope slider'] },
      { q: 'You want to predict the score after 60 hours of study with this line. Is that wise?', o: ['Yes. The line has no end', 'No. The data stops at 8 hours, and the real pattern may bend'], a: 1, why: 'The line would promise several hundred points out of 100. A model knows nothing about places where it has seen no data.' }],
    init() {
      const svg = $('#l5-svg'), P2 = P; let run;
      const draw = () => {
        const L = ML.mse(S.p, S.w, S.b), best = ML.fitLine(S.p), k = (P.X(1) - P.X(0)) / (P.Y(0) - P.Y(1)), f = x => S.w * x + S.b;
        const sq = S.p.map(([x, y]) => { const a = P.Y(y), b = P.Y(f(x)), h = Math.abs(a - b), dir = f(x) > y ? -1 : 1; return `<rect x="${dir > 0 ? P.X(x) : P.X(x) - h}" y="${Math.min(a, b)}" width="${h}" height="${h}" fill="${COL.zero}" fill-opacity=".14" stroke="${COL.zero}"/>`; }).join('');
        svg.innerHTML = P.draw(sq + P.line(f, COL.accent) + S.p.map((q, i) => mark(P.X(q[0]), P.Y(q[1]), 1, 7, `data-p="${i}"`)).join('') + [.4, 9.6].map((x, i) => { const y = clamp(P.Y(f(x)), P.T + 9, P.h - P.B - 9); return `<rect x="${P.X(x) - 9}" y="${y - 9}" width="18" height="18" fill="${COL.paper}" stroke="${COL.accent}" stroke-width="2.5" data-p="${100 + i}"/>`; }).join(''));
        $('#l5-st').innerHTML = stats([[L.toFixed(1), 'loss (MSE)', 'hot'], [best && ML.mse(S.p, best.w, best.b).toFixed(1), 'best possible'], [S.n, 'steps']]);
        $('#l5-w').value = S.w; $('#l5-b').value = S.b; setOut('l5-w', plain(S.w, 1)); setOut('l5-b', plain(S.b, 1));
      };
      /* steps on centred hours, so that the walk is quick for any set of students */
      const step = (n = 1) => { for (let i = 0; i < n; i++) { const m = ML.mean(S.p.map(q => q[0])), v = ML.variance(S.p.map(q => q[0])) || 1, e = S.p.map(([x, y]) => S.w * x + S.b - y), gw = 2 * ML.mean(e.map((q, j) => q * (S.p[j][0] - m))), g0 = 2 * ML.mean(e), c = S.b + S.w * m - .06 * g0; S.w -= .06 * gw / v; S.b = c - S.w * m; S.n++; } };
      run = runner($('#l5 [data-act=train]'), () => { step(1); draw(); const b = ML.fitLine(S.p); return ML.mse(S.p, S.w, S.b) - ML.mse(S.p, b.w, b.b) > .003 && S.n < 5000; });
      draggable(svg, P2, { move(i, x, y) { run.stop(); if (i < 100) S.p[i] = [+x.toFixed(1), Math.round(y)]; else { const o = i === 100 ? 9.6 : .4, me = i === 100 ? .4 : 9.6, yo = S.w * o + S.b; S.w = (y - yo) / (me - o); S.b = yo - S.w * o; } S.n = 0; draw(); }, add(x, y) { if (S.p.length < 20) { S.p.push([+x.toFixed(1), Math.round(y)]); S.n = 0; draw(); } } });
      onAct($('#l5'), { train: () => run.toggle(), step() { run.stop(); step(); draw(); }, exact() { run.stop(); const f = ML.fitLine(S.p); S.w = f.w; S.b = f.b; draw(); }, reset() { run.stop(); S.p = P0(); S.w = 2; S.b = 60; S.n = 0; draw(); }, odd() { S.p.push([9, 5]); S.n = 0; draw(); } });
      ['w', 'b'].forEach(k => $('#l5-' + k).addEventListener('input', e => { run.stop(); S[k] = +e.target.value; S.n = 0; draw(); })); draw(); initHand('h5');
    }
  });
}
