{
  const truth = x => 40 + 22 * Math.sin(x * .9) + (x > 6 ? 14 : 0), mk = (n, seed) => { const u = ML.rng(seed); return Array.from({ length: n }, (_, i) => { const x = (i + u()) * 10 / n; return [x, truth(x) + 8 * ML.gauss(u)]; }); }, TR = mk(32, 3), TE = mk(200, 12);
  const P = Plot({ x: [0, 10], y: [0, 100], xl: 'Hour of the day (from 8:00)', yl: 'Bikes rented', w: 520, h: 300 }), Q = Plot({ x: [0, 10], y: [-40, 40], xl: '', yl: 'What is left', w: 520, h: 190, ny: 4, B: 28 });
  let B, H; const HP = [[1, 10], [2, 12], [3, 20], [4, 22]], hb = 16, hr = HP.map(p => p[1] - hb);
  lesson('boosting', {
    lede: 'A forest asks a hundred experts at once. Boosting asks them one after another, and each only looks at what the others got wrong.', needs: ['decision-trees', 'gradient-descent'],
    why: { h: 'The method that wins on tables', html: `
<p>Most data in the world is not text or pictures. It is tables: loans, sales, sensor readings, hospital records. On such data the usual winner is still not a neural network, but a long row of small trees.</p>
<p>A random forest builds big trees independently and averages away their nerves. That lowers variance. But if every tree misses the same pattern, the average misses it too. Could a new tree <em>look at the mistakes so far</em> and work on those only?</p>
${guessBox('Every new tree corrects the remaining mistakes. What happens if you keep adding trees for ever?', ['It levels off, as a forest does', 'It starts to learn the noise and gets worse on new data', 'It becomes unstable and explodes'], 1, 'In the end the only mistakes left are luck, and the trees faithfully learn those too. Unlike a forest, boosting can overfit by adding trees. Press “Add 25” a few times in the lab and watch the orange curve.')}` },
    build: { h: 'Learn from what is left', html: R`
<p>Start with the dullest prediction possible: the average for everybody. Now look at each miss, truth minus prediction. These are the <b>residuals</b>, what is left to explain.</p>
<ol><li>Fit a small tree <em>to the residuals</em>, not to the original values.</li><li>Add a small part of its answer to the prediction, for example a tenth.</li><li>Work out the new residuals, and go again.</li></ol>
<p>Each tree is weak, often just one to six questions deep. It only has to point roughly the right way. A hundred small corrections add up to a strong model.</p>
<h3>Why only a tenth?</h3>
<p>That share is the <b>learning rate</b>, and it is the same idea as in lesson 6. A full step lets the first few trees decide nearly everything, odd points included. Small steps give later trees a chance to correct earlier ones. You need more trees, but the result is usually better.</p>
<h3>Where is the gradient?</h3>
<p>For the squared error, the residual <em>is</em> the downhill direction of the loss, up to a constant. So every tree is one step of gradient descent. But here we do not move weights. We move the predictions themselves. With another loss, take its downhill direction instead, and the same recipe does classification, ranking, or anything else. That is why it is called <b>gradient boosting</b>.</p>
<h3>Rate, depth and number of trees</h3>
<p>They work together. Halve the rate and you need about twice the trees. More depth lets one tree combine more columns, and also makes it easier to learn noise. The practical recipe: a small rate (0.05), modest depth (3 to 8), many trees, and <b>early stopping</b>, which means you stop when the error on held-out data has not improved for a while.</p>` },
    lab: { h: 'One small tree at a time', html: `${lab('l14', svgBox('l14-svg', 'Bike rentals and the prediction so far', 520, 300) + svgBox('l14-res', 'Residuals and the next tree', 520, 190), `${bar(btn('one', 'Add a tree', 'go'), btn('more', 'Add 25'), btn('reset', 'Reset', 'quiet'))}${slider('l14-r', 'Rate', .05, 1, .05, .3, 'learning rate')}${slider('l14-d', 'Depth', 1, 5, 1, 2, 'depth of each tree')}${statBox('l14-st')}<svg id="l14-err" class="plot" viewBox="0 0 520 200" role="img" aria-label="Error against the number of trees"></svg>${bar(btn('best', 'Back to the best number of trees', 'small'))}`, ['Below the main plot: the dots are what is left, and the blue steps are the next tree, fitted to them.', 'Set the rate to 1 and the depth to 5. Almost everything is learned in a few trees, noise included.', 'Changing the rate or depth starts again from the average.'])}
<h3>Forest or boosting?</h3>${table(['', 'Random forest', 'Gradient boosting'], [['Trees are built', 'side by side, independently', 'one after another'], ['Each tree is', 'deep, and nervous', 'small, and weak'], ['It mainly lowers', 'variance', 'bias'], ['More trees', 'never hurt', 'overfit in the end'], ['Needs tuning', 'hardly', 'yes: rate, depth, number of trees'], ['Best for', 'a quick, solid first result', 'squeezing out the last few percent']])}
<h3>Three libraries, one idea</h3>${table(['', 'What it is known for', 'Good first choice when'], [['XGBoost', 'Uses the curvature of the loss as well as its slope, and charges for every leaf', 'you want the most documented option'], ['LightGBM', 'Sorts values into bins and always grows the leaf that helps most, so it is very fast', 'you have many rows'], ['CatBoost', 'Turns categories into numbers without peeking at the row’s own label', 'you have many text categories, or no time to tune']])}` },
    hand: { h: 'Two rounds with four points', html: R`<p>$x=1,2,3,4$ and $y=10,12,20,22$. Trees may ask one question, and the rate is $0.5$.</p>${hand('h14', [
      ['Start with the average', R`<p>$\frac{10+12+20+22}{4}=16$. Residuals: $-6,\;-4,\;4,\;6$.</p>`],
      ['Tree 1', R`<p>The best question is “$x\le2.5$?”. Left it answers the average residual $-5$, right $+5$. Add half of it:</p>$$\hat y=13.5,\;13.5,\;18.5,\;18.5$$`],
      ['What is left now', R`<p>$-3.5,\;-1.5,\;1.5,\;3.5$. The mean squared error fell from $26$ to $${num((3.5 ** 2 + 1.5 ** 2) / 2, 2)}$.</p>`],
      ['Tree 2', R`<p>The same question wins again, with $-2.5$ and $+2.5$. Add half:</p>$$\hat y=12.25,\;12.25,\;19.75,\;19.75$$<p>Each round halves what this question can explain. A new question only takes over once this one is used up.</p>`]])}` },
    maths: { parts: [
      ['The residual is the downhill direction', R`<p>Treat the prediction $F_i$ for each row as something you may change freely. For the loss $\frac12(y_i-F_i)^2$:</p>$$-\frac{\partial\cM{\mathcal L}}{\partial F_i}=y_i-F_i=\text{residual}$$<p>For classification, $F$ is the log-odds and the loss is cross-entropy. From lesson 7 the slope is $\hat p_i-y_i$, so the downhill direction is $y_i-\hat p_i$: again truth minus prediction. The tree is needed because we also want corrections for rows we have <em>not</em> seen. It turns the list of wishes into a rule. $\square$</p>`],
      ['Why one full step per leaf is optimal for squares', R`<p>Within one leaf, all rows get the same correction $c$. Minimise $\sum(r_i-c)^2$: the slope $-2\sum(r_i-c)$ is zero at $c=\bar r$, the average residual. So a full step would clear the leaf's average completely, and the rate deliberately holds back.</p><p>After $m$ trees with the same leaf, the share left is $(1-\eta)^m$. With $\eta=0.1$ it takes ${Math.ceil(Math.log(.01) / Math.log(.9))} rounds to get under 1%. $\square$</p>`],
      ['What XGBoost adds: curvature and rent', R`<p>Use slope $g_i$ and curvature $h_i$ of the loss at the current prediction. A leaf with value $c$ changes the loss by about</p>$$\sum_{i\in\text{leaf}}\left(g_ic+\tfrac12h_ic^2\right)+\tfrac12\lambda c^2=Gc+\tfrac12(H+\lambda)c^2$$<p>with $G=\sum g_i$ and $H=\sum h_i$. This is a parabola, lowest at</p>$$c^*=-\frac{G}{H+\lambda},\qquad\text{with value }-\frac{G^2}{2(H+\lambda)}$$<p>So the gain of a split, minus a price $\gamma$ for the extra leaf, is</p>$$\tfrac12\left[\frac{G_L^2}{H_L+\lambda}+\frac{G_R^2}{H_R+\lambda}-\frac{(G_L+G_R)^2}{H_L+H_R+\lambda}\right]-\gamma$$<p>For squared error, $h_i=1$, so $H$ is the number of rows and with $\lambda=0$ we are back at the average residual. $\square$</p>`]] },
    code: { programs: [{ name: 'scikit-learn', tabs: [
      ['Data', `from sklearn.datasets import load_diabetes
from sklearn.model_selection import train_test_split

X, y = load_diabetes(return_X_y=True)     # 442 patients, 10 measurements
X_train, X_test, y_train, y_test = train_test_split(X, y, random_state=0)`, 'Predict how far the disease has progressed one year later. A small, noisy, honest data set.'],
      ['Train', `from sklearn.ensemble import GradientBoostingRegressor

model = GradientBoostingRegressor(
    learning_rate=0.05, max_depth=2, n_estimators=2000,
    validation_fraction=0.2, n_iter_no_change=20, random_state=0)
model.fit(X_train, y_train)
print("stopped after", model.n_estimators_, "trees")`, 'We allow 2,000 trees, but it stops when 20 in a row bring nothing on held-out rows. That is early stopping.'],
      ['Use', `from sklearn.dummy import DummyRegressor
from sklearn.ensemble import RandomForestRegressor

for name, m in [("average", DummyRegressor()),
                ("forest", RandomForestRegressor(random_state=0)), ("boosting", model)]:
    if name != "boosting": m.fit(X_train, y_train)
    print(f"{name:9s} R2 = {m.score(X_test, y_test):.3f}")`, 'On small, noisy data the two are close. Boosting pulls ahead as tables grow.']] },
    { name: 'XGBoost and LightGBM', tabs: [
      ['Data', `# pip install xgboost lightgbm
from sklearn.datasets import fetch_california_housing
from sklearn.model_selection import train_test_split

X, y = fetch_california_housing(return_X_y=True)   # downloads 20,640 districts once
X_tr, X_test, y_tr, y_test = train_test_split(X, y, random_state=0)
X_train, X_val, y_train, y_val = train_test_split(X_tr, y_tr, random_state=0)`, 'Three parts: train, validation for early stopping, and test.'],
      ['Train', `import lightgbm as lgb
import xgboost as xgb

x = xgb.XGBRegressor(n_estimators=3000, learning_rate=0.05, max_depth=6,
                     early_stopping_rounds=50)
x.fit(X_train, y_train, eval_set=[(X_val, y_val)], verbose=False)

g = lgb.LGBMRegressor(n_estimators=3000, learning_rate=0.05, num_leaves=31)
g.fit(X_train, y_train, eval_set=[(X_val, y_val)],
      callbacks=[lgb.early_stopping(50, verbose=False)])`, 'XGBoost limits depth. LightGBM limits the number of leaves, because it grows whichever leaf helps most.'],
      ['Use', `print("XGBoost ", round(x.score(X_test, y_test), 3), "trees:", x.best_iteration + 1)
print("LightGBM", round(g.score(X_test, y_test), 3), "trees:", g.best_iteration_)`, 'Expect the two to be nearly the same. Your data matters more than the brand.']] }] },
    check: [
      { q: 'What does the tenth tree learn to predict?', o: ['The original target', 'What the first nine together still get wrong', 'What the ninth tree got wrong, ignoring the others'], a: 1, why: 'The residual is always measured against the running total of all trees so far.', go: ['l14', 'Watch the lower plot'] },
      { q: 'Training error keeps falling and validation error has been rising for 200 trees. What now?', o: ['Add more trees until it falls again', 'Use the number of trees where validation was lowest', 'Raise the learning rate'], a: 1, why: 'That is early stopping. The trees after that point have been learning noise.', go: ['l14', 'Go back to the best number'] },
      { q: 'You have one hour and a new table of data. What is a sensible start?', o: ['A random forest as a baseline, then boosting', 'A large neural network', 'Boosting with rate 1'], a: 0, why: 'The forest needs almost no tuning and tells you what is possible. Then see whether boosting beats it.' }],
    init() {
      const host = $('#l14'), at = (t, k, x) => t.base + val('l14-r') * ML.sum(t.trees.slice(0, k).map(q => ML.regAt(q, x)));
      const fresh = () => { B = ML.boost(TR, val('l14-r'), val('l14-d')); H = [[B.err(TR), B.err(TE)]]; }, step = () => { B.add(); H.push([B.err(TR), B.err(TE)]); };
      const draw = () => {
        const n = B.trees.length, r = B.residual(), nx = ML.regTree(r, val('l14-d')), best = H.reduce((a, h, i) => (h[1] < H[a][1] ? i : a), 0);
        $('#l14-svg').innerHTML = P.draw(TR.map(p => `<circle cx="${P.X(p[0])}" cy="${P.Y(p[1])}" r="5" fill="${COL.soft}"/>`).join('') + P.line(B.at, COL.accent, '', 500));
        $('#l14-res').innerHTML = Q.draw(r.map(p => `<circle cx="${Q.X(p[0])}" cy="${Q.Y(p[1])}" r="4" fill="${COL.loss}"/>`).join('') + Q.line(x => ML.regAt(nx, x), COL.one, '', 500));
        const N = Math.max(20, n), E = Plot({ w: 520, h: 200, x: [0, N], y: [0, Math.ceil(Math.max(...H.map(h => Math.max(...h)))  / 100) * 100], xl: 'Trees', yl: 'Error (MSE)', ny: 3, L: 60, B: 42 }), l = k => linePath(H.map((h, i) => [E.X(i), E.Y(h[k])]));
        $('#l14-err').innerHTML = E.draw(`<path d="${l(0)}" fill="none" stroke="${COL.soft}" stroke-width="2.25" stroke-dasharray="5 4"/><path d="${l(1)}" fill="none" stroke="${COL.loss}" stroke-width="2.25"/><circle cx="${E.X(best)}" cy="${E.Y(H[best][1])}" r="5" fill="${COL.loss}"/>`, `<text x="${E.w - 20}" y="${E.T + 16}" text-anchor="end">solid: new days, dashed: known days</text>`);
        $('#l14-st').innerHTML = stats([[n, n === 1 ? 'tree' : 'trees'], [H[n][0].toFixed(0), 'error, known'], [H[n][1].toFixed(0), 'error, new', 'hot'], [best, 'best number']]); $('[data-act=more]', host).disabled = n >= 300; $('[data-act=best]', host).disabled = best === n;
      };
      onSlide(['l14-r', 'l14-d'], () => { fresh(); for (let i = 0; i < 3; i++) step(); draw(); });
      onAct(host, { one() { step(); draw(); }, more() { for (let i = 0; i < 25; i++) step(); draw(); }, reset() { fresh(); draw(); }, best() { const b = H.reduce((a, h, i) => (h[1] < H[a][1] ? i : a), 0); B.trees.length = b; H.length = b + 1; draw(); } }); initHand('h14');
    }
  });
}
