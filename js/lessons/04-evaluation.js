{
  /* hours and scores: 10 for training, 9 held out, from one true curve plus noise */
  const u = ML.rng(11), truth = x => 28 + 62 * (1 - Math.exp(-x / 3.2)), sc = x => x / 5 - 1, TR = [], VA = [], big = (n, s) => { const r = ML.rng(s); return Array.from({ length: n }, () => { const x = .4 + r() * 9.2; return [x, truth(x) + ML.gauss(r) * 8]; }); };
  for (let i = 0; i < 10; i++) { const x = .4 + i * 1.02; TR.push([x, clamp(truth(x) + (u() - .5) * 26, 2, 98)]); } for (let i = 0; i < 9; i++) { const x = .9 + i * 1.02; VA.push([x, clamp(truth(x) + (u() - .5) * 26, 2, 98)]); }
  const F = Array.from({ length: 9 }, (_, i) => { const c = ML.polyfit(TR, i + 1, sc), e = p => Math.sqrt(ML.mean(p.map(([x, y]) => (ML.polyval(c, sc(x)) - y) ** 2))); return { c, tr: e(TR), va: e(VA) }; });
  const P1 = Plot({ x: [0, 10], y: [0, 120], xl: 'Hours studied', yl: 'Score' }), P2 = Plot({ h: 200, x: [.5, 9.5], y: [0, 40], xl: 'Flexibility (degree of the curve)', yl: 'Typical error', nx: 9, ny: 4, T: 8 });
  /* scores of a disease test: 30 ill among 300 */
  const g = ML.rng(5), Y = Array.from({ length: 300 }, (_, i) => +(i < 30)), RAW = Y.map(() => ML.gauss(g)); let sep = 1.6, thr = .5;
  const S = () => Y.map((y, i) => ML.sig(RAW[i] + (y ? sep / 2 : -sep / 2))), PR = Plot({ w: 300, h: 290, x: [0, 1], y: [0, 1], xl: 'False alarm rate', yl: 'Recall', L: 44, B: 40, nx: 4, ny: 4 });
  const PH = Plot({ w: 520, h: 230, x: [0, 1], y: [0, 40], xl: 'Score the test gives', yl: 'People', ny: 4 });
  /* choosing features before splitting: 40 rows of pure noise */
  function leak(seed) {
    const r = ML.rng(seed), n = 40, d = 500, k = 5, X = Array.from({ length: n }, () => Array.from({ length: d }, () => ML.gauss(r))), y = X.map((_, i) => i % 2);
    const pick = ids => { const a = ids.filter(i => y[i]), b = ids.filter(i => !y[i]); return Array.from({ length: d }, (_, j) => [Math.abs(ML.mean(a.map(i => X[i][j])) - ML.mean(b.map(i => X[i][j]))), j]).sort((p, q) => q[0] - p[0]).slice(0, k).map(p => p[1]); };
    const all = X.map((_, i) => i), once = pick(all), score = f => { let ok = 0; for (let fold = 0; fold < 5; fold++) { const te = all.filter(i => (i >> 1) % 5 === fold), tr = all.filter(i => (i >> 1) % 5 !== fold), use = f || pick(tr), c = [0, 1].map(l => use.map(j => ML.mean(tr.filter(i => y[i] === l).map(i => X[i][j])))); te.forEach(i => { const q = c.map(m => ML.sum(use.map((j, t) => (X[i][j] - m[t]) ** 2))); ok += +(q[1] < q[0]) === y[i]; }); } return ok / n; };
    return [score(once), score(null)];
  }
  const pc = v => `${Math.round(v * 100)}%`;
  lesson('evaluation', {
    lede: 'A model that remembers every example has learned nothing useful. This lesson is about catching it in the act.', needs: ['data-maths'],
    why: { h: 'Two students, one perfect score', html: `
<p>Two students practise with last year's exam paper. One works out how the questions function. The other memorises the answer key. Test them on last year's paper and both score 100%.</p>
<p>Hand them a <em>new</em> paper and the difference appears at once. Models are the same, and they are very good at memorising. So the first rule of evaluation is short: <b>never grade a model on the examples it learned from.</b></p>
${note('If you remember one lesson from this track, make it this one. Most wrong claims about AI in the news break this rule somewhere.')}
${guessBox('A disease affects 1 person in 100. A test that always answers “healthy” is right how often?', ['About half the time', '99% of the time', 'Never'], 1, 'It is 99% accurate, and it has never helped anybody. So a single number called accuracy can hide everything that matters. The second lab below takes this apart.')}` },
    build: { h: 'Three piles, two mistakes, four boxes', html: `
<h3>Split the data into three piles</h3>
<p>The <b>training</b> pile is for learning. The <b>validation</b> pile is for choosing between models, as often as you like. The <b>test</b> pile stays in a locked drawer until the very end, and you look at it once.</p>
<p>Why a third pile? Because choosing is also learning. Try fifty models and keep the one with the best validation score, and part of what you picked was luck. The test pile is the only one that has not been used to make any decision.</p>
<p>With little data, a fixed split wastes too much. <b>Cross-validation</b> cuts the data into, say, five parts, trains five times with a different part held back each time, and averages the five scores.</p>
<h3>Two ways to be wrong</h3>
<p>A model that is too simple misses the pattern. It does badly on old and new examples alike. That is <b>underfitting</b>, and the error it makes is called <b>bias</b>. A model that is too flexible learns the noise as well. It does brilliantly on old examples and badly on new ones. That is <b>overfitting</b>. Give it a slightly different training pile and it draws a very different curve, and that jumpiness is called <b>variance</b>.</p>
<p>More flexibility lowers bias and raises variance. Somewhere in between is the model you want, and only held-out data can tell you where.</p>
<h3>Four boxes instead of one number</h3>
<p>For yes-or-no answers there are four outcomes: right alarms, false alarms, missed cases, and correct all-clears. Two questions matter more than accuracy. <b>Precision</b>: when it raises the alarm, how often is it right? <b>Recall</b>: of the real cases, how many did it find? Making one better usually makes the other worse, and which one you care about depends on what a mistake costs.</p>` },
    lab: { h: 'Catch a model memorising', html: `${lab('l4-fit', svgBox('l4-a', 'Exam scores against hours, with a fitted curve') + svgBox('l4-b', 'Training error and validation error for each degree', 520, 200), `${slider('l4-d', 'Flexibility', 1, 9, 1, 1, 'degree of the curve')}${statBox('l4-s')}${say('l4-t')}${classLegend('used for training', 'held back')}`, ['The error on the training dots only ever goes down.', 'The error on the held-back dots goes down and then up, with a few bumps. The lowest point is the model to choose.', 'At 9 the curve passes through every training dot. That is memorising, and it shows between the dots.'])}
<h3>Move the alarm level</h3>
<p>300 people take a test, and 30 of them are ill. The test gives each a score from 0 to 1. You decide from which score on to raise the alarm.</p>
${lab('l4-roc', svgBox('l4-h', 'How many people get each score', 520, 230) + `<div class="cm" id="l4-cm"></div>`, `${slider('l4-th', 'Alarm from', .02, .98, .01, .5, 'threshold')}${slider('l4-se', 'Test quality', 0, 4, .1, 1.6, 'how far apart the groups are')}${statBox('l4-m')}${svgBox('l4-r', 'ROC curve', 300, 290)}`, ['Lower the alarm level. Recall rises, and precision falls as false alarms pile up.', 'The curve shows every alarm level at once. The area under it (AUC) is the chance that a random ill person scores above a random healthy one.', 'Set the quality to 0. The curve turns into the diagonal: guessing.'])}
<h3>The leak: getting 80% on pure noise</h3>
<p>Here is a mistake that has fooled published papers. The data is <b>random numbers</b>: 40 people, 500 measurements each, and labels that mean nothing. No model can honestly beat 50%. Now choose the 5 measurements that look best <em>before</em> splitting, and then cross-validate properly.</p>
<div class="lab" id="l4-leak"><div class="bar">${btn('run', 'Run 20 experiments')}</div><div class="stat" id="l4-ls" aria-live="polite"></div><p id="l4-lt">Each experiment makes new random data and scores it twice.</p></div>` },
    hand: { h: 'Score a test with ten patients', html: hand('h4', [
      ['Fill the four boxes', '<p>Ten patients, 4 are ill. The test raises 5 alarms: 3 for ill people and 2 for healthy ones. So 3 right alarms, 2 false alarms, $4-3=1$ missed case, and $10-3-2-1=4$ correct all-clears.</p>'],
      ['Accuracy', R`<p>Right answers over all answers: $(3+4)/10=0.70$.</p>`],
      ['Precision and recall', R`$$\text{precision}=\frac{3}{3+2}=0.60\qquad\text{recall}=\frac{3}{3+1}=0.75$$<p>Three in five alarms are real. One ill person in four is sent home.</p>`],
      ['One number that punishes imbalance', R`$$F_1=\frac{2\cdot0.60\cdot0.75}{0.60+0.75}=\boxed{${num(2 * .6 * .75 / 1.35, 3)}}$$<p>This is the harmonic mean. If either one is near 0, so is $F_1$. An ordinary average would let a perfect recall hide a terrible precision.</p>`]]) },
    maths: { parts: [
      ['Error = bias² + variance + noise', () => { const ds = [1, 3, 9], x0 = 5, B = 200; const r = ds.map(d => { const v = Array.from({ length: B }, (_, s) => { const c = ML.polyfit(big(14, s + 2), d, sc); return ML.polyval(c, sc(x0)); }).filter(Number.isFinite); return { d, b: (ML.mean(v) - truth(x0)) ** 2, v: ML.variance(v) }; }); return proof(R`<p>Let the truth be $y=f(x)+\varepsilon$, with noise of mean 0 and variance $\sigma^2$. Train on a random pile and predict $\hat f$. Write $m=\operatorname{E}[\hat f]$ for its average over many piles.</p>$$${aligned([R`\operatorname{E}[(y-\hat f)^2]&=\operatorname{E}[(f+\varepsilon-\hat f)^2]`, R`&=\sigma^2+\operatorname{E}[(f-\hat f)^2] \why{the noise is new, so it does not depend on the model}`, R`&=\sigma^2+\operatorname{E}[(f-m+m-\hat f)^2]`, R`&=\sigma^2+\underbrace{(f-m)^2}_{\text{bias}^2}+\underbrace{\operatorname{E}[(m-\hat f)^2]}_{\text{variance}}`])}$$<p>The middle term, $2(f-m)\operatorname{E}[m-\hat f]$, is zero because $\operatorname{E}[\hat f]=m$. $\square$</p>${needs('variance', 'variance')}`, `<p>Computed now from ${B} fresh piles of 14 students, at 5 hours:</p><table class="t"><thead><tr><th>Degree</th><th class="n">bias²</th><th class="n">variance</th></tr></thead><tbody>${r.map(q => `<tr><td>${q.d}</td><td class="n">${q.b.toFixed(1)}</td><td class="n">${q.v > 1e4 ? q.v.toExponential(1) : q.v.toFixed(1)}</td></tr>`).join('')}</tbody></table>`, 'Measured'); }],
      ['AUC is the chance of ranking a pair correctly', R`<p>Move the alarm level down one person at a time. An ill person moves the ROC curve up by $1/P$. A healthy person moves it right by $1/N$, and adds a strip of area $\frac1N\times(\text{height so far})$. The height so far is the share of ill people who scored higher than this healthy person.</p>$$\text{AUC}=\frac1N\sum_{\text{healthy }j}\frac{\#\{\text{ill }i:s_i>s_j\}}{P}=P(s_{\text{ill}}>s_{\text{healthy}})$$<p>That is a count over all pairs, divided by the number of pairs. $\square$ It does not depend on how rare the illness is, which is both its strength and its danger: with very rare cases, look at precision as well.</p>`],
      ['Why a rare disease ruins precision', R`<p>Recall 0.9, false alarm rate 0.05. With 1 ill person in 1000, out of 100,000 people:</p>$$${aligned([R`\text{right alarms}&=100\times0.9=90`, R`\text{false alarms}&=99{,}900\times0.05=4995`, R`\text{precision}&=\frac{90}{90+4995}=\boxed{${num(90 / 5085, 3)}}`])}$$<p>Fewer than 2 alarms in 100 are real, and the test is not bad. There are simply so many healthy people.</p>`],
      ['What k-fold cross-validation estimates', R`<p>Each of the $k$ models trains on $\frac{k-1}{k}$ of the data, so the average score is slightly pessimistic about a model trained on everything. More folds reduce that, and cost more time. Five or ten is the usual compromise. The one rule: <b>everything that learns from data belongs inside the fold</b>. That includes scaling, filling gaps and choosing features. The leak lab shows what happens otherwise.</p>`]] },
    code: { programs: [{ name: 'scikit-learn', tabs: [
      ['Data', `from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split

X, y = load_breast_cancer(return_X_y=True)
y = 1 - y                     # make 1 mean "malignant"

# lock the test pile away; stratify keeps the same share of cases in both
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, stratify=y, random_state=0)`, 'Real measurements from 569 tumour samples. The test part is not touched again until the last tab.'],
      ['Train', `from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score

# the scaler sits inside the pipeline, so each fold learns its own scaling
model = make_pipeline(StandardScaler(), LogisticRegression())
scores = cross_val_score(model, X_train, y_train, cv=5, scoring="recall")
print("Recall in each fold:", scores.round(2))
model.fit(X_train, y_train)`, 'The pipeline is what prevents the leak. Scaling before splitting would let the held-back fold influence training.'],
      ['Use', `from sklearn.metrics import classification_report, roc_auc_score

chance = model.predict_proba(X_test)[:, 1]
alarm = chance >= 0.3         # a low alarm level: missing a tumour costs more
print(classification_report(y_test, alarm, target_names=["benign", "malignant"]))
print("AUC:", round(roc_auc_score(y_test, chance), 3))`, 'The alarm level is a decision about costs. It is not something the model can choose for you.']] }] },
    check: [
      { q: 'Training error 2, validation error 31. What is going on, and what would help?', o: ['Underfitting: use a more flexible model', 'Overfitting: use a simpler model or more data', 'Nothing. A low training error is the goal'], a: 1, why: 'The gap between the two is the sign. Underfitting shows as <em>both</em> being high.', go: ['l4-fit', 'Set the slider to 9'] },
      { q: 'You run a filter that hides messages from children if they look harmful. What do you lose if you only watch precision?', o: ['Nothing. Precision covers it', 'You do not notice the harmful messages it missed', 'The filter becomes slower'], a: 1, why: 'Precision looks only at the messages it hid. The ones it missed count in recall.', go: ['l4-roc', 'Move the alarm level up'] },
      { q: 'You standardise the whole data set, then split it into training and test. Is this a problem?', o: ['Yes. The average of the test rows leaked into training', 'No. Scaling does not use the labels'], a: 0, why: 'Usually a small leak, but it is one: in real use you would not have tomorrow\'s rows to average. Fit the scaler on the training rows and apply it to the others.', go: ['l4-leak', 'Watch a bigger leak'] },
      { q: 'You tried 200 models and picked the one with the best validation score, 91%. What will the test score probably be?', o: ['91%', 'A little lower', 'A little higher'], a: 1, why: 'The best of 200 was partly the luckiest of 200. That is exactly why the test pile exists.' }],
    init(el) {
      onSlide(['l4-d'], () => {
        const d = val('l4-d'), f = F[d - 1];
        $('#l4-a').innerHTML = P1.draw(P1.line(x => (x < .2 ? NaN : ML.polyval(f.c, sc(x))), COL.ink, '', 400) + TR.map(p => mark(P1.X(p[0]), P1.Y(p[1]), 1, 7)).join('') + VA.map(p => mark(P1.X(p[0]), P1.Y(p[1]), 0, 7)).join(''));
        const pt = k => F.map((q, i) => [P2.X(i + 1), P2.Y(q[k])]);
        $('#l4-b').innerHTML = P2.draw(`<path d="M${P2.X(d)} 0V200" stroke="${COL.edge}" stroke-width="14" opacity=".45"/><path d="${linePath(pt('tr'))}" fill="none" stroke="${COL.one}" stroke-width="2.25"/><path d="${linePath(pt('va'))}" fill="none" stroke="${COL.zero}" stroke-width="2.25"/>${pt('tr').map(p => mark(...p, 1, 4)).join('')}${pt('va').map(p => mark(...p, 0, 5)).join('')}`);
        $('#l4-s').innerHTML = stats([[f.tr.toFixed(1), 'points off, training'], [f.va > 999 ? f.va.toExponential(1) : f.va.toFixed(1), 'points off, held back', 'hot']]);
        const best = F.indexOf(F.reduce((a, b) => (b.va < a.va ? b : a))) + 1; $('#l4-t').innerHTML = d < best ? (d === 1 ? '<b>Too stiff.</b> A straight line cannot follow a curve that flattens.' : 'Getting better on both.') : d === best ? '<b>This is the one to pick.</b> The lowest error on dots it has not seen.' : d < 9 ? 'The training error still falls, but the held-back error no longer follows.' : '<b>Memorised.</b> Every training dot is exact, and the new dots are far off.';
      });
      const roc = () => {
        sep = val('l4-se'); thr = val('l4-th'); const s = S(), c = ML.confusion(Y, s, thr), r = ML.rates(c), n = 20, H = [0, 1].map(k => Array.from({ length: n }, (_, b) => s.filter((v, i) => Y[i] === k && Math.min(n - 1, Math.floor(v * n)) === b).length));
        PH.y[1] = Math.max(20, Math.ceil(Math.max(...H[0].map((v, i) => v + H[1][i])) / 10) * 10);
        $('#l4-h').innerHTML = PH.draw(H[0].map((v, b) => { const x = PH.X(b / n) + 1, w = PH.X(1 / n) - PH.X(0) - 2, y0 = PH.Y(v), y1 = PH.Y(v + H[1][b]); return `<rect x="${x}" y="${y0}" width="${w}" height="${PH.Y(0) - y0}" fill="${COL.zeroBg}" stroke="${COL.zero}"/><rect x="${x}" y="${y1}" width="${w}" height="${y0 - y1}" fill="${COL.one}"/>`; }).join('') + `<path d="M${PH.X(thr)} 0V400" stroke="${COL.ink}" stroke-width="2" stroke-dasharray="6 4"/>`, `<text class="b" x="${clamp(PH.X(thr) + 7, 60, 440)}" y="28">alarm →</text>`);
        $('#l4-cm').innerHTML = `<div class="ok"><b>${c.tp}</b>ill, alarm</div><div class="no"><b>${c.fn}</b>ill, missed</div><div class="no"><b>${c.fp}</b>healthy, false alarm</div><div class="ok"><b>${c.tn}</b>healthy, left alone</div>`;
        $('#l4-m').innerHTML = stats([[pc(r.accuracy), 'accuracy'], [pc(r.precision), 'precision'], [pc(r.recall), 'recall'], [r.f1.toFixed(2), 'F1'], [ML.auc(Y, s).toFixed(2), 'AUC']]);
        $('#l4-r').innerHTML = PR.draw(`<path d="M${PR.X(0)} ${PR.Y(0)}L${PR.X(1)} ${PR.Y(1)}" stroke="${COL.edge}" stroke-dasharray="5 4"/><path d="${linePath(ML.roc(Y, s).map(p => [PR.X(p[0]), PR.Y(p[1])]))}" fill="none" stroke="${COL.one}" stroke-width="2.5"/><circle cx="${PR.X(r.fpr)}" cy="${PR.Y(r.recall)}" r="7" fill="${COL.ink}"/>`);
      };
      onSlide(['l4-th', 'l4-se'], roc);
      let seed = 1; onAct($('#l4-leak'), { run() { const r = Array.from({ length: 20 }, () => leak(seed++)); $('#l4-ls').innerHTML = stats([[pc(ML.mean(r.map(x => x[0]))), 'average, features chosen first', 'hot'], [pc(ML.mean(r.map(x => x[1]))), 'average, features chosen inside each fold']]); $('#l4-lt').innerHTML = 'The first number is an illusion. When the features were chosen, the choice had already seen the held-back people. Done honestly, the score falls back to guessing, which is the truth about random numbers.'; } });
      initHand('h4');
    }
  });
}
