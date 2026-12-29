{
  /* flats: a price that truly depends on three of eight columns, plus noise. Two columns are near copies of each other */
  const NAMES = ['Size (m²)', 'Rooms', 'Age (years)', 'Lift', 'Floor', 'Door number', 'Day listed', 'Seller’s age'], TRUE = [2, .1, -1.5, 25, 0, 0, 0, 0];
  const make = (n, seed) => { const u = ML.rng(seed), g = () => ML.gauss(u); return Array.from({ length: n }, () => { const s = 65 + 20 * g(), x = [s, s / 22 + .35 * g(), 5 + 40 * u(), u() < .5 ? 1 : 0, 1 + Math.floor(u() * 8), 1 + Math.floor(u() * 90), 1 + Math.floor(u() * 28), 25 + 50 * u()]; return [x, 80 + ML.dot(x, TRUE) + 28 * g()]; }); };
  const TR = make(16, 11), TE = make(200, 5), sc = ML.scaler(TR.map(r => r[0])), Z = q => sc.f(q.map(r => r[0])), y = TR.map(r => r[1]), yt = TE.map(r => r[1]), my = ML.mean(y);
  const rmse = (M, X, t) => Math.sqrt(ML.mean(ML.linPred(M, X).map((p, i) => (p - t[i]) ** 2)));
  let kind = 'l2', scaled = 'yes'; const LAM = v => (v <= -2 ? 0 : 10 ** v), RAT = { l1: 1, l2: 0, en: .5 };
  const fit = (l, k = kind) => ML.elastic(scaled === 'yes' ? Z(TR) : TR.map(r => r[0]), y, l, RAT[k], 4000), XS = q => (scaled === 'yes' ? Z(q) : q.map(r => r[0]));
  const grid = Array.from({ length: 41 }, (_, i) => -2 + i * .1);
  /* penalty geometry: a tilted bowl around w* = (2.2, 0.7) */
  const G = Plot({ w: 480, h: 430, x: [-1.4, 3], y: [-1.4, 2.6], xl: 'Weight 1', yl: 'Weight 2', nx: 5, ny: 4 }), BO = [2.2, .7], A = [[1.4, .3], [.3, 1]], bowl = (a, b) => A[0][0] * (a - BO[0]) ** 2 + 2 * A[0][1] * (a - BO[0]) * (b - BO[1]) + A[1][1] * (b - BO[1]) ** 2;
  lesson('features-regularization', {
    lede: 'A model can only use what you hand it. This lesson is about preparing the inputs, and about stopping the model from trusting all of them.', needs: ['linear-regression', 'evaluation'],
    why: { h: 'Does the door number set the price?', html: `
<p>You want to predict the price of a flat. The listing gives you its size, age and whether there is a lift. It also gives you the door number, the day it was listed, and the age of the seller. You have only 16 flats to learn from, so you give the model everything and hope.</p>
<p>It will use everything. By pure luck, in these 16 flats, a higher door number goes with a slightly higher price, and the model takes that luck for a law. On the next 200 flats it pays for it.</p>
<p>Two repairs help. First, put all inputs on an equal footing. Second, make the model <b>pay for every weight it uses</b>, so it only keeps the ones that earn their place.</p>
${guessBox('One column holds size in square metres (30 to 110). Another holds whether there is a lift (0 or 1). A penalty punishes large weights. Which column suffers without scaling?', ['Size, because its numbers are large', 'Lift, because small numbers need a large weight to matter', 'Neither'], 1, 'To move the price by 25 thousand, the lift column needs a weight of 25, while size gets a similar effect from a weight of about 1. The penalty sees only the 25 and shrinks it. Switch scaling off in the lab and look at the lift.')}` },
    build: { h: 'Prepare the inputs, then charge rent', html: R`
<h3>Scaling</h3>
<p>To <b>standardise</b> a column, subtract its average and divide by its standard deviation (its typical distance from the average):</p>
$$z=\frac{x-\mu}{\sigma}$$
<p>Now every column has average 0 and typical size 1, whether it was metres or years. A weight of 3 means the same everywhere: 3 more for each typical step. Gradient descent likes it too, because the narrow ravine from lesson 6 becomes a round bowl.</p>
${note('Learn μ and σ from the training rows only, then reuse them on new rows. Computing them on all the data is leakage (lesson 4).')}
<h3>Words into columns</h3>
<p>A column that says “Bangkok, Chiang Mai, Phuket” cannot be multiplied. Numbering them 1, 2, 3 would claim that Phuket is three times Bangkok. Instead make one column per city, with a 1 in the right place and 0 elsewhere. This is <b>one-hot encoding</b>, and there is a small one to play with below the lab.</p>
<h3>Charging rent: regularization</h3>
<p>Add a second term to the loss, a price for having weights at all:</p>
$$\cM{\mathcal L}=\underbrace{\text{how badly we fit}}_{\text{data}}+\lambda\cdot\underbrace{\text{how large the weights are}}_{\text{penalty}}$$
<p>$\lambda$ (lambda) sets the rent. At 0 we are back to plain regression. When it is huge, every weight is priced out and the model predicts the average for everyone. The best value is somewhere between, and you find it with cross-validation.</p>
<ul class="plain"><li><b>Ridge, or L2,</b> charges the square of each weight. Large weights are very expensive and tiny ones almost free, so everything shrinks and nothing quite reaches zero. Two columns that say the same thing share the weight.</li>
<li><b>Lasso, or L1,</b> charges the plain size of each weight. Even the last little bit costs the same, so useless weights drop to <em>exactly</em> zero. It chooses the columns for you.</li>
<li><b>Elastic Net</b> mixes the two: it drops columns, but keeps groups of similar ones together.</li></ul>` },
    lab: { h: 'Raise the rent and see who moves out', html: `<p>Sixteen flats to learn from, eight columns. Only size, age and lift truly set the price, and rooms adds almost nothing beyond size. The last four columns are useless.</p>${lab('l8', `<div id="l8-bars"></div>${svgBox('l8-svg', 'Error on known and new flats against the strength of the penalty', 520, 230)}`, `${field('Penalty', seg('l8k', [['l2', 'Ridge (L2)'], ['l1', 'Lasso (L1)'], ['en', 'Elastic Net']], 'l2', 'kind of penalty'))}${slider('l8-l', 'Rent $\\lambda$', -2, 2, .1, -2, 'strength of the penalty')}${field('Scale the inputs', seg('l8s', [['yes', 'Yes'], ['no', 'No']], 'yes', 'scale the inputs'))}${statBox('l8-st')}${bar(btn('best', 'Find the best rent', 'go'), btn('reset', 'Reset', 'quiet'))}<p class="small">“New flats” are 200 rows the model never sees while learning.</p>`, ['With no rent, useless columns get weights too.', 'Lasso sets weights to exactly 0. Ridge only makes them small.', 'The error on known flats can only rise with the rent. On new flats it falls first.'])}
<h3>Why Lasso reaches zero and Ridge does not</h3>
<p>The rings show the fit, best at the cross. The shaded shape is the budget for the two weights: a diamond for L1, a disc for L2. The answer is the point in the budget with the best fit.</p>
${lab('l8g', svgBox('l8-geo', 'Loss rings and the budget shape', 480, 430), `${field('Budget shape', seg('l8g', [['l1', 'Diamond (L1)'], ['l2', 'Disc (L2)']], 'l1', 'budget shape'))}${slider('l8-t', 'Budget', .2, 3, .05, 1, 'budget for the weights')}${statBox('l8-s2')}`, ['The diamond has corners on the axes, and rings tend to touch a corner first. On a corner, one weight is exactly 0.', 'A disc has no corners. The touching point is almost never exactly on an axis.'])}
<h3>One-hot encoding</h3><p>Pick a city for each flat.</p><div class="lab" id="l8o"></div>` },
    hand: { h: 'Shrink one weight by hand', html: R`<p>One scaled column, and without a penalty the best weight is 3. The fit term is $\frac12(w-3)^2$, and the rent is $\lambda=1$.</p>${hand('h8', [
      ['Ridge', R`<p>Add $\frac12w^2$ and set the slope to zero: $(w-3)+w=0$, so $w=\frac{3}{1+1}=\boxed{1.5}$. Ridge <b>divides</b>.</p>`],
      ['Lasso', R`<p>Add $|w|$. For positive $w$ its slope is 1: $(w-3)+1=0$, so $w=\boxed{2}$. Lasso <b>subtracts</b>.</p>`],
      ['Now a useless column', R`<p>Its best weight without penalty is 0.4. Ridge gives $0.4/2=0.2$. Lasso would give $0.4-1=-0.6$, but on that side the penalty slopes the other way and pushes back up. So it stops at $\boxed{0}$.</p>`],
      ['Scale a value', R`<p>Flats average 65 m² with a standard deviation of 20. A flat of 95 m² becomes $\frac{95-65}{20}=\boxed{1.5}$: one and a half typical steps above average.</p>`]])}` },
    maths: { parts: [
      ['Ridge has a formula', R`<p>With all columns centred, set the slope of $\frac1{2n}\|\mathbf y-\mathbf X\mathbf w\|^2+\frac\lambda2\|\mathbf w\|^2$ to zero:</p>$$${aligned([R`-\tfrac1n\mathbf X^\top(\mathbf y-\mathbf X\mathbf w)+\lambda\mathbf w&=\mathbf 0`, R`(\mathbf X^\top\mathbf X+n\lambda\mathbf I)\,\mathbf w&=\mathbf X^\top\mathbf y`])}$$<p>The extra $n\lambda\mathbf I$ also repairs a practical problem. When two columns are copies, $\mathbf X^\top\mathbf X$ cannot be inverted. Adding a positive number to its diagonal always makes it invertible. $\square$</p>`],
      ['Lasso has a threshold', R`<p>For one scaled column with unpenalised best weight $\rho$, minimise $\frac12(w-\rho)^2+\lambda|w|$.</p><ul><li>If $w>0$: $w=\rho-\lambda$, which only makes sense when $\rho>\lambda$.</li><li>If $w<0$: $w=\rho+\lambda$, which needs $\rho<-\lambda$.</li><li>In between, the loss rises on both sides of 0, so $w=0$.</li></ul>$$w=\operatorname{sign}(\rho)\,\max(|\rho|-\lambda,\,0)$$<p>This is called soft thresholding. The lab applies it to one weight after another until nothing moves. $\square$</p>`],
      ['A penalty is a belief', R`<p>Suppose that before seeing any data you believe the weights are small, spread around 0 like a bell curve. Multiply that belief by the chance of the data, and take $-\ln$. The bell curve $e^{-w^2/2\tau^2}$ becomes $\frac{w^2}{2\tau^2}$: exactly ridge. If you believe in a sharp peak at 0 with long tails, $e^{-|w|/\tau}$, you get lasso. A larger $\lambda$ means a firmer belief in small weights.</p>${needs('probability', 'probability')}`]] },
    code: { programs: [{ name: 'A pipeline', tabs: [
      ['Data', `import numpy as np, pandas as pd

rng = np.random.default_rng(0)
n = 300
flats = pd.DataFrame({
    "size": rng.normal(65, 20, n), "age": rng.uniform(5, 45, n),
    "city": rng.choice(["Bangkok", "Chiang Mai", "Phuket"], n),
    "door": rng.integers(1, 90, n)})
price = (80 + 2 * flats["size"] - 1.5 * flats["age"]
         + flats["city"].map({"Bangkok": 60, "Chiang Mai": 0, "Phuket": 35})
         + rng.normal(0, 20, n))`, 'A mix of numbers and words, as real tables are. The door number is there on purpose, and it does nothing.'],
      ['Train', `from sklearn.compose import make_column_transformer
from sklearn.linear_model import LassoCV
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

prepare = make_column_transformer(
    (StandardScaler(), ["size", "age", "door"]),
    (OneHotEncoder(handle_unknown="ignore"), ["city"]))
model = make_pipeline(prepare, LassoCV(cv=5))

X_train, X_test, y_train, y_test = train_test_split(flats, price, random_state=0)
model.fit(X_train, y_train)`, 'The pipeline learns the averages from the training rows only and reuses them later, so nothing leaks. LassoCV finds the rent by cross-validation. scikit-learn calls it alpha.'],
      ['Use', `names = model[0].get_feature_names_out()
for name, w in zip(names, model[-1].coef_):
    print(f"{name:32s}{w:8.2f}")
print("R2 on new flats:", round(model.score(X_test, y_test), 3))`, 'Look for the door number. Its weight should be zero or close to it.']] }] },
    check: [
      { q: 'You have 500 columns and suspect that about 10 matter. Which penalty would you try first?', o: ['L1, because it removes columns', 'L2, because it is smoother', 'None. More columns are always better'], a: 0, why: 'L1 sets useless weights to exactly zero, so you can also read which columns survived.', go: ['l8', 'Raise the rent with Lasso'] },
      { q: 'You raise λ and the error on the training flats goes up. Is something wrong?', o: ['Yes, training error must fall', 'No. The model gives up some fit on purpose'], a: 1, why: 'The penalty trades a worse fit on known rows for a better one on new rows. Judge it on the new ones only.', go: ['l8', 'Compare the two error curves'] },
      { q: 'Why not number three cities 1, 2 and 3?', o: ['Computers count from 0', 'It invents an order and distances that do not exist', 'The numbers are too small'], a: 1, why: 'A linear model would be forced to put Chiang Mai exactly halfway between the other two.', go: ['l8o', 'See the one-hot table'] }],
    init() {
      const draw = () => {
        const l = LAM(val('l8-l')), m = fit(l), dead = m.w.filter(v => Math.abs(v) < 1e-9).length, eff = m.w.map((v, j) => (scaled === 'yes' ? v : v * sc.s[j])), MX = 70;
        const path = grid.map(v => { const q = fit(LAM(v)); return [v, rmse(q, XS(TR), y), rmse(q, XS(TE), yt)]; }), top = Math.ceil(Math.max(...path.map(p => Math.max(p[1], p[2]))) / 10) * 10;
        const P = Plot({ w: 520, h: 230, x: [-2, 2], y: [0, top], xl: 'Rent λ', yl: 'Typical error', nx: 4, ny: 4, B: 44, tx: v => (v === -2 ? '0' : `${plain(10 ** v, v < 0 ? 1 : 0)}`) });
        $('#l8-bars').innerHTML = `<div class="wbars" role="img" aria-label="Effect of each column">${NAMES.map((n, j) => { const v = eff[j], z = Math.abs(v) < 1e-9; return `<div class="wb${z ? ' off' : ''}"><span>${n}</span><i><u style="${v < 0 ? `right:50%;width:${Math.min(50, -v / MX * 50)}%` : `left:50%;width:${Math.min(50, v / MX * 50)}%`};background:${v < 0 ? COL.zero : COL.one}"></u></i><b>${z ? '0' : plain(v, 1)}</b></div>`; }).join('')}</div><p class="small">Effect on the price, in thousands, of one typical step in each column.</p>`;
        $('#l8-svg').innerHTML = P.draw(`<path d="${linePath(path.map(p => [P.X(p[0]), P.Y(p[1])]))}" fill="none" stroke="${COL.soft}" stroke-width="2" stroke-dasharray="5 4"/><path d="${linePath(path.map(p => [P.X(p[0]), P.Y(p[2])]))}" fill="none" stroke="${COL.loss}" stroke-width="2.5"/><path d="M${P.X(val('l8-l'))} ${P.T}V${P.h - P.B}" stroke="${COL.ink}" stroke-width="1.5"/>`, `<text x="${P.X(-1.9)}" y="${P.Y(path[1][2]) - 9}">new flats</text><text x="${P.X(-1.9)}" y="${P.Y(path[1][1]) + 19}">known flats</text>`);
        $('#l8-st').innerHTML = stats([[rmse(m, XS(TR), y).toFixed(1), 'error, known flats'], [rmse(m, XS(TE), yt).toFixed(1), 'error, new flats', 'hot'], [dead, 'weights at exactly 0']]); return path;
      };
      const show = v => (v <= -2 ? '0' : plain(10 ** v, v < 0 ? 2 : 1)); onSlide(['l8-l'], draw, { 'l8-l': show });
      onSeg($('#l8'), 'l8k', v => { kind = v; draw(); }); onSeg($('#l8'), 'l8s', v => { scaled = v; draw(); });
      onAct($('#l8'), { best() { const p = draw(), b = p.reduce((a, q) => (q[2] < a[2] ? q : a)); $('#l8-l').value = b[0]; setOut('l8-l', show(b[0])); draw(); }, reset() { kind = 'l2'; scaled = 'yes'; setSeg($('#l8'), 'l8k', 'l2'); setSeg($('#l8'), 'l8s', 'yes'); $('#l8-l').value = -2; setOut('l8-l', '0'); draw(); } });
      let g = 'l1'; const geo = () => {
        const t = val('l8-t'); let best = [Infinity, 0, 0]; const try_ = (a, b) => { const v = bowl(a, b); if (v < best[0] - 1e-12) best = [v, a, b]; };
        if ((g === 'l1' ? BO[0] + BO[1] : Math.hypot(...BO)) <= t) best = [0, ...BO]; else for (let i = 0; i <= 4000; i++) { if (g === 'l1') { const a = t * i / 4000; try_(a, t - a); try_(a, a - t); } else { const q = 2 * Math.PI * i / 4000; try_(t * Math.cos(q), t * Math.sin(q)); } }
        const ell = c => { let d = []; for (let i = 0; i <= 80; i++) { const q = 2 * Math.PI * i / 80, u = Math.cos(q), v = Math.sin(q), r = Math.sqrt(c / (A[0][0] * u * u + 2 * A[0][1] * u * v + A[1][1] * v * v)); d.push([G.X(BO[0] + r * u), G.Y(BO[1] + r * v)]); } return `<path d="${linePath(d)}z" fill="none" stroke="${COL.loss}" stroke-opacity=".5"/>`; };
        const shape = g === 'l1' ? `<path d="M${G.X(t)} ${G.Y(0)}L${G.X(0)} ${G.Y(t)}L${G.X(-t)} ${G.Y(0)}L${G.X(0)} ${G.Y(-t)}z"` : `<ellipse cx="${G.X(0)}" cy="${G.Y(0)}" rx="${G.X(t) - G.X(0)}" ry="${G.Y(0) - G.Y(t)}"`;
        $('#l8-geo').innerHTML = G.draw(`${shape} fill="${COL.oneBg}" fill-opacity=".8" stroke="${COL.one}" stroke-width="1.5"/>` + [.08, .4, 1, 1.9, 3.2, 5].map(ell).join('') + (best[0] > 0 ? ell(best[0]).replace('.5"', '1" stroke-width="2"') : '') + `<path d="M${G.X(BO[0]) - 6} ${G.Y(BO[1])}h12M${G.X(BO[0])} ${G.Y(BO[1]) - 6}v12" stroke="${COL.ink}" stroke-width="2"/><circle cx="${G.X(best[1])}" cy="${G.Y(best[2])}" r="7" fill="${COL.accent}" stroke="${COL.paper}" stroke-width="1.5"/>`);
        $('#l8-s2').innerHTML = stats([[Math.abs(best[1]) < 1e-9 ? '0' : plain(best[1], 2), 'weight 1'], [Math.abs(best[2]) < 1e-9 ? '0' : plain(best[2], 2), 'weight 2', Math.abs(best[2]) < 1e-9 ? 'ok' : '']]);
      };
      onSeg($('#l8g'), 'l8g', v => { g = v; geo(); }); onSlide(['l8-t'], geo);
      const C = ['Bangkok', 'Chiang Mai', 'Phuket'], pick = [0, 2, 1], oh = () => { $('#l8o').innerHTML = table(['Flat', 'City', ...C.map(c => `is ${c}`)], pick.map((k, i) => [i + 1, `<select aria-label="City of flat ${i + 1}" data-i="${i}">${C.map((c, j) => `<option value="${j}"${j === k ? ' selected' : ''}>${c}</option>`).join('')}</select>`, ...C.map((_, j) => (j === k ? '<b>1</b>' : '0'))])); };
      $('#l8o').addEventListener('change', e => { const i = +e.target.dataset.i; pick[i] = +e.target.value; oh(); $(`#l8o [data-i="${i}"]`).focus(); }); oh(); initHand('h8');
    }
  });
}
