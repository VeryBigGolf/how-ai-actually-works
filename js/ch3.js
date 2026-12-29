{
  const sg = z => 1 / (1 + Math.exp(-z));
  const ACT = {
    relu: { n: 'ReLU', f: z => Math.max(0, z), d: z => +(z > 0), t: R`g(z) = \max(0, z)`, dt: R`g'(z) = \b{1}_{z > 0}`, w: 'Lets positive signals through and silences negative ones. Cheap, and its slope never fades for active neurons.' },
    sigmoid: { n: 'Sigmoid', f: sg, d: z => sg(z) * (1 - sg(z)), t: R`\sigma(z) = \frac{1}{1 + e^{-z}}`, dt: R`\sigma'(z) = \sigma(z)\left(1 - \sigma(z)\right)`, w: 'Squeezes any number into 0 to 1. Its slope is never above 0.25, so signals shrink in deep stacks.' },
    tanh: { n: 'Tanh', f: Math.tanh, d: z => 1 - Math.tanh(z) ** 2, t: R`\tanh(z) = \frac{e^{z} - e^{-z}}{e^{z} + e^{-z}}`, dt: R`\tanh'(z) = 1 - \tanh^2(z)`, w: 'Squeezes into −1 to 1 and is centred on zero, which helps small networks train.' },
    linear: { n: 'Linear', f: z => z, d: () => 1, t: R`g(z) = z`, dt: R`g'(z) = 1`, w: 'Does nothing at all. That turns out to be fatal, as the proof below shows.' }
  };
  /* ---------- data ---------- */
  function makeData(kind, seed) {
    const u = Toy.rng(seed), P = [];
    while (P.length < 120) {
      const x = u() * 2 - 1, y = u() * 2 - 1; let c;
      if (kind === 'linear') { const m = x + 0.6 * y - 0.05; if (Math.abs(m) < 0.1) continue; c = +(m > 0); }
      else if (kind === 'xor') { if (Math.abs(x) < 0.07 || Math.abs(y) < 0.07) continue; c = +(x * y < 0); }
      else { const r = Math.hypot(x, y); if (r > 0.98 || (r > 0.46 && r < 0.6)) continue; c = +(r < 0.5); }
      P.push([x, y, c]);
    }
    return P;
  }
  /* ---------- network: rows are samples ---------- */
  const N = { set: 'xor', hid: [], act: 'tanh', lr: 0.5, seed: 4, W: [], b: [], n: 0, h: [], run: false, data: [] };
  const sizes = () => [2, ...N.hid, 1];
  function initNet() {
    const u = Toy.rng(N.seed * 97 + 5), s = sizes(); N.W = []; N.b = []; N.n = 0; N.h = [];
    for (let l = 1; l < s.length; l++) { const k = N.act === 'relu' ? 1.4 : 1.1; N.W.push(Toy.zeros(s[l - 1], s[l]).map(r => r.map(() => (u() * 2 - 1) * k))); N.b.push([new Array(s[l]).fill(0).map(() => (u() - 0.5) * 0.2)]); }
    N.h.push(evalLoss());
  }
  function fwd(X_) { const A = [X_], Z = []; N.W.forEach((W, l) => { const z = Toy.raw.add(Toy.raw.matmul(A[l], W), N.b[l]); Z.push(z); const f = l === N.W.length - 1 ? sg : ACT[N.act].f; A.push(Toy.map(z, x => f(x))); }); return { A, Z }; }
  const Xall = () => N.data.map(p => [p[0], p[1]]);
  function lossZ(Zl) { return N.data.reduce((s, p, i) => { const z = Zl[i][0]; return s + Math.max(z, 0) - z * p[2] + Math.log1p(Math.exp(-Math.abs(z))); }, 0) / N.data.length; }
  const evalLoss = () => lossZ(fwd(Xall()).Z.at(-1));
  function backs() {
    const { A, Z } = fwd(Xall()), L = N.W.length, m = N.data.length, gW = [], gb = [];
    let D = A[L].map((r, i) => [(r[0] - N.data[i][2]) / m]);
    for (let l = L - 1; l >= 0; l--) { gW[l] = Toy.raw.matmul(Toy.raw.transpose(A[l]), D); gb[l] = [D[0].map((_, j) => D.reduce((s, r) => s + r[j], 0))]; if (l) { const B = Toy.raw.matmul(D, Toy.raw.transpose(N.W[l])); D = Toy.map(B, (x, i, j) => x * ACT[N.act].d(Z[l - 1][i][j])); } }
    return { gW, gb, A, Z };
  }
  function trainOnce() { const g = backs(); N.W = N.W.map((W, l) => Toy.map(W, (x, i, j) => x - N.lr * g.gW[l][i][j])); N.b = N.b.map((b, l) => Toy.map(b, (x, i, j) => x - N.lr * g.gb[l][i][j])); N.n++; }
  const acc = () => { const A = fwd(Xall()).A.at(-1); return A.reduce((s, r, i) => s + (+(r[0] > 0.5) === N.data[i][2]), 0) / A.length; };

  /* ---------- pictures ---------- */
  const RES = 44, GX = []; for (let i = 0; i < RES; i++) for (let j = 0; j < RES; j++) GX.push([(j + 0.5) / RES * 2 - 1, 1 - (i + 0.5) / RES * 2]);
  const off = document.createElement('canvas'); off.width = off.height = RES; const octx = off.getContext('2d');
  const colr = t => { const o = [226, 150, 72], w = [255, 255, 255], v = [104, 106, 214], k = clamp(t, 0, 1), a = k < 0.5 ? o : v, s = Math.abs(k - 0.5) * 2; return a.map((c, i) => w[i] + (c - w[i]) * s * 0.85); };
  function heat(ctx, vals, x, y, w) { const im = octx.createImageData(RES, RES); vals.forEach((v, i) => { const c = colr(v); im.data[i * 4] = c[0]; im.data[i * 4 + 1] = c[1]; im.data[i * 4 + 2] = c[2]; im.data[i * 4 + 3] = 255; }); octx.putImageData(im, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(off, x, y, w, w); }
  function prep(cv, w, h) { const d = Math.min(devicePixelRatio || 1, 2); if (cv.width !== w * d) { cv.width = w * d; cv.height = h * d; } const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); return c; }
  let G = null;
  function drawMap() {
    G = fwd(GX); const c = prep($('#w3-map'), 420, 420); heat(c, G.A.at(-1).map(r => r[0]), 0, 0, 420);
    /* decision line p = 0.5 by sampling neighbours */
    const v = G.A.at(-1).map(r => r[0]), s = 420 / RES; c.strokeStyle = '#15171c'; c.lineWidth = 1.75; c.beginPath();
    for (let i = 0; i < RES - 1; i++) for (let j = 0; j < RES - 1; j++) {
      const q = [v[i * RES + j], v[i * RES + j + 1], v[(i + 1) * RES + j + 1], v[(i + 1) * RES + j]].map(z => z - 0.5), p = [[j, i], [j + 1, i], [j + 1, i + 1], [j, i + 1]], cut = [];
      for (let k = 0; k < 4; k++) { const a = q[k], b = q[(k + 1) % 4]; if ((a > 0) !== (b > 0)) { const t = a / (a - b), P = p[k], Q = p[(k + 1) % 4]; cut.push([(P[0] + (Q[0] - P[0]) * t + 0.5) * s, (P[1] + (Q[1] - P[1]) * t + 0.5) * s]); } }
      for (let k = 0; k + 1 < cut.length; k += 2) { c.moveTo(...cut[k]); c.lineTo(...cut[k + 1]); }
    }
    c.stroke();
    N.data.forEach(p => { c.beginPath(); c.arc((p[0] + 1) * 210, (1 - p[1]) * 210, 5, 0, 7); c.fillStyle = p[2] ? '#4d4fc0' : '#c9701a'; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.stroke(); });
  }
  const NW = 620, NH = 330;
  const node = (l, k) => { const s = sizes(), L = s.length - 1; return [44 + (NW - 88) * l / L, NH / 2 + (k - (s[l] - 1) / 2) * Math.min(54, (NH - 20) / Math.max(s[l], 1))]; };
  function drawNet(pulse) {
    const c = prep($('#w3-net'), NW, NH), s = sizes(), L = s.length - 1, big = Math.max(...N.W.flat(2).map(Math.abs), 0.5);
    N.W.forEach((W, l) => W.forEach((r, i) => r.forEach((w, j) => { const [x1, y1] = node(l, i), [x2, y2] = node(l + 1, j); c.beginPath(); c.moveTo(x1, y1); c.bezierCurveTo((x1 + x2) / 2, y1, (x1 + x2) / 2, y2, x2, y2); c.strokeStyle = w > 0 ? 'rgba(77,79,192,.7)' : 'rgba(201,112,26,.75)'; c.lineWidth = 0.5 + 4 * Math.abs(w) / big; c.stroke(); })));
    if (pulse) { const { t, dir, g } = pulse, P = t * L, l = clamp(Math.floor(P), 0, L - 1), f = P - l, src = dir > 0 ? l : L - 1 - l, W = g ? g.gW[src] : N.W[src], m = Math.max(...W.flat().map(Math.abs), 1e-9);
      W.forEach((r, i) => r.forEach((w, j) => { const [x1, y1] = node(src, i), [x2, y2] = node(src + 1, j), k = dir > 0 ? f : 1 - f, a = 1 - k, mx_ = (x1 + x2) / 2, x = a ** 3 * x1 + 3 * a * a * k * mx_ + 3 * a * k * k * mx_ + k ** 3 * x2, y = a ** 3 * y1 + 3 * a * a * k * y1 + 3 * a * k * k * y2 + k ** 3 * y2; c.beginPath(); c.arc(x, y, 3 + 6 * Math.abs(w) / m, 0, 7); c.fillStyle = dir > 0 ? '#15171c' : '#e11d48'; c.fill(); })); }
    s.forEach((n, l) => { for (let k = 0; k < n; k++) { const [x, y] = node(l, k), z = 38; let v; if (l === 0) v = GX.map(p => (p[k] + 1) / 2); else { const col = G.A[l].map(r => r[k]); if (l === L) v = col; else if (N.act === 'sigmoid') v = col; else { const m = Math.max(...col.map(Math.abs), 1e-9); v = col.map(q => 0.5 + q / m / 2); } } heat(c, v, x - z / 2, y - z / 2, z); c.strokeStyle = '#15171c'; c.lineWidth = 1; c.strokeRect(x - z / 2, y - z / 2, z, z); } });
    c.fillStyle = '#5d626d'; c.font = '14px Commissioner,sans-serif'; c.textAlign = 'center'; const y0 = 14;
    c.fillText('inputs', node(0, 0)[0], y0); c.fillText('output', node(L, 0)[0], y0); N.hid.forEach((_, i) => c.fillText(`layer ${i + 1}`, node(i + 1, 0)[0], y0));
  }
  const vec = (n, s) => (n ? R`\b{${s}}` : s);

  /* ---------- single-step trace 2-2-1 ---------- */
  const T0 = () => ({ W1: [[0.5, -0.4], [0.3, 0.8]], b1: [[0.1, -0.2]], W2: [[0.7], [-0.6]], b2: [[0.05]], x: [1, 0], y: 1, act: 'tanh', lr: 0.5, n: 0 });
  let T = T0(), pick = [0, 0], tb = null;
  function tr(P = T) {
    const g = ACT[T.act], z1 = [0, 1].map(j => P.x[0] * P.W1[0][j] + P.x[1] * P.W1[1][j] + P.b1[0][j]), a1 = z1.map(g.f), z2 = a1[0] * P.W2[0][0] + a1[1] * P.W2[1][0] + P.b2[0][0], yh = sg(z2);
    const L = -(P.y ? Math.log(yh) : Math.log(1 - yh)), dy = (yh - P.y) / (yh * (1 - yh)), s2 = yh * (1 - yh), d2 = dy * s2, gp = z1.map(g.d), d1 = [0, 1].map(j => d2 * P.W2[j][0] * gp[j]);
    return { z1, a1, z2, yh, L, dy, s2, d2, gp, d1, gW1: [0, 1].map(i => [0, 1].map(j => d1[j] * P.x[i])), gb1: [d1], gW2: a1.map(a => [d2 * a]), gb2: [[d2]] };
  }
  const PAR = () => [...[0, 1].flatMap(i => [0, 1].map(j => ({ s: `w_{${i + 1}${j + 1}}^{[1]}`, k: 'W1', i, j }))), ...[0, 1].map(j => ({ s: `b_{${j + 1}}^{[1]}`, k: 'b1', i: 0, j })), ...[0, 1].map(i => ({ s: `w_{${i + 1}1}^{[2]}`, k: 'W2', i, j: 0 })), { s: `b_1^{[2]}`, k: 'b2', i: 0, j: 0 }];
  const stepT = () => { const g = tr(); const P = { ...T }; for (const k of ['W1', 'b1', 'W2', 'b2']) P[k] = Toy.map(T[k], (x, i, j) => x - T.lr * g['g' + k][i][j]); return P; };
  function traceSvg(t) {
    const p = { x: [[60, 70], [60, 210]], h: [[270, 70], [270, 210]], o: [[470, 140]] }, on = (i, j) => i === pick[0] && j === pick[1];
    const e = (a, b, w, hot, id) => `<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" stroke="${hot ? '#e11d48' : w >= 0 ? '#a5a6e0' : '#e3b384'}" stroke-width="${hot ? 3 : 1.5}"${id ? ` data-e="${id}" style="cursor:pointer"` : ''}/>`;
    const lab = (a, b, w, f, hot) => `<text x="${a[0] + (b[0] - a[0]) * f}" y="${a[1] + (b[1] - a[1]) * f - 8}" text-anchor="middle" style="${hot ? 'fill:#c4133a;font-weight:500' : ''}">${plain(w)}</text>`;
    const n = (q, v, s) => `<circle cx="${q[0]}" cy="${q[1]}" r="33" fill="#fff" stroke="#15171c" stroke-width="1.25"/><text x="${q[0]}" y="${q[1] + 5}" text-anchor="middle" style="font-size:16px">${plain(v)}</text><text x="${q[0]}" y="${q[1] + 54}" text-anchor="middle" style="fill:#5d626d">${s}</text>`;
    let s = ''; for (const i of [0, 1]) for (const j of [0, 1]) s += e(p.x[i], p.h[j], T.W1[i][j], on(i, j), `${i}${j}`); for (const j of [0, 1]) s += e(p.h[j], p.o[0], T.W2[j][0], j === pick[1]);
    for (const i of [0, 1]) for (const j of [0, 1]) s += lab(p.x[i], p.h[j], T.W1[i][j], i === j ? 0.5 : 0.28, on(i, j)); for (const j of [0, 1]) s += lab(p.h[j], p.o[0], T.W2[j][0], 0.5, j === pick[1]);
    return `<svg viewBox="0 0 540 280" class="ax" style="width:100%;height:auto" role="img" aria-label="Two inputs, two hidden neurons, one output, with the traced path in red">${s}${n(p.x[0], T.x[0], 'input 1')}${n(p.x[1], T.x[1], 'input 2')}${n(p.h[0], t.a1[0], 'hidden 1')}${n(p.h[1], t.a1[1], 'hidden 2')}${n(p.o[0], t.yh, 'output')}</svg>`;
  }
  const gal = k => { const a = ACT[k], w = 250, h = 150, X = z => w / 2 + z * 27, Y = v => h / 2 - v * 27, P = f => { const r = []; for (let i = 0; i <= 120; i++) { const z = -4.4 + 8.8 * i / 120; r.push([X(z), clamp(Y(f(z)), 2, h - 2)]); } return linePath(r); };
    return `<div class="gal"><h4>${a.n}</h4><svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${a.n} curve and its derivative"><path d="M0 ${h / 2}H${w}M${w / 2} 0V${h}" stroke="#dfe1e6"/><path d="${P(a.d)}" fill="none" stroke="#c9701a" stroke-width="1.5" stroke-dasharray="5 4"/><path d="${P(a.f)}" fill="none" stroke="#4d4fc0" stroke-width="2"/><g class="dot" data-k="${k}"></g></svg><div>${tex(a.t)}</div><div>${tex(a.dt)}</div><p class="small galv" data-k="${k}"></p><p>${a.w}</p></div>`; };

  const PRE = { one: ['xor', [], 'tanh', 0.5], four: ['xor', [4], 'tanh', 0.8], ring: ['ring', [4], 'tanh', 0.8], lin: ['xor', [4, 4], 'linear', 0.1] };
  CHAPTERS.push({
    n: 3, id: 'neural-networks', nav: 'Neural networks',
    html: () => `
<div class="wrap">
${step(3, 1, 'One straight line cannot separate this')}
<div class="duo"><div><p class="lede">Many small lines, each bent a little, can draw any shape.</p>
<p>Try to separate the two colours with a ruler. You cannot. This is the XOR problem, and in 1969 it was enough to cool interest in neural networks for years.</p><p>The missing piece was a layer in the middle, and a way to train it.</p></div>
<svg viewBox="0 0 300 220" style="max-width:340px;width:100%" role="img" aria-label="The XOR pattern: opposite corners share a colour"><path d="M60 10V190H290" fill="none" stroke="#c6cad1"/><g><circle cx="105" cy="150" r="13" fill="#c9701a"/><circle cx="235" cy="45" r="13" fill="#c9701a"/><circle cx="105" cy="45" r="13" fill="#4d4fc0"/><circle cx="235" cy="150" r="13" fill="#4d4fc0"/></g><text x="175" y="212" text-anchor="middle" font-size="15">input 1</text><text x="22" y="100" font-size="15" transform="rotate(-90 28 100)" text-anchor="middle">input 2</text></svg></div>

${step(3, 2, 'Train a network in your browser')}
<p>Press <b>1</b> and watch it fail. Then press <b>2</b>. The background shows what the network believes, and each small square is what one neuron sees.</p>
<div class="lab" id="w3-lab"><div class="bar">${btn('p-one', '1. One neuron on XOR', 'go')}${btn('p-four', '2. Add four hidden neurons')}${btn('p-ring', '3. The ring')}<span id="w3-lin">${btn('p-lin', '4. Two layers, linear activation')}</span></div>
<div class="nnl"><div><canvas id="w3-map" role="img" aria-label="Decision map with the data points"></canvas></div><div><canvas id="w3-net" role="img" aria-label="Network diagram. Violet edges are positive weights, orange edges negative"></canvas>
<div class="bar">${btn('train', 'Train', 'go')}${btn('step', 'Step once')}${btn('fwd', 'Show forward')}${btn('bwd', 'Show backward')}${btn('reset', 'Reset', 'quiet')}</div><div class="stat" id="w3-stat"></div></div></div>
${full('Change the network yourself', `<div class="lab-g"><div><div class="bar"><b>Data</b>${seg('w3set', [['linear', 'Linear'], ['xor', 'XOR'], ['ring', 'Ring']], 'xor', 'data set')}</div><div class="bar"><b>Activation</b>${seg('w3act', Object.entries(ACT).map(([k, a]) => [k, a.n]), 'tanh', 'hidden activation')}</div>
<div class="bar"><b>Hidden layers</b>${btn('addl', 'Add a layer', 'small')}${btn('dell', 'Remove a layer', 'small')}<span id="w3-sizes"></span></div>${slider('w3-lr', 'Rate $\\alpha$', 0.01, 3, 0.01, 0.5, 'learning rate')}</div><div><h4>Loss curve</h4><div id="w3-loss"></div></div></div>`)}</div>
<div id="w3-pred"></div>

${step(3, 3, 'Cut, bend, add')}
<p>One neuron draws one straight cut. Four hidden neurons each make a cut and then <b>bend</b> it, and the last neuron adds them together. The sum has corners and curves.</p>
<p>Nobody told the neurons which cuts to make. The error, sent backwards, told each weight how much of the mistake was its fault.</p>
<p>Without the bend, lines added to lines only make another line.</p>
${remember('A neural network is many straight cuts, each bent a little, added up, and the bend is what makes depth worth having.')}

${step(3, 4, 'The maths, forwards and backwards')}
<h3>1. One layer is one matrix multiplication</h3>
${eq('3.1', R`\b{Z}^{[l]} = \b{A}^{[l-1]}\,\b{W}^{[l]} + \b{b}^{[l]}, \qquad \b{A}^{[l]} = g\!\left(\b{Z}^{[l]}\right)`, [[R`\b{A}^{[l-1]} \in \mathbb{R}^{n \times d_{l-1}}`, 'outputs of the layer before, one row per sample. $\\b{A}^{[0]} = \\b{X}$'], [R`\b{W}^{[l]} \in \mathbb{R}^{d_{l-1} \times d_l}`, 'one column of weights per neuron'], [R`\b{b}^{[l]} \in \mathbb{R}^{1 \times d_l}`, 'one bias per neuron, added to every row'], ['g', 'the activation function, applied to each number']])}
<p>These are the live weights of your playground network, applied to its first four data points.</p>
<div class="lab"><div class="bar" id="w3-lsel"></div><div id="w3-ex"></div><h4>Then the activation, number by number</h4><div id="w3-ex2"></div></div>
<h3>2. The bend: activation functions</h3>
<p>Solid line: the function. Dashed line: its derivative, which backpropagation will need.</p>
<div class="gals">${['relu', 'sigmoid', 'tanh', 'linear'].map(gal).join('')}</div>
<div class="lab">${slider('w3-z', 'Input $z$', -4, 4, 0.1, 1.2, 'z')}</div>
${callout('proof', 'two linear layers are one', `<p>Set $g(z) = z$ and write out two layers:</p>${MathTex({ block: true, tex: aligned([R`(\b{x}\b{W}_1 + \b{b}_1)\b{W}_2 + \b{b}_2 &= \b{x}\b{W}_1\b{W}_2 + \b{b}_1\b{W}_2 + \b{b}_2 \why{multiply out}`, R`&= \b{x}\underbrace{(\b{W}_1\b{W}_2)}_{\textstyle \b{W}} + \underbrace{(\b{b}_1\b{W}_2 + \b{b}_2)}_{\textstyle \b{b}} = \b{x}\b{W} + \b{b}`]) })}<p>The product of two matrices is just another matrix, so the pair is a single linear layer in disguise. The same argument collapses any depth.</p>`)}
<h3>3. Loss, then the chain rule</h3>
${eq('3.2', R`\hat{y} = \sigma\!\left(z^{[2]}\right), \qquad \cM{\mathcal{L}} = -\left[\,y \ln \hat{y} + (1 - y)\ln(1 - \hat{y})\,\right]`, [['y', 'the true class, 0 or 1'], [R`\hat y`, 'the predicted probability of class 1, the same loss as Eq.(2.5)']])}
<p>How much is a weight deep inside the network to blame? Follow the path from that weight to the loss and multiply the local slopes along the way.</p>
${eq('3.3', R`\frac{\partial \cM{\mathcal{L}}}{\partial w_{ij}^{[1]}} = \frac{\partial \cM{\mathcal{L}}}{\partial \hat{y}} \cdot \frac{\partial \hat{y}}{\partial z^{[2]}} \cdot \frac{\partial z^{[2]}}{\partial a_j^{[1]}} \cdot \frac{\partial a_j^{[1]}}{\partial z_j^{[1]}} \cdot \frac{\partial z_j^{[1]}}{\partial w_{ij}^{[1]}}`, [[R`w_{ij}^{[1]}`, 'weight from input $i$ to hidden neuron $j$'], [R`a_j^{[1]},\, z_j^{[1]}`, 'output and raw sum of hidden neuron $j$'], [R`z^{[2]}`, 'raw sum of the output neuron']])}
<div class="lab" id="w3-tr"><h3>Single-step trace</h3><p>A real network with two inputs, two hidden neurons and one output. Click one of the four first-layer weights to trace it. Every number can be checked with a calculator.</p>
<div class="lab-g"><div id="w3-tsvg"></div><div><div class="bar"><b>Input</b>${seg('w3x', [['00', '(0, 0)'], ['10', '(1, 0)'], ['01', '(0, 1)'], ['11', '(1, 1)']], '10', 'XOR input')}</div><p class="small">The target $y$ is the XOR of the two inputs.</p><div class="bar"><b>Activation</b>${seg('w3tact', Object.entries(ACT).map(([k, a]) => [k, a.n]), 'tanh', 'activation in the trace')}</div>${slider('w3-tlr', 'Rate $\\alpha$', 0.05, 2, 0.05, 0.5, 'learning rate in the trace')}<div class="bar">${btn('back', 'Step 1 Backprop', 'go')}${btn('treset', 'Reset', 'quiet')}</div><div class="stat" id="w3-tstat"></div></div></div>
<h4>Forward pass, left to right</h4><div id="w3-tf"></div><h4>Backward pass, right to left</h4><div id="w3-tb"></div>
<div class="scroll" id="w3-tt"></div></div>
<h3>4. The same thing for whole layers</h3>
<p>Nobody computes one weight at a time. Collect the blame for each neuron's raw sum in $\\boldsymbol{\\delta}^{[l]}$, and the chain rule becomes three matrix lines.</p>
${eq('3.4', R`\boldsymbol{\delta}^{[2]} = \frac{1}{n}\left(\hat{\b{y}} - \b{y}\right), \qquad \boldsymbol{\delta}^{[1]} = \left(\boldsymbol{\delta}^{[2]}\,\b{W}^{[2]\top}\right) \odot g'\!\left(\b{Z}^{[1]}\right), \qquad \frac{\partial \cM{\mathcal{L}}}{\partial \b{W}^{[l]}} = \b{A}^{[l-1]\top}\,\boldsymbol{\delta}^{[l]}`, [[R`\boldsymbol{\delta}^{[l]} \in \mathbb{R}^{n \times d_l}`, 'gradient of the loss with respect to $\\b{Z}^{[l]}$'], [R`\odot`, 'multiply matching cells'], [R`\hat{\b{y}} - \b{y}`, 'prediction minus truth, as in Chapter 2']])}
${callout('dim', '', `<p>For $\\b{W}^{[1]}$ in a 2 → 4 → 1 network on 120 samples: ${badge('[2 × 120] · [120 × 4] = [2 × 4]')}, the same shape as $\\b{W}^{[1]}$ itself. A gradient always has the shape of the thing it updates.</p>`)}
${eq('3.5', R`\b{W}^{[l]} \leftarrow \b{W}^{[l]} - \alpha\,\frac{\partial \cM{\mathcal{L}}}{\partial \b{W}^{[l]}}, \qquad \b{b}^{[l]} \leftarrow \b{b}^{[l]} - \alpha\,\frac{\partial \cM{\mathcal{L}}}{\partial \b{b}^{[l]}}`)}

${step(3, 5, 'Data, training and use')}
<div class="cols three"><div><h3>(a) Building the data</h3><p>Turn each example into a row of numbers: pixels, sound samples, measurements. Scale them to a similar range (here −1 to 1) so no input dominates. Attach the label, split off held-out rows, and shuffle.</p></div>
<div><h3>(b) Training</h3><p>Forward with Eq.(3.1), loss with Eq.(3.2), backward with Eq.(3.4), update with Eq.(3.5). Large datasets are fed in small batches of rows. One pass over all rows is an <em>epoch</em>.</p></div>
<div><h3>(c) Inference</h3><p>Freeze every $\\b{W}$ and $\\b{b}$. Run Eq.(3.1) once, left to right, for a new row. Nothing flows backwards.</p></div></div>
<div class="lab"><h3>Inference with your playground network</h3><div class="cols"><div>${slider('w3-i1', 'Input 1', -1, 1, 0.05, 0.6, 'input 1')}${slider('w3-i2', 'Input 2', -1, 1, 0.05, -0.5, 'input 2')}</div><div id="w3-inf"></div></div></div>

${step(3, 6, 'A small network as code')}
${codeFrame('w3-code')}
</div>`,
    init(el) {
      let raf = 0, lay = 0; N.data = makeData(N.set, 7);
      const stop = () => { N.run = false; cancelAnimationFrame(raf); $('#w3-lab [data-act=train]').textContent = 'Train'; };
      function fast() { drawMap(); drawNet(); const L = evalLoss(); $('#w3-stat').innerHTML = `<div><b>${plain(L, 3)}</b>loss</div><div><b>${(acc() * 100).toFixed(0)}%</b>points on the right side</div><div><b>${N.n}</b>steps</div>`; $('#w3-loss').innerHTML = spark(N.h, { color: '#4d4fc0' }).replace(/\d+ steps<\/text>/, N.n + ' steps</text>'); }
      function exp() {
        const L = N.W.length; lay = Math.min(lay, L - 1); const X4 = Xall().slice(0, 4).map(r => r.map(x => Math.round(x * 100) / 100)), { A, Z } = fwd(X4), l = lay, s = sizes();
        $('#w3-lsel').innerHTML = N.W.map((_, i) => `<button type="button" class="btn small ${i === l ? 'go' : ''}" data-lay="${i}">${i === L - 1 ? 'Output layer' : 'Layer ' + (i + 1)}</button>`).join('');
        const nm = (n, k) => R`\b{${n}}^{[${k}]}`, rows = ['a', 'b', 'c', 'd'].map(q => 'point ' + q), h = k => (k === 0 ? ['input 1', 'input 2'] : k === L ? ['out'] : Array.from({ length: s[k] }, (_, i) => 'n' + (i + 1)));
        mulExplorer($('#w3-ex'), { L: A[l], Rm: N.W[l], b: N.b[l], C: Z[l], nL: nm('A', l), nR: nm('W', l + 1), nb: nm('b', l + 1), nC: nm('Z', l + 1), rows, rRows: h(l), outCols: h(l + 1), sym: ['a', 'w', 'z', 'b'] });
        const last = l === L - 1, a = last ? ACT.sigmoid : ACT[N.act];
        explorer($('#w3-ex2'), { badge: `${last ? 'σ' : a.n} applied to ${shp(Z[l])} = ${shp(A[l + 1])}`, mats: [{ A: Z[l], name: nm('Z', l + 1), rows, hl: () => 'cell' }, { A: A[l + 1], name: nm('A', l + 1), rows, cls: x => (a === ACT.relu && x === 0 ? 'dead' : '') }], ops: [R`\xrightarrow{\;g\;}`],
          expand: (i, j) => { const z = Z[l][i][j], v = A[l + 1][i][j]; const f = a === ACT.relu ? R`\max(0,\, ${num(z, 3)})` : a === ACT.sigmoid ? R`\frac{1}{1 + e^{-(${num(z, 3)})}}` : a === ACT.tanh ? R`\tanh(${num(z, 3)})` : num(z, 3); return R`a_{${i + 1},${j + 1}} = ${f} = \boxed{${num(v, 3)}}`; } });
      }
      function inf() { const x = [[+$('#w3-i1').value, +$('#w3-i2').value]], { A, Z } = fwd(x); setOut('w3-i1', plain(x[0][0])); setOut('w3-i2', plain(x[0][1])); $('#w3-inf').innerHTML = MathTex({ block: true, tex: aligned([R`\b{x} &= ${bmat(x)}`, ...N.hid.map((_, i) => R`\b{a}^{[${i + 1}]} &= ${bmat(A[i + 1], 2)}`), R`\hat y &= \sigma(${num(Z.at(-1)[0][0], 3)}) = \boxed{${num(A.at(-1)[0][0], 3)}}`]) }) + `<p>Prediction: <b>${A.at(-1)[0][0] > 0.5 ? 'violet (1)' : 'orange (0)'}</b></p>`; }
      const slow = () => { exp(); inf(); };
      const ctl = () => { setSeg(el, 'w3set', N.set); setSeg(el, 'w3act', N.act); $('#w3-lr').value = N.lr; setOut('w3-lr', N.lr.toFixed(2)); $('#w3-sizes').innerHTML = N.hid.length ? N.hid.map((n, i) => `<label class="small">Layer ${i + 1} <select data-hs="${i}">${[1, 2, 3, 4, 5, 6].map(k => `<option${k === n ? ' selected' : ''}>${k}</option>`).join('')}</select></label>`).join(' ') : '<span class="small">none: a single neuron</span>'; };
      const fresh = () => { stop(); initNet(); ctl(); fast(); slow(); };
      const tick = k => { for (let i = 0; i < k; i++) trainOnce(); N.h.push(evalLoss()); if (N.h.length > 400) N.h = N.h.filter((_, i) => i % 2 === 0); };
      function loop() { if (!N.run) return; tick(12); fast(); if (N.n >= 6000 || !Number.isFinite(N.h.at(-1))) { stop(); slow(); return; } raf = requestAnimationFrame(loop); }
      const go = () => { N.run = true; $('#w3-lab [data-act=train]').textContent = 'Pause'; loop(); };
      const preset = k => { const [s, h, a, r] = PRE[k]; N.set = s; N.data = makeData(s, 7); N.hid = h.slice(); N.act = a; N.lr = r; fresh(); go(); };
      function pulse(dir, done) { if (REDUCED) { if (done) done(); return; } const g = dir < 0 ? backs() : null, t0 = performance.now(), T_ = 900; const f = now => { const t = (now - t0) / T_; if (t >= 1) { drawNet(); if (done) done(); return; } drawNet({ t: Math.max(t, 0), dir, g }); requestAnimationFrame(f); }; requestAnimationFrame(f); }
      onAct($('#w3-lab'), {
        'p-one': () => preset('one'), 'p-four': () => preset('four'), 'p-ring': () => preset('ring'), 'p-lin': () => preset('lin'),
        train: () => { if (N.run) { stop(); slow(); } else go(); }, step: () => { stop(); pulse(1, () => pulse(-1, () => { tick(1); fast(); slow(); })); }, fwd: () => { stop(); pulse(1); }, bwd: () => { stop(); pulse(-1); },
        reset: () => { N.seed++; fresh(); }, addl: () => { if (N.hid.length < 3) { N.hid.push(4); fresh(); } }, dell: () => { if (N.hid.length) { N.hid.pop(); fresh(); } }
      });
      onSeg(el, 'w3set', v => { N.set = v; N.data = makeData(v, 7); fresh(); }); onSeg(el, 'w3act', v => { N.act = v; fresh(); });
      $('#w3-lab').addEventListener('change', e => { if (e.target.dataset.hs) { N.hid[+e.target.dataset.hs] = +e.target.value; fresh(); } });
      $('#w3-lr').addEventListener('input', e => { N.lr = +e.target.value; setOut('w3-lr', N.lr.toFixed(2)); });
      el.addEventListener('click', e => { const b = e.target.closest('[data-lay]'); if (b) { lay = +b.dataset.lay; exp(); } });
      ['w3-i1', 'w3-i2'].forEach(i => $('#' + i).addEventListener('input', inf));
      predict($('#w3-pred'), { q: 'A network with two hidden layers of four neurons solves XOR easily with tanh. Now switch its activation to <b>linear</b> and train again. What will the boundary look like?', opts: ['A gentler curve', 'One straight line, however long it trains', 'Two crossing lines'], ans: 1, why: 'Without a bend, the whole stack multiplies out to one matrix, so it can only draw what a single neuron draws. Press experiment 4 and see, then read the proof on screen 4.' });
      const z = () => { const v = +$('#w3-z').value; setOut('w3-z', v.toFixed(1)); $$('.galv', el).forEach(p => { const a = ACT[p.dataset.k]; p.innerHTML = tex(R`z = ${num(v, 1)}: \quad g = ${num(a.f(v), 3)}, \quad g' = ${num(a.d(v), 3)}`); }); $$('.gals .dot', el).forEach(d => { const a = ACT[d.dataset.k]; d.innerHTML = `<circle cx="${125 + v * 27}" cy="${clamp(75 - a.f(v) * 27, 3, 147)}" r="6" fill="#4d4fc0"/><circle cx="${125 + v * 27}" cy="${75 - a.d(v) * 27}" r="5" fill="#e08600"/>`; }); };
      $('#w3-z').addEventListener('input', z); z();
      /* trace */
      function trace() {
        const t = tr(), [i, j] = pick, nx = stepT(), a = ACT[T.act], q = 4, w = T.W1[i][j], g1 = t.gW1[i][j], gn = R`g`; T.y = T.x[0] ^ T.x[1];
        const gx = z => (T.act === 'relu' ? R`\max(0, ${num(z, q)})` : T.act === 'sigmoid' ? R`\sigma(${num(z, q)})` : T.act === 'tanh' ? R`\tanh(${num(z, q)})` : num(z, q));
        $('#w3-tsvg').innerHTML = traceSvg(t); setOut('w3-tlr', T.lr.toFixed(2));
        const dw = M_ => (exact2(M_) ? 2 : 4), p1 = dw(T.W1), p2 = dw(T.W2);
        $('#w3-tf').innerHTML = MathTex({ block: true, tex: aligned([
          ...[0, 1].map(k => R`z_${k + 1}^{[1]} &= (${T.x[0]})(${num(T.W1[0][k], p1)}) + (${T.x[1]})(${num(T.W1[1][k], p1)}) ${signed(T.b1[0][k], p1)} = ${num(t.z1[k], q)}, \qquad a_${k + 1}^{[1]} = ${gx(t.z1[k])} = ${num(t.a1[k], q)}`),
          R`z^{[2]} &= (${num(t.a1[0], q)})(${num(T.W2[0][0], p2)}) + (${num(t.a1[1], q)})(${num(T.W2[1][0], p2)}) ${signed(T.b2[0][0], p2)} = ${num(t.z2, q)}`,
          R`\hat y &= \sigma(${num(t.z2, q)}) = ${num(t.yh, q)}`, T.y ? R`\cM{\mathcal{L}} &= -\ln(\hat y) = -\ln(${num(t.yh, q)}) = \boxed{${num(t.L, q)}} \why{the target is 1}` : R`\cM{\mathcal{L}} &= -\ln(1 - \hat y) = -\ln(${num(1 - t.yh, q)}) = \boxed{${num(t.L, q)}} \why{the target is 0}`]) });
        $('#w3-tb').innerHTML = MathTex({ block: true, tex: aligned([
          R`\frac{\partial \mathcal{L}}{\partial \hat y} &= \frac{\hat y - y}{\hat y(1 - \hat y)} = \frac{${num(t.yh, q)} - ${T.y}}{(${num(t.yh, q)})(${num(1 - t.yh, q)})} = ${num(t.dy, q)} \why{slope of the loss}`,
          R`\frac{\partial \hat y}{\partial z^{[2]}} &= \hat y(1 - \hat y) = (${num(t.yh, q)})(${num(1 - t.yh, q)}) = ${num(t.s2, q)} \why{slope of the sigmoid}`,
          R`\frac{\partial z^{[2]}}{\partial a_${j + 1}^{[1]}} &= w_{${j + 1}1}^{[2]} = ${num(T.W2[j][0], p2 === 2 ? 2 : q)} \why{the weight on that wire}`,
          R`\frac{\partial a_${j + 1}^{[1]}}{\partial z_${j + 1}^{[1]}} &= ${gn}'(${num(t.z1[j], q)}) = ${num(t.gp[j], q)} \why{slope of the activation}`,
          R`\frac{\partial z_${j + 1}^{[1]}}{\partial w_{${i + 1}${j + 1}}^{[1]}} &= x_${i + 1} = ${T.x[i]} \why{the input on that wire}`,
          R`\frac{\partial \mathcal{L}}{\partial w_{${i + 1}${j + 1}}^{[1]}} &= (${num(t.dy, q)})(${num(t.s2, q)})(${num(T.W2[j][0], p2 === 2 ? 2 : q)})(${num(t.gp[j], q)})(${T.x[i]}) = \boxed{${num(g1, q)}} \why{by the chain rule}`,
          R`w_{${i + 1}${j + 1}}^{[1]} &\leftarrow ${num(w, q)} - (${num(T.lr)})(${num(g1, q)}) = \boxed{${num(nx.W1[i][j], q)}} \why{gradient descent}`]) }) + (T.x[i] === 0 ? `<p class="small">This input is 0, so its weight had no part in the mistake and gets no blame. Pick another weight or another input.</p>` : '');
        $('#w3-tt').innerHTML = `<table class="t"><thead><tr><th>Parameter</th><th class="n">Before</th><th class="n">Exact gradient</th><th class="n">New value</th></tr></thead><tbody>${PAR().map(p => `<tr class="${p.k === 'W1' && p.i === i && p.j === j ? 'on' : ''}"><td>${tex(p.s)}</td><td class="n">${plain(T[p.k][p.i][p.j], 4)}</td><td class="n">${plain(t['g' + p.k][p.i][p.j], 4)}</td><td class="n">${plain(nx[p.k][p.i][p.j], 4)}</td></tr>`).join('')}</tbody></table>`;
        $('#w3-tstat').innerHTML = `<div><b>${plain(t.L, 4)}</b>loss now</div><div><b>${plain(tr(nx).L, 4)}</b>loss after this step</div><div><b>${T.n}</b>steps taken</div>`;
        $$('#w3-tr [data-act=back]').forEach(b => { b.textContent = `Step ${T.n + 1} Backprop`; });
      }
      onAct($('#w3-tr'), { back: () => { T = { ...stepT(), n: T.n + 1 }; trace(); flash($('#w3-tt')); }, treset: () => { T = T0(); pick = [0, 0]; setSeg(el, 'w3x', '10'); setSeg(el, 'w3tact', 'tanh'); $('#w3-tlr').value = 0.5; trace(); } });
      $('#w3-tsvg').addEventListener('click', e => { const k = e.target.dataset.e; if (k) { pick = [+k[0], +k[1]]; trace(); } });
      onSeg(el, 'w3x', v => { T.x = [+v[0], +v[1]]; T.y = T.x[0] ^ T.x[1]; if (!T.x[pick[0]] && T.x[1 - pick[0]]) pick = [1 - pick[0], pick[1]]; trace(); }); onSeg(el, 'w3tact', v => { T.act = v; trace(); });
      $('#w3-tlr').addEventListener('input', e => { T.lr = +e.target.value; trace(); });
      codePanel($('#w3-code'), { blocks: window.CODE3, map: {
        data: { label: 'The data', tex: R`\b{X} \in \mathbb{R}^{200 \times 2},\quad \b{y} \in \mathbb{R}^{200 \times 1}`, note: 'XOR: class 1 when the signs differ.', go: [['w3-map', 'Show the data']] },
        init: { label: 'Random weights', tex: R`\b{W}^{[1]} \in \mathbb{R}^{2 \times 4},\quad \b{W}^{[2]} \in \mathbb{R}^{4 \times 1}`, note: 'If all weights started equal, all neurons would stay equal.', go: [['w3-net', 'Show the network']] },
        fwd: { label: 'Forward pass', tex: R`\b{Z}^{[l]} = \b{A}^{[l-1]}\b{W}^{[l]} + \b{b}^{[l]},\;\; \b{A}^{[l]} = g(\b{Z}^{[l]})`, go: [['eq-3-1', 'Show Eq. (3.1)'], ['w3-ex', 'Show the matrices']] },
        loss: { label: 'Loss', tex: R`\mathcal{L} = -[\,y\ln\hat y + (1-y)\ln(1-\hat y)\,]`, go: [['eq-3-2', 'Show Eq. (3.2)'], ['w3-loss', 'Show the loss curve']] },
        back: { label: 'Backward pass', tex: R`\begin{gathered}\boldsymbol\delta^{[1]} = (\boldsymbol\delta^{[2]}\b{W}^{[2]\top}) \odot g'(\b{Z}^{[1]})\\ \tfrac{\partial\mathcal{L}}{\partial \b{W}^{[l]}} = \b{A}^{[l-1]\top}\boldsymbol\delta^{[l]}\end{gathered}`, go: [['eq-3-4', 'Show Eq. (3.4)'], ['w3-tb', 'Show it with numbers']] },
        upd: { label: 'Update', tex: R`\b{W}^{[l]} \leftarrow \b{W}^{[l]} - \alpha\,\frac{\partial \mathcal{L}}{\partial \b{W}^{[l]}}`, go: [['eq-3-5', 'Show Eq. (3.5)'], ['w3-tt', 'Show before and after']] },
        inf: { label: 'Inference', tex: R`\hat y > 0.5 \Rightarrow \text{class } 1`, go: [['w3-inf', 'Show a new point']] } } });
      document.addEventListener('chapter', e => { if (e.detail !== 3 && N.run) { stop(); slow(); } });
      fresh(); trace();
    }
  });
  window.CODE3 = [
    ['', 'import numpy as np\nrng = np.random.default_rng(0)\n'],
    ['data', 'X = rng.uniform(-1, 1, (200, 2))                    # one row per sample\ny = (X[:, :1] * X[:, 1:] < 0).astype(float)         # XOR of the signs\nn = len(X)\n'],
    ['init', 'W1 = rng.normal(0, 1, (2, 4)); b1 = np.zeros((1, 4))\nW2 = rng.normal(0, 1, (4, 1)); b2 = np.zeros((1, 1))\nalpha = 1.0\n'],
    ['', 'for step in range(5000):'],
    ['fwd', '    Z1 = X @ W1 + b1                                # [n x 2][2 x 4] = [n x 4]\n    A1 = np.tanh(Z1)\n    Z2 = A1 @ W2 + b2                               # [n x 4][4 x 1] = [n x 1]\n    y_hat = 1 / (1 + np.exp(-Z2))'],
    ['loss', '    loss = -np.mean(y * np.log(y_hat) + (1 - y) * np.log(1 - y_hat))'],
    ['back', '    d2 = (y_hat - y) / n                            # blame at the output\n    d1 = (d2 @ W2.T) * (1 - np.tanh(Z1) ** 2)       # blame at the hidden layer\n    gW2 = A1.T @ d2; gb2 = d2.sum(axis=0, keepdims=True)\n    gW1 = X.T @ d1;  gb1 = d1.sum(axis=0, keepdims=True)'],
    ['upd', '    W2 -= alpha * gW2; b2 -= alpha * gb2\n    W1 -= alpha * gW1; b1 -= alpha * gb1'],
    ['', ''],
    ['inf', 'accuracy = np.mean((y_hat > 0.5) == (y == 1))\nprint("loss", loss, "accuracy", accuracy)']
  ];
}
