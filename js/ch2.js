{
  const LIN0 = () => [[1, 32], [2, 41], [3.5, 48], [5, 60], [6.5, 69], [8, 83]], LOG0 = () => [[1, 0], [2, 0], [3, 0], [4, 1], [4.5, 0], [6, 1], [7, 1], [8.5, 1]];
  const S = { mode: 'lin', lin: { p: LIN0(), w: 1, b: 20, e: -2, h: [], n: 0 }, log: { p: LOG0(), w: 0, b: 0, e: -0.5, h: [], n: 0 }, run: false, sel: -1, nx: 5 };
  const D = () => S[S.mode], lr = () => 10 ** D().e, sig = z => 1 / (1 + Math.exp(-z)), lin = () => S.mode === 'lin';
  const pred = (x, d = D()) => (lin() ? d.w * x + d.b : sig(d.w * x + d.b));
  const lossAt = (w, b, d = D()) => d.p.reduce((s, [x, y]) => { if (lin()) return s + (w * x + b - y) ** 2; const z = w * x + b; return s + Math.max(z, 0) - z * y + Math.log1p(Math.exp(-Math.abs(z))); }, 0) / d.p.length;
  const grads = (d = D()) => { const k = lin() ? 2 : 1, n = d.p.length; let gw = 0, gb = 0; d.p.forEach(([x, y]) => { const e = pred(x, d) - y; gw += e * x; gb += e; }); return { gw: k * gw / n, gb: k * gb / n, k }; };
  function stepOnce() { const d = D(), g = grads(), a = lr(); d.w -= a * g.gw; d.b -= a * g.gb; d.n++; d.h.push(lossAt(d.w, d.b)); if (d.h.length > 1500) d.h = d.h.filter((_, i) => i % 2 === 0); }
  const W = 580, H = 420, PL = 50, PB = 44, PT = 14, PR = 14;
  const X = x => PL + (W - PL - PR) * x / 10, Y = y => (lin() ? PT + (H - PT - PB) * (1 - y / 100) : PT + 30 + (H - PT - PB - 60) * (1 - y));
  const iX = px => clamp((px - PL) / (W - PL - PR) * 10, 0, 10), iY = py => (1 - (py - PT) / (H - PT - PB)) * 100;
  function plot() {
    const d = D(); let s = '';
    for (let k = 0; k <= 10; k += 2) s += `<text x="${X(k)}" y="${H - 22}" text-anchor="middle">${k}</text><path d="M${X(k)} ${PT}V${H - PB}" stroke="#e8eaed"/>`;
    (lin() ? [0, 20, 40, 60, 80, 100] : [0, 0.5, 1]).forEach(v => { s += `<text x="${PL - 8}" y="${Y(v) + 5}" text-anchor="end">${lin() ? v : v === 0 ? 'fail' : v === 1 ? 'pass' : '0.5'}</text><path d="M${PL} ${Y(v)}H${W - PR}" stroke="#e8eaed"/>`; });
    s += `<text x="${(W + PL) / 2}" y="${H - 3}" text-anchor="middle">Hours studied</text>`;
    const pts = []; for (let i = 0; i <= 100; i++) { const v = pred(i / 10); if (Number.isFinite(v)) pts.push([X(i / 10), clamp(Y(v), -4000, 4000)]); }
    let g = '';
    d.p.forEach(([x, y]) => { const v = pred(x); if (Number.isFinite(v)) g += `<path d="M${X(x)} ${Y(y)}V${clamp(Y(v), -4000, 4000)}" stroke="#e11d48" stroke-width="1.5" opacity=".8"/>`; });
    if (pts.length > 1) g += `<path d="${linePath(pts)}" fill="none" stroke="#1c776b" stroke-width="2.5"/>`;
    if (!lin() && Math.abs(d.w) > 1e-6) { const c = -d.b / d.w; if (c > 0 && c < 10) g += `<path d="M${X(c)} ${PT}V${H - PB}" stroke="#15171c" stroke-dasharray="5 5"/><text x="${X(c) + 6}" y="${PT + 14}">boundary at ${c.toFixed(1)} h</text>`; }
    s += `<g clip-path="url(#w2-clip)">${g}</g>`;
    d.p.forEach(([x, y], i) => { s += `<circle cx="${X(x)}" cy="${clamp(Y(y), PT, H - PB)}" r="${S.sel === i ? 9 : 7}" fill="${S.sel === i ? '#15171c' : '#fff'}" stroke="#15171c" stroke-width="1.75" data-p="${i}" style="cursor:grab"/>`; });
    if (lin()) [0, 10].forEach((x, i) => { const v = pred(x); if (Number.isFinite(v)) s += `<rect x="${X(x) - 9}" y="${clamp(Y(v), PT, H - PB) - 9}" width="18" height="18" fill="#1c776b" stroke="#fff" stroke-width="2" data-hd="${i}" style="cursor:ns-resize"/>`; });
    return `<defs><clipPath id="w2-clip"><rect x="${PL}" y="${PT}" width="${W - PL - PR}" height="${H - PT - PB}"/></clipPath></defs><path d="M${PL} ${PT}V${H - PB}H${W - PR}" fill="none" stroke="#c6cad1"/>${s}`;
  }
  /* loss as a function of w alone, with the tangent at the current w */
  function slope() {
    const d = D(), g = grads(), w0 = d.w, L0 = lossAt(w0, d.b); if (!Number.isFinite(L0)) return '<p>The loss has overflowed. Press Reset and lower the learning rate.</p>';
    let best = w0; { let lo = w0 - 60, hi = w0 + 60; for (let k = 0; k < 80; k++) { const a = lo + (hi - lo) / 3, b = hi - (hi - lo) / 3; if (lossAt(a, d.b) < lossAt(b, d.b)) hi = b; else lo = a; } best = (lo + hi) / 2; }
    const half = Math.max(Math.abs(w0 - best) * 1.5, lin() ? 3 : 1), c = Math.abs(best - w0) > 40 ? w0 : best, a = c - half, b = c + half;
    const w = 400, h = 230, vals = []; for (let i = 0; i <= 80; i++) { const u = a + (b - a) * i / 80; vals.push([u, lossAt(u, d.b)]); }
    const lo = Math.min(...vals.map(v => v[1])), hi = Math.max(...vals.map(v => v[1])), sx = u => 14 + (w - 28) * (u - a) / (b - a), sy = v => 20 + (h - 60) * (1 - (v - lo) / (hi - lo || 1));
    const t = (b - a) * 0.2, dir = -Math.sign(g.gw), x0 = sx(w0), y0 = sy(L0), len = Math.min(70, 18 + Math.abs(lr() * g.gw) / (b - a) * (w - 28));
    return `<svg viewBox="0 0 ${w} ${h}" class="spark" style="max-width:none" role="img" aria-label="Loss against w. The slope at the current w is ${g.gw.toFixed(3)}"><path d="${linePath(vals.map(v => [sx(v[0]), sy(v[1])]))}" fill="none" stroke="#e11d48" stroke-width="2"/>
      <path d="M${sx(w0 - t)} ${sy(L0 - t * g.gw)}L${sx(w0 + t)} ${sy(L0 + t * g.gw)}" stroke="#15171c" stroke-width="1.5"/><circle cx="${x0}" cy="${y0}" r="7" fill="#15171c"/>
      ${Math.abs(g.gw) > 1e-3 ? `<path d="M${x0} ${h - 26}h${dir * len}" stroke="#1c776b" stroke-width="2.5"/><path d="M${x0 + dir * (len + 10)} ${h - 26}l${-dir * 13} -8v16z" fill="#1c776b"/>` : ''}<text x="${clamp(x0, 135, w - 135)}" y="${h - 4}" text-anchor="middle">${Math.abs(g.gw) <= 1e-3 ? 'flat: stop' : dir < 0 ? 'slope is positive, so w goes down' : 'slope is negative, so w goes up'}</text></svg>`;
  }
  const chunk = (terms, per) => { let o = ''; terms.forEach((t, i) => { o += (i ? (i % per === 0 ? R` \\ &\qquad\quad + ` : ' + ') : '') + t; }); return o; };
  function table() {
    const d = D();
    return `<table class="t"><thead><tr><th>${tex('i')}</th><th>${tex('x_i')} hours</th><th>${tex('y_i')} ${lin() ? 'score' : 'pass?'}</th><th class="n">${tex(lin() ? R`\hat y_i` : R`\hat p_i`)}</th><th class="n">${tex(lin() ? R`\hat y_i - y_i` : R`\hat p_i - y_i`)}</th><th class="n">${lin() ? tex(R`(\hat y_i - y_i)^2`) : 'loss of row ' + tex('i')}</th><th></th></tr></thead><tbody>${d.p.map(([x, y], i) => {
      const v = pred(x), l = lin() ? (v - y) ** 2 : -Math.log(y ? v : 1 - v);
      return `<tr class="${S.sel === i ? 'on' : ''}"><td>${i + 1}</td><td><input type="number" step="0.5" min="0" max="10" value="${+x.toFixed(2)}" data-px="${i}" aria-label="hours of point ${i + 1}"></td><td>${lin() ? `<input type="number" min="0" max="100" value="${+y.toFixed(1)}" data-py="${i}" aria-label="score of point ${i + 1}">` : `<select data-py="${i}" aria-label="result of point ${i + 1}"><option value="1"${y ? ' selected' : ''}>1 pass</option><option value="0"${y ? '' : ' selected'}>0 fail</option></select>`}</td><td class="n">${plain(v)}</td><td class="n">${plain(v - y)}</td><td class="n">${plain(l, lin() ? 2 : 3)}</td><td><button type="button" class="btn small quiet" data-act="del" data-i="${i}" ${d.p.length < 3 ? 'disabled' : ''}>Delete</button></td></tr>`;
    }).join('')}</tbody></table>`;
  }
  function liveMath() {
    const d = D(), n = d.p.length, L = lossAt(d.w, d.b), g = grads(), a = lr(), w1 = d.w - a * g.gw, b1 = d.b - a * g.gb, P = d.p, v = P.map(p => pred(p[0])), q = 3;
    const wd = num(d.w, q), sL = R`\cM{\mathcal{L}}`;
    $('#w2-l1').innerHTML = MathTex({ block: true, tex: aligned(lin() ? [
      R`\hat y_1 &= w x_1 + b`, R`&= (${wd})(${num(P[0][0])}) ${signed(d.b, q)}`, R`&= ${num(d.w * P[0][0], q)} ${signed(d.b, q)} = \boxed{${num(v[0], q)}} \why{the true score is ${num(P[0][1], 1)}}`] : [
      R`z_1 &= w x_1 + b = (${wd})(${num(P[0][0])}) ${signed(d.b, q)} = ${num(d.w * P[0][0] + d.b, q)}`, R`\hat p_1 &= \sigma(z_1) = \frac{1}{1 + e^{-(${num(d.w * P[0][0] + d.b, q)})}} = \boxed{${num(v[0], q)}} \why{probability of passing}`]) });
    $('#w2-l2').innerHTML = MathTex({ block: true, tex: aligned(lin() ? [
      R`${sL}(w,b) &= \frac{1}{n}\sum_{i=1}^{n}(\hat y_i - y_i)^2`,
      R`&= \frac{1}{${n}}\Bigl[ ${chunk(P.map((p, i) => `(${num(v[i])} - ${num(p[1])})^2`), 3)} \Bigr] \why{one bracket per row of the table}`,
      R`&= \frac{1}{${n}}\Bigl[ ${chunk(P.map((p, i) => num((v[i] - p[1]) ** 2)), 6)} \Bigr]`,
      R`&= \frac{${num(L * n)}}{${n}} = \boxed{${num(L)}}`] : [
      R`${sL}_{\text{BCE}} &= -\frac{1}{n}\sum_{i=1}^{n}\left[y_i \ln \hat p_i + (1-y_i)\ln(1-\hat p_i)\right]`,
      R`&= -\frac{1}{${n}}\Bigl[ ${chunk(P.map((p, i) => (p[1] ? R`\ln(${num(v[i], q)})` : R`\ln(1 - ${num(v[i], q)})`)), 4)} \Bigr] \why{only the true class survives}`,
      R`&= \frac{1}{${n}}\Bigl[ ${chunk(P.map((p, i) => num(-Math.log(p[1] ? v[i] : 1 - v[i]), q)), 6)} \Bigr] = \boxed{${num(L, 4)}}`]) });
    const e = P.map((p, i) => v[i] - p[1]), F = lin() ? `\\frac{2}{${n}}` : `\\frac{1}{${n}}`, hat = lin() ? R`\hat y_i` : R`\hat p_i`;
    $('#w2-l3').innerHTML = MathTex({ block: true, tex: aligned([
      R`\frac{\partial ${sL}}{\partial w} &= ${lin() ? R`\frac{2}{n}` : R`\frac{1}{n}`}\sum_{i=1}^{n}(${hat} - y_i)\,x_i`,
      R`&= ${F}\Bigl[ ${chunk(P.map((p, i) => `(${num(e[i])})(${num(p[0], 1)})`), 4)} \Bigr]`,
      R`&= ${F}\,(${num(e.reduce((s, x, i) => s + x * P[i][0], 0), q)}) = \boxed{${num(g.gw, q)}}`,
      R`\frac{\partial ${sL}}{\partial b} &= ${F}\Bigl[ ${chunk(e.map(x => `(${num(x)})`), 6)} \Bigr] = \boxed{${num(g.gb, q)}}`]) });
    $('#w2-l4').innerHTML = MathTex({ block: true, tex: aligned([
      R`w_{\text{new}} &= w_{\text{old}} - \alpha\,\frac{\partial ${sL}}{\partial w} = ${wd} - (${num(a, 4)})(${num(g.gw, q)}) = \boxed{${num(w1, q)}} \why{slope ${g.gw > 0 ? 'positive, so w decreases' : 'negative, so w increases'}}`,
      R`b_{\text{new}} &= b_{\text{old}} - \alpha\,\frac{\partial ${sL}}{\partial b} = ${num(d.b, q)} - (${num(a, 4)})(${num(g.gb, q)}) = \boxed{${num(b1, q)}}`,
      R`${sL}(w_{\text{new}}, b_{\text{new}}) &= ${num(lossAt(w1, b1), lin() ? 2 : 4)} \why{it was ${num(L, lin() ? 2 : 4)}}`]) });
  }
  let two = '1';
  function matForm() {
    const d = D(), A = two === '1' ? d.p.map(p => [p[0]]) : [[1, 6], [2, 8], [3.5, 5], [5, 7], [6.5, 8], [8, 6]], Wm = two === '1' ? [[d.w]] : [[6.5], [2]], b = [[two === '1' ? d.b : 15]];
    const C = Toy.raw.add(Toy.raw.matmul(A, Wm), b), log = two === '1' && !lin();
    mulExplorer($('#w2-ex'), { L: A, Rm: Wm, b, C, nL: R`\b{X}`, nR: R`\b{w}`, nb: 'b', nC: log ? R`\b{z}` : R`\hat{\b{y}}`, rows: A.map((_, i) => 'student ' + (i + 1)), rRows: two === '1' ? ['hours'] : ['hours', 'sleep'], sym: ['x', 'w', log ? 'z' : R`\hat y`, 'b'] });
  }
  /* polynomial capacity */
  const TR = [], VA = [];
  { const u = Toy.rng(11), f = x => 28 + 62 * (1 - Math.exp(-x / 3.2)); for (let i = 0; i < 10; i++) { const x = 0.4 + i * 1.02; TR.push([+x.toFixed(2), +clamp(f(x) + (u() - 0.5) * 26, 2, 98).toFixed(1)]); } for (let i = 0; i < 9; i++) { const x = 0.9 + i * 1.02; VA.push([+x.toFixed(2), +clamp(f(x) + (u() - 0.5) * 26, 2, 98).toFixed(1)]); } }
  const sc = x => x / 5 - 1;
  function polyfit(p, deg) { /* least squares by the normal equations on t = x/5 - 1 */
    const n = deg + 1, A = Array.from({ length: n }, () => new Array(n + 1).fill(0));
    p.forEach(([x, y]) => { const t = sc(x), q = Array.from({ length: n }, (_, k) => t ** k); for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) A[i][j] += q[i] * q[j]; A[i][n] += q[i] * y; } });
    for (let i = 0; i < n; i++) { let m = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[m][i])) m = r;[A[i], A[m]] = [A[m], A[i]]; for (let r = 0; r < n; r++) if (r !== i) { const f = A[r][i] / A[i][i]; for (let c = i; c <= n; c++) A[r][c] -= f * A[i][c]; } }
    return A.map((r, i) => r[n] / r[i]);
  }
  const pval = (c, x) => c.reduceRight((s, k) => s * sc(x) + k, 0), mse = (c, p) => p.reduce((s, [x, y]) => s + (pval(c, x) - y) ** 2, 0) / p.length;
  const FIT = Array.from({ length: 9 }, (_, i) => { const c = polyfit(TR, i + 1); return { c, tr: mse(c, TR), va: mse(c, VA) }; });
  function polyDraw(deg) {
    const f = FIT[deg - 1], w = 580, h = 340, x_ = x => 44 + (w - 56) * x / 10, y_ = y => 10 + (h - 44) * (1 - y / 110), pts = [];
    for (let i = 4; i <= 96; i++) { const x = i / 10; pts.push([x_(x), clamp(y_(pval(f.c, x)), -900, 1500)]); }
    $('#w2-poly').innerHTML = `<svg viewBox="0 0 ${w} ${h}" class="ax" role="img" aria-label="Degree ${deg} polynomial through the training points"><defs><clipPath id="w2-c2"><rect x="44" y="10" width="${w - 56}" height="${h - 44}"/></clipPath></defs><path d="M44 10V${h - 34}H${w - 12}" fill="none" stroke="#c6cad1"/>${[0, 50, 100].map(v => `<text x="38" y="${y_(v) + 4}" text-anchor="end">${v}</text>`).join('')}<text x="${w / 2}" y="${h - 8}" text-anchor="middle">Hours studied</text>
      <path d="${linePath(pts)}" clip-path="url(#w2-c2)" fill="none" stroke="#1c776b" stroke-width="2.5"/>${TR.map(p => `<circle cx="${x_(p[0])}" cy="${y_(p[1])}" r="5" fill="#15171c"/>`).join('')}${VA.map(p => `<circle cx="${x_(p[0])}" cy="${y_(p[1])}" r="5" fill="#fff" stroke="#e11d48" stroke-width="1.75"/>`).join('')}</svg><p class="small">Black dots train the curve. Red rings are held out and never used for fitting.</p>`;
    const mx_ = Math.max(...FIT.map(f => Math.min(f.va, 400)));
    $('#w2-polyr').innerHTML = `<div class="stat"><div><b>${f.tr.toFixed(1)}</b>error on training points</div><div><b style="color:#e11d48">${f.va < 1e5 ? f.va.toFixed(1) : f.va.toExponential(1)}</b>error on held-out points</div></div>
      <div class="caps">${FIT.map((q, i) => `<button type="button" data-deg="${i + 1}" aria-pressed="${i + 1 === deg}" aria-label="degree ${i + 1}, training error ${q.tr.toFixed(0)}, held-out error ${q.va.toFixed(0)}"><i style="height:${Math.max(2, 120 * q.tr / mx_)}px;background:#15171c"></i><i style="height:${120 * Math.min(q.va, 400) / mx_}px;background:#e11d48"></i><span>${i + 1}</span></button>`).join('')}</div><p class="small">Error for each degree, black for training and red for held-out${FIT.some(q => q.va > 400) ? ' (bars cut off at 400)' : ''}.</p>
      <p>${deg <= 1 ? '<b>Underfit.</b> A straight line cannot bend, so it is wrong on both sets.' : deg >= 7 ? '<b>Overfit.</b> The curve chases every black dot, noise included, and swings away from the red rings.' : '<b>A reasonable fit.</b> The curve follows the trend and ignores much of the noise.'}</p>
      <div class="tex-block">${tex(aligned([R`\hat y &= ${f.c.slice(0, 4).map((c, k) => (k ? signed(c, 1) : num(c, 1)) + (k ? `\\,t${k > 1 ? `^{${k}}` : ''}` : '')).join(' ')}${deg > 3 ? R` + \cdots ${signed(f.c[deg], 1)}\,t^{${deg}}` : ''}`, R`t &= \tfrac{x}{5} - 1 \why{rescaled hours}`]), true)}</div>`;
  }

  CHAPTERS.push({
    n: 2, id: 'machine-learning', nav: 'Machine learning',
    html: () => `
<div class="wrap">
${step(2, 1, 'When nobody can write the rule')}
<div class="duo"><div><p class="lede">People supply examples with known answers. The computer finds the numbers.</p>
<p>A student studied five hours. What score should you expect? No expert has a rule for that. But the teacher has last year's list of hours and scores.</p><p>So pick a simple shape, such as a line, and let the examples choose where it goes.</p></div><svg class="art" viewBox="0 0 460 250" aria-hidden="true"><path d="M30 10V225H445" fill="none" stroke="#c6cad1"/><path d="M40 205 430 30" stroke="currentColor" stroke-width="2.5"/>${[[70, 160], [130, 185], [190, 112], [250, 128], [320, 55], [385, 72]].map(([x, y]) => { const l = 205 - (x - 40) * 175 / 390; return `<path d="M${x} ${y}V${l}" stroke="#e11d48" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="7" fill="#fff" stroke="#15171c" stroke-width="1.75"/>`; }).join('')}</svg></div>

${step(2, 2, 'Fit a line, first by hand')}
<p>Drag the two green squares until the red gaps are as short as you can make them. Then press <b>Train</b> and see who did better.</p>
<div class="lab" id="w2-lab"><div class="bar">${seg('w2mode', [['lin', 'Predict the score'], ['log', 'Predict pass or fail']], 'lin', 'task')}</div>
<div class="lab-g"><div><svg id="w2-plot" class="ax" viewBox="0 0 ${W} ${H}" role="application" aria-label="Scatter plot. The table under it edits the same points."></svg>
<div class="bar">${btn('step', 'Step once')}${btn('train', 'Train', 'go')}${btn('reset', 'Reset', 'quiet')}<span id="w2-out" class="bar" style="margin:0">${btn('outlier', 'Add an outlier')}</span></div></div>
<div><div class="stat" id="w2-stat"></div>${slider('w2-w', 'Slope $w$', -5, 20, 0.01, 1, 'slope w')}${slider('w2-b', 'Intercept $b$', -40, 100, 0.1, 20, 'intercept b')}${slider('w2-lr', 'Rate $\\alpha$', -4, -1, 0.01, -2, 'learning rate, logarithmic')}<p id="w2-msg" class="small" role="status"></p><h4>Loss curve</h4><div id="w2-loss"></div></div></div>
${full('Edit the students in a table', '<p class="small">You can also click empty space in the plot to add a student, or drag a dot.</p><div class="scroll" id="w2-table"></div>')}</div>
<div id="w2-pred"></div>

${step(2, 3, 'Training is walking downhill')}
<p>Every red gap is a mistake. Square the gaps, average them, and one number says how wrong the line is. Training feels which way that number slopes, takes a small step down, and repeats.</p>
<p>The learning rate $\\alpha$ is the length of the step. Too short and you creep. Too long and you jump over the valley. Push $\\alpha$ to its maximum on the previous screen and watch the loss explode.</p>
${remember('Machine learning means choosing the shape of the answer yourself and letting the slope of the error choose the numbers.')}

${step(2, 4, 'The maths, with your points in it')}
<p>These numbers come from your line on screen 2, set to <b class="w2-task"></b>. Open one part at a time.</p>
<h3>1. Predict</h3>
${eq('2.1', R`\hat{y}_i = w\,x_i + b`, [['x_i', 'hours studied by student $i$'], [R`\hat y_i`, 'predicted score of student $i$'], ['w', 'slope: extra points per extra hour'], ['b', 'intercept: score with zero hours']])}
<div id="w2-l1"></div>
<p>All students at once, as one matrix equation. Each row of $\\b{X}$ is one student.</p>
${eq('2.2', R`\hat{\b{y}} = \b{X}\,\b{w} + b`, [[R`\b{X} \in \mathbb{R}^{n \times m}`, '$n$ students, $m$ features'], [R`\b{w} \in \mathbb{R}^{m \times 1}`, 'one weight per feature'], [R`\hat{\b{y}} \in \mathbb{R}^{n \times 1}`, 'one prediction per student']])}
<div class="lab"><div class="bar">${seg('w2two', [['1', 'Your points, one feature'], ['2', 'Example with two features']], '1', 'features')}</div><div id="w2-ex"></div></div>
<h3>2. Measure how wrong it is</h3>
${eq('2.3', R`\cM{\mathcal{L}}(w, b) = \frac{1}{n}\sum_{i=1}^{n}\left(\hat{y}_i - y_i\right)^2`, [[R`\cM{\mathcal{L}}`, 'the loss, here the mean squared error'], ['n', 'number of students'], ['y_i', 'the true score']])}
<p>For pass or fail, a straight line is the wrong shape because a probability must stay between 0 and 1. Logistic regression bends the line with the sigmoid function and uses a loss made for probabilities.</p>
${eq('2.4', R`z = w x + b, \qquad \hat{p} = \sigma(z) = \frac{1}{1 + e^{-z}}`, [[R`z`, 'the raw score, any real number'], [R`\hat p`, 'the predicted probability of passing']])}
${eq('2.5', R`\cM{\mathcal{L}_{\text{BCE}}} = -\frac{1}{n}\sum_{i=1}^{n}\left[\,y_i \ln(\hat{p}_i) + (1 - y_i)\ln(1 - \hat{p}_i)\,\right]`, [[R`y_i \in \{0,1\}`, '1 = passed, 0 = failed, so one of the two terms is always zero'], [R`-\ln(\hat p)`, 'near 0 when confident and right, huge when confident and wrong']])}
${callout('ex', 'the loss of your line', '<div id="w2-l2"></div>')}
<h3>3. Find the slope of the loss</h3>
<div class="cols"><div><p>Freeze $b$ and move only $w$. The loss traces a valley. The black tangent is the derivative at your current $w$. If it rises to the right, the way down is left, so we <b>subtract</b> the slope.</p></div><div id="w2-slope"></div></div>
${eq('2.6', R`\frac{\partial \cM{\mathcal{L}}}{\partial w} = \frac{2}{n}\sum_{i=1}^{n}(\hat{y}_i - y_i)\,x_i, \qquad \frac{\partial \cM{\mathcal{L}}}{\partial b} = \frac{2}{n}\sum_{i=1}^{n}(\hat{y}_i - y_i)`, [[R`\frac{\partial \mathcal{L}}{\partial w}`, 'how much the loss rises if $w$ rises a little']])}
${full('Show full derivation: where the 2 and the $x_i$ come from', MathTex({ block: true, tex: aligned([R`\frac{\partial \mathcal{L}}{\partial w} &= \frac{\partial}{\partial w}\,\frac{1}{n}\sum_{i=1}^{n}(\hat y_i - y_i)^2`, R`&= \frac{1}{n}\sum_{i=1}^{n} 2(\hat y_i - y_i)\cdot\frac{\partial \hat y_i}{\partial w} \why{by the chain rule}`, R`&= \frac{2}{n}\sum_{i=1}^{n} (\hat y_i - y_i)\,x_i \why{since $\hat y_i = w x_i + b$ has slope $x_i$ in $w$}`]) }) + '<p>For $b$ the last factor is 1 instead of $x_i$. In matrix form both follow from one product: $\\frac{2}{n}\\b{X}^{\\top}(\\hat{\\b{y}} - \\b{y})$, with shapes ' + badge('[m × n] · [n × 1] = [m × 1]') + '.</p>')}
${full('Show full derivation: the logistic gradient', MathTex({ block: true, tex: aligned([R`\frac{\partial \mathcal{L}_i}{\partial \hat p_i} &= \frac{\hat p_i - y_i}{\hat p_i (1 - \hat p_i)}, \qquad \frac{\partial \hat p_i}{\partial z_i} = \hat p_i(1 - \hat p_i)`, R`\frac{\partial \mathcal{L}_i}{\partial z_i} &= \frac{\hat p_i - y_i}{\hat p_i (1 - \hat p_i)}\cdot \hat p_i(1 - \hat p_i) = \hat p_i - y_i \why{everything else cancels}`, R`\frac{\partial \mathcal{L}}{\partial w} &= \frac{1}{n}\sum_{i=1}^{n}(\hat p_i - y_i)\,x_i`]) }) + '<p>Remember "prediction minus truth". The same expression returns at the top of the Transformer in Eq.(4.17).</p>')}
${callout('ex', 'the gradient at your line', '<div id="w2-l3"></div>')}
<h3>4. Take one step downhill</h3>
${eq('2.7', R`w_{\text{new}} = w_{\text{old}} - \alpha\,\frac{\partial \cM{\mathcal{L}}}{\partial w}, \qquad b_{\text{new}} = b_{\text{old}} - \alpha\,\frac{\partial \cM{\mathcal{L}}}{\partial b}`, [[R`\alpha`, 'the learning rate, the length of a step']])}
${callout('ex', 'your next step', `<div id="w2-l4"></div><div class="bar">${btn('step2', 'Apply this step', 'go')}</div>`)}
<h2 class="plain" id="w2-fit">Learning is not memorising</h2>
<p>A curve that bends more always gets closer to the points it was trained on. Press <b>Overfit</b>, then look at the error on points it has never seen.</p>
<div class="lab" id="w2-ov"><div class="bar">${btn('d1', 'Underfit')}${btn('d3', 'About right')}${btn('d9', 'Overfit')}</div><div class="lab-g"><div id="w2-poly"></div><div id="w2-polyr"></div></div></div>
${callout('key', '', '<p>Judge a model on data it has never seen. A low training error with a high held-out error means it memorised instead of learned.</p>')}

${step(2, 5, 'Data, training and use')}
<div class="cols three"><div><h3>(a) Building the data</h3><p>Collect pairs $(x_i, y_i)$ where the answer is already known. Clean out typing errors, choose the features, and set some rows aside as held-out data before training starts.</p></div>
<div><h3>(b) Training</h3><p>Repeat: predict with Eq.(2.1), measure with Eq.(2.3), differentiate with Eq.(2.6), update with Eq.(2.7). Only $w$ and $b$ change. The data never does.</p></div>
<div><h3>(c) Inference</h3><p>Freeze $w$ and $b$. A new student arrives with no known score. Only Eq.(2.1) runs: no loss, no derivative, no update.</p></div></div>
<div class="lab"><h3>Inference with your trained numbers</h3>${slider('w2-nx', 'New student: hours', 0, 10, 0.1, 5, 'hours studied by the new student')}<div id="w2-inf"></div></div>

${step(2, 6, 'The loop as code')}
${codeFrame('w2-code', `<div class="bar">${seg('w2lib', [['np', 'From scratch, NumPy'], ['sk', 'scikit-learn shortcut']], 'np', 'library')}</div>`)}
</div>`,
    init(el) {
      const svg = $('#w2-plot'); let lib = 'np', dirty = true, raf = 0;
      const syncSl = () => { const d = D(); [['w', 3], ['b', 2]].forEach(([k, dp]) => { $('#w2-' + k).value = d[k]; setOut('w2-' + k, plain(d[k], dp)); }); $('#w2-lr').value = d.e; setOut('w2-lr', plain(lr(), lr() < 0.01 ? 4 : 3)); };
      function fast() {
        const d = D(), L = lossAt(d.w, d.b); svg.innerHTML = plot(); syncSl();
        $('#w2-stat').innerHTML = `<div><b>${plain(L, lin() ? 1 : 3)}</b>loss</div><div><b>${d.n}</b>steps</div>`;
        $('#w2-loss').innerHTML = spark(d.h.length ? d.h : [L], { label: 'Loss', x: 'step' }).replace(new RegExp(`${Math.max(d.h.length - 1, 0)} steps</text>`), `${d.n} steps</text>`);
      }
      function code() {
        const d = D(), xs = d.p.map(p => +p[0].toFixed(2)), ys = d.p.map(p => +p[1].toFixed(1)), a = +lr().toPrecision(3), LI = lin();
        const map = {
          data: { label: 'The examples', tex: R`(x_i, y_i),\; i = 1 \dots ${d.p.length}`, note: 'Your points from the lab.', go: [['w2-table', 'Show the table']] }, init: { label: 'Starting guess', tex: R`w = 0,\; b = 0`, go: [['w2-plot', 'Show the line']] },
          pred: { label: 'Predict', tex: LI ? R`\hat{\b{y}} = \b{x}\,w + b` : R`\hat{\b{p}} = \sigma(\b{x}\,w + b)`, go: [[LI ? 'eq-2-1' : 'eq-2-4', LI ? 'Show Eq. (2.1)' : 'Show Eq. (2.4)'], ['w2-plot', 'Show the line']] },
          loss: { label: 'Loss', tex: LI ? R`\mathcal{L} = \frac{1}{n}\sum_i (\hat y_i - y_i)^2` : R`\mathcal{L} = -\frac{1}{n}\sum_i [y_i \ln \hat p_i + (1-y_i)\ln(1-\hat p_i)]`, go: [[LI ? 'eq-2-3' : 'eq-2-5', LI ? 'Show Eq. (2.3)' : 'Show Eq. (2.5)'], ['w2-loss', 'Show the loss curve']] },
          grad: { label: 'Gradients', tex: LI ? R`\frac{\partial \mathcal{L}}{\partial w} = \frac{2}{n}\sum_i (\hat y_i - y_i)\,x_i` : R`\frac{\partial \mathcal{L}}{\partial w} = \frac{1}{n}\sum_i (\hat p_i - y_i)\,x_i`, go: [['eq-2-6', 'Show Eq. (2.6)'], ['w2-slope', 'Show the tangent']] },
          upd: { label: 'Update', tex: R`w \leftarrow w - \alpha\,\frac{\partial \mathcal{L}}{\partial w}`, go: [['eq-2-7', 'Show Eq. (2.7)'], ['w2-l4', 'Show your next step']] }, inf: { label: 'Inference', tex: R`\hat y = w \cdot ${S.nx} + b`, go: [['w2-inf', 'Show the new student']] }
        };
        const head = `x = np.array(${JSON.stringify(xs).replace(/,/g, ', ')})\ny = np.array(${JSON.stringify(ys).replace(/,/g, ', ')})`;
        const N = LI ? 20000 : 5000;
        const np = [['', 'import numpy as np\n'], ['data', head], ['init', `w, b = 0.0, 0.0\nalpha = ${a}\nn = len(x)`], ['', `\nfor step in range(${N}):`], ['pred', LI ? '    y_hat = x * w + b                          # predict' : '    p_hat = 1 / (1 + np.exp(-(x * w + b)))     # predict'],
          ['loss', LI ? '    loss = np.mean((y_hat - y) ** 2)           # loss' : '    loss = -np.mean(y * np.log(p_hat) + (1 - y) * np.log(1 - p_hat))'], ['grad', LI ? '    dw = 2 / n * np.sum((y_hat - y) * x)       # gradients\n    db = 2 / n * np.sum(y_hat - y)' : '    dw = np.mean((p_hat - y) * x)              # gradients\n    db = np.mean(p_hat - y)'], ['upd', '    w -= alpha * dw                            # update\n    b -= alpha * db'], ['', ''], ['inf', LI ? `print(w, b, loss)\nprint("new student:", w * ${S.nx} + b)` : `print(w, b, loss)\nprint("new student:", 1 / (1 + np.exp(-(w * ${S.nx} + b))))`]];
        const sk = [['', `import numpy as np\nfrom sklearn.linear_model import ${LI ? 'LinearRegression' : 'LogisticRegression'}\n`], ['data', head + '\n'], ['init', `model = ${LI ? 'LinearRegression()' : 'LogisticRegression(C=np.inf)   # no extra penalty, same loss as ours'}`], ['upd', 'model.fit(x.reshape(-1, 1), y)      # predict, loss, gradients, update'], ['inf', LI ? `print(model.predict([[${S.nx}]]))` : `print(model.predict_proba([[${S.nx}]]))`]];
        map.upd = lib === 'sk' ? { label: 'The whole loop in one call', tex: R`\min_{w,\,b}\; \mathcal{L}(w, b)`, note: LI ? 'scikit-learn solves least squares directly, and reaches the same minimum your loop walks to.' : 'scikit-learn uses a faster optimiser, and heads for the same minimum.', go: [['eq-2-7', 'Show Eq. (2.7)']] } : map.upd;
        const h = $('#w2-code'), f = h.cloneNode(false); h.replaceWith(f); codePanel(f, { blocks: lib === 'np' ? np : sk, map }); $$('.code-hit').forEach(x => x.classList.remove('code-hit'));
      }
      function slow() {
        $('#w2-table').innerHTML = table(); liveMath(); $('#w2-slope').innerHTML = slope(); matForm(); code(); inf();
        $$('.w2-task').forEach(x => { x.textContent = lin() ? 'predicting the score' : 'predicting pass or fail'; });
      }
      function inf() { const d = D(), v = pred(S.nx); setOut('w2-nx', S.nx); $('#w2-inf').innerHTML = MathTex({ block: true, tex: lin() ? R`\hat y = (${num(d.w, 3)})(${S.nx}) ${signed(d.b, 3)} = \boxed{${num(v, 1)}}` : R`\hat p = \sigma\bigl((${num(d.w, 3)})(${S.nx}) ${signed(d.b, 3)}\bigr) = \boxed{${num(v, 3)}}` }); }
      const all = () => { fast(); slow(); };
      const msg = t => { $('#w2-msg').innerHTML = t; };
      const stop = () => { S.run = false; cancelAnimationFrame(raf); $('[data-act=train]', el).textContent = 'Train'; };
      const check = () => { const d = D(); if (!Number.isFinite(lossAt(d.w, d.b)) || lossAt(d.w, d.b) > 1e9) { msg('<b>Diverged.</b> Each step jumped over the valley and landed higher. Press Reset and use a smaller rate.'); return true; } return false; };
      function loop() {
        if (!S.run) return; const d = D();
        for (let k = 0; k < 25; k++) { stepOnce(); if (!(lossAt(d.w, d.b) < 1e9)) break; }
        fast(); const g = grads();
        if (check() || (Math.hypot(g.gw, g.gb) < (lin() ? 1e-3 : 1e-4))) { if (!check()) msg('<b>Converged.</b> The slope is zero in every direction, so no small step can lower the loss.'); stop(); slow(); return; }
        if (d.n % 100 === 0) { $('#w2-slope').innerHTML = slope(); } raf = requestAnimationFrame(loop);
      }
      const one = () => { stop(); stepOnce(); msg(check() ? $('#w2-msg').innerHTML : ''); all(); };
      const lims = () => { const L = lin(); Object.assign($('#w2-w'), { min: L ? -5 : -4, max: L ? 20 : 8 }); Object.assign($('#w2-b'), { min: L ? -40 : -30, max: L ? 100 : 15 }); Object.assign($('#w2-lr'), { min: L ? -4 : -2, max: L ? -1 : 0.5 }); };
      onAct($('#w2-lab'), {
        step: one, train: b => { if (S.run) { stop(); slow(); } else { S.run = true; msg(''); b.textContent = 'Pause'; loop(); } },
        reset: () => { stop(); const L = lin(); S[S.mode] = L ? { p: LIN0(), w: 1, b: 20, e: -2, h: [], n: 0 } : { p: LOG0(), w: 0, b: 0, e: -0.5, h: [], n: 0 }; S.sel = -1; msg(''); all(); },
        del: b => { D().p.splice(+b.dataset.i, 1); S.sel = -1; all(); },
        outlier: () => { D().p.push(lin() ? [9, 5] : [9.5, 0]); D().h = []; msg(lin() ? 'Added a student with 9 hours and a score of 5. Press Train.' : 'Added a student who studied 9.5 hours and failed. Press Train.'); all(); }
      });
      onAct($('#eq-2-7').parentNode, { step2: one });
      onSeg(el, 'w2mode', v => { stop(); S.mode = v; S.sel = -1; msg(''); lims(); all(); });
      onSeg(el, 'w2two', v => { two = v; matForm(); }); onSeg(el, 'w2lib', v => { lib = v; code(); });
      ['w', 'b'].forEach(k => $('#w2-' + k).addEventListener('input', e => { stop(); const d = D(); d[k] = +e.target.value; d.h = []; d.n = 0; fast(); }));
      ['w', 'b', 'lr'].forEach(k => $('#w2-' + k).addEventListener('change', slow));
      $('#w2-lr').addEventListener('input', e => { D().e = +e.target.value; syncSl(); });
      $('#w2-nx').addEventListener('input', e => { S.nx = +e.target.value; inf(); });
      $('#w2-nx').addEventListener('change', code);
      $('#w2-table').addEventListener('change', e => { const t = e.target, p = D().p; if (t.dataset.px) p[t.dataset.px][0] = clamp(+t.value || 0, 0, 10); if (t.dataset.py) p[t.dataset.py][1] = lin() ? clamp(+t.value || 0, 0, 100) : +t.value; D().h = []; all(); });
      let drag = null;
      svg.addEventListener('pointerdown', e => {
        const [px, py] = svgPt(svg, e), t = e.target; stop();
        if (t.dataset.p) { S.sel = +t.dataset.p; drag = { p: S.sel }; } else if (t.dataset.hd) drag = { h: +t.dataset.hd };
        else if (px > PL && py < H - PB && D().p.length < 14) { D().p.push([+iX(px).toFixed(1), lin() ? +clamp(iY(py), 0, 100).toFixed(1) : +(py < H / 2)]); S.sel = D().p.length - 1; D().h = []; all(); return; } else return;
        svg.setPointerCapture(e.pointerId); e.preventDefault(); fast();
      });
      svg.addEventListener('pointermove', e => {
        if (!drag) return; const [px, py] = svgPt(svg, e), d = D(); d.h = [];
        if ('p' in drag) d.p[drag.p] = [+iX(px).toFixed(1), lin() ? +clamp(iY(py), 0, 100).toFixed(1) : +(py < H / 2)];
        else { const y0 = drag.h === 0 ? clamp(iY(py), 0, 100) : pred(0), y1 = drag.h === 1 ? clamp(iY(py), 0, 100) : pred(10); d.b = y0; d.w = (y1 - y0) / 10; d.n = 0; }
        fast();
      });
      const up = () => { if (drag) { drag = null; slow(); } }; svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
      predict($('#w2-pred'), { q: 'You are about to add one strange student: nine hours of study, a score of 5. After retraining, what happens to the line?', opts: ['Almost nothing. It is one point among seven.', 'It tilts strongly towards the outlier.', 'It passes exactly through the outlier.'], ans: 1, why: 'The loss squares each gap, so one gap of about 85 weighs as much as hundreds of small ones. Add the outlier, press Train, and compare the slope before and after. (The answer describes the score task.)' });
      const deg = d => polyDraw(d); onAct($('#w2-ov'), { d1: () => deg(1), d3: () => deg(3), d9: () => deg(9) });
      $('#w2-ov').addEventListener('click', e => { const b = e.target.closest('[data-deg]'); if (b) deg(+b.dataset.deg); }); deg(1);
      document.addEventListener('chapter', e => { if (e.detail !== 2 && S.run) { stop(); slow(); } });
      all();
    }
  });
}
