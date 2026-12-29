{
  const { ACT } = ML, SETS = { linear: 'One line', xor: 'XOR', ring: 'Ring' };
  function data(kind, seed = 7) {
    const u = ML.rng(seed), P = []; while (P.length < 110) { const x = u() * 2 - 1, y = u() * 2 - 1; let c; if (kind === 'linear') { const m = x + .6 * y - .05; if (Math.abs(m) < .1) continue; c = +(m > 0); } else if (kind === 'xor') { if (Math.abs(x) < .07 || Math.abs(y) < .07) continue; c = +(x * y < 0); } else { const r = Math.hypot(x, y); if (r > .98 || (r > .46 && r < .6)) continue; c = +(r < .5); } P.push([x, y, c]); } return P;
  }
  const S = { set: 'xor', hid: [], act: 'tanh', lr: .8, seed: 4, net: null, n: 0, h: [], D: data('xor') }, X = () => S.D.map(p => [p[0], p[1]]), Y = () => S.D.map(p => p[2]);
  const fresh = () => { S.net = NET.make([2, ...S.hid, 1], S.act, S.seed); S.n = 0; S.h = [NET.loss(S.net, X(), Y())]; }; fresh();
  const PRE = { one: ['xor', [], 'tanh', .8], four: ['xor', [4], 'tanh', .8], ring: ['ring', [4], 'tanh', .8], lin: ['xor', [4, 4], 'linear', .1] };
  const P = Plot({ x: [-1, 1], y: [-1, 1], w: 470, h: 440, xl: 'Input 1', yl: 'Input 2', nx: 4, ny: 4, L: 46 });
  /* the fold: two ReLU neurons that solve XOR exactly */
  const relu = v => Math.max(0, v), fold = ([a, b]) => [relu(a + b), relu(a + b - 1)], XR = [[0, 0, 0], [0, 1, 1], [1, 0, 1], [1, 1, 0]], Q = Plot({ x: [-.5, 2.5], y: [-.5, 1.6], w: 500, h: 380, xl: '', yl: '', nx: 6, ny: 4 });
  const T = x => .5 + .32 * Math.sin(2 * Math.PI * x * 1.1) + .16 * Math.sin(2 * Math.PI * x * 2.7), C = Plot({ x: [0, 1], y: [-.2, 1.2], w: 520, h: 330, xl: 'Input', yl: 'Output' });
  lesson('mlp', {
    lede: 'One neuron draws one straight cut. A layer of them folds the paper, and on folded paper one straight cut can do almost anything.', needs: ['perceptron', 'activations'],
    why: { h: 'Remember the wall?', html: `
<p>In lesson 17 no single line could solve XOR: yes if exactly one of two switches is on. The four points are easy to draw and impossible to separate with one cut.</p>
<p>Here is a trick from kindergarten. To cut a star out of paper you do not cut out ten edges. You <em>fold</em> the paper a few times and make one straight cut. Unfold it, and the straight cut has become a star.</p>
<p>A hidden layer is the folding. It moves the points around so that those which belong together land together. The last neuron then only needs its one straight line.</p>
${guessBox('A network with two hidden layers of four neurons solves XOR. You replace its tanh by “linear” and train again. What does the border look like?', ['A gentler curve', 'One straight line, however long you train', 'Two crossing lines'], 1, 'Without a bend there is no fold, only turning and stretching. The layers multiply out to one. Try preset 4 in the lab.')}` },
    build: { h: 'Layers, and what they do to space', html: R`
<p>A <b>multi-layer perceptron</b>, MLP for short, is neurons in rows. Every neuron in a layer sees <em>all</em> outputs of the layer before, makes its own weighted sum, bends it, and passes it on. Layers between input and output are called <b>hidden</b>, simply because nobody outside sees their values.</p>
<h3>One layer is one matrix multiplication</h3>
<p>Put the weights of each neuron in a column. Put each example in a row. Then a whole layer, for all examples at once, is</p>
$$\mathbf Z=\mathbf A\,\mathbf W+\mathbf b,\qquad\mathbf A_{\text{new}}=f(\mathbf Z)$$
<p>If 100 examples with 2 numbers each enter a layer of 4 neurons, the shapes are $[100\times2]\cdot[2\times4]=[100\times4]$. The inner numbers must agree, and the outer ones remain. Follow the shapes and you can read any network.</p>
<h3>What a hidden layer does</h3>
<p>Each hidden neuron asks its own question, such as “is input 1 plus input 2 above 1?”. Its answers become new coordinates for every point. The next layer does not see the original inputs at all. It only sees the answers. Training chooses questions whose answers make the next step easy.</p>
<h3>How much can it do?</h3>
<p>With enough neurons in one hidden layer, a network can come as close as you like to any continuous curve on a limited range. This is called <b>universal approximation</b>. It says that good weights <em>exist</em>. It does not say that training will find them, or that they work on new data.</p>
<p>Depth makes it cheaper. Each layer folds what the previous one already folded, so the number of pieces can double with every layer, instead of growing by one with every neuron.</p>` },
    lab: { h: 'Train one in your browser', html: `<p>Press <b>1</b> and see it fail. Then press <b>2</b>. The small squares are what each neuron sees: blue where its output is high, orange where it is low.</p>${lab('l19', svgBox('l19-map', 'What the network believes, with the data points', 470, 440), `<div class="bar">${btn('p-one', '1. One neuron', 'small')}${btn('p-four', '2. Four hidden', 'small')}${btn('p-ring', '3. The ring', 'small')}${btn('p-lin', '4. No bend', 'small')}</div>${svgBox('l19-net', 'The network: blue lines are positive weights, orange lines negative', 520, 250)}${bar(btn('train', 'Train', 'go'), btn('step', 'Step once'), btn('reset', 'New start', 'quiet'))}${statBox('l19-st')}<details class="full"><summary>Change the network yourself</summary><div class="full-b">${field('Data', seg('l19s', Object.entries(SETS), 'xor', 'data'))}${field('Bend', seg('l19a', [['tanh', 'Tanh'], ['relu', 'ReLU'], ['gelu', 'GELU'], ['sigmoid', 'Sigmoid'], ['linear', 'None']], 'tanh', 'activation'))}<div class="bar">${btn('addl', 'Add a layer', 'small')}${btn('dell', 'Remove a layer', 'small')}</div><div id="l19-hs"></div>${slider('l19-lr', 'Rate $\\alpha$', .01, 3, .01, .8, 'learning rate')}<div id="l19-loss"></div></div></details>`, ['With four hidden neurons, look at the small squares: each has its own simple border. The big map is their weighted sum.', 'New start draws new random weights. With few neurons, some starts get stuck.'])}
<h3>Fold the paper</h3><p>Two ReLU neurons are enough for XOR. The first gives $x_1+x_2$. The second gives $x_1+x_2-1$, but never below 0. Slide from the original paper to what the last neuron sees.</p>${lab('l19f', svgBox('l19-fold', 'The plane being folded by two neurons', 500, 380) + classLegend('should say 1', 'should say 0'), `${slider('l19-t', 'Fold', 0, 1, .01, 0, 'how far the paper is folded')}${say('l19-ft')}${table(['Switches', 'Neuron 1', 'Neuron 2', 'Answer: n1 − 2·n2'], XR.map(r => { const h = fold(r); return [`${r[0]}, ${r[1]}`, h[0], h[1], `<b>${h[0] - 2 * h[1]}</b>`]; }))}`, ['The two blue points land on exactly the same spot. That is the fold.'])}
<h3>Build any curve out of bends</h3><p>One input, one output. Each hidden ReLU neuron adds one corner. Give the network more neurons.</p>${lab('l19c', svgBox('l19-cur', 'A target curve and the network that copies it', 520, 330), `${slider('l19-n', 'Neurons', 1, 40, 1, 4, 'hidden neurons')}${field('Show', seg('l19v', [['sum', 'The sum'], ['parts', 'Each neuron']], 'sum', 'what to show'))}${statBox('l19-s3')}`, ['Twice the neurons, about a quarter of the largest gap.', 'Each neuron alone is a straight line that starts somewhere. Together they follow the curve.'])}
<h3>Read the shapes</h3>${`<div class="lab" id="l19x"><div class="bar" id="l19-ls"></div><div id="l19-ex"></div></div>`}` },
    hand: { h: 'XOR with matrices', html: R`<p>All four cases go through at once, one per row. The weights are the two folding neurons from above.</p>${hand('h19', [
      ['The hidden sums', R`$$\underbrace{\begin{bmatrix}0&0\\0&1\\1&0\\1&1\end{bmatrix}}_{[4\times2]}\underbrace{\begin{bmatrix}1&1\\1&1\end{bmatrix}}_{[2\times2]}+\begin{bmatrix}0&-1\end{bmatrix}=\underbrace{\begin{bmatrix}0&-1\\1&0\\1&0\\2&1\end{bmatrix}}_{[4\times2]}$$`],
      ['The bend', R`<p>ReLU turns negatives into 0. Only the $-1$ changes. That single change is all the difference between solvable and impossible.</p>$$\mathbf A=\begin{bmatrix}0&0\\1&0\\1&0\\2&1\end{bmatrix}$$`],
      ['The output', R`$$\begin{bmatrix}0&0\\1&0\\1&0\\2&1\end{bmatrix}\begin{bmatrix}1\\-2\end{bmatrix}=\begin{bmatrix}0\\1\\1\\0\end{bmatrix}$$<p>Exactly XOR.</p>`],
      ['Count the parameters', R`<p>Layer 1: $2\times2$ weights and 2 biases. Layer 2: 2 weights and 1 bias. In total $4+2+2+1=\boxed{9}$. In general, a layer from $a$ to $b$ neurons has $(a+1)\,b$.</p>`]])}` },
    maths: { parts: [
      ['One layer, written exactly', R`Eq.(3.1)<p>This is the layer formula for any layer $l$.</p>${eq('3.1', R`\b{Z}^{[l]} = \b{A}^{[l-1]}\,\b{W}^{[l]} + \b{b}^{[l]}, \qquad \b{A}^{[l]} = f\!\left(\b{Z}^{[l]}\right)`, [[R`\b{A}^{[l-1]} \in \mathbb{R}^{n \times d_{l-1}}`, 'outputs of the layer before, one row per sample. $\\b{A}^{[0]} = \\b{X}$'], [R`\b{W}^{[l]} \in \mathbb{R}^{d_{l-1} \times d_l}`, 'one column of weights per neuron'], [R`\b{b}^{[l]} \in \mathbb{R}^{1 \times d_l}`, 'one bias per neuron, added to every row'], ['f', 'the activation function, applied to each number']])}`.replace('Eq.(3.1)<p>', '<p>')],
      ['A ReLU layer can copy any curve (in one dimension)', R`<p>Put $n+1$ points $k_0<k_1<\dots<k_n$ evenly on the range and join the target's values there by straight lines. Between $k_{i}$ and $k_{i+1}$ the slope is $s_i$. Now build this zigzag from ReLUs:</p>$$g(x)=T(k_0)+s_0\,\mathrm{ReLU}(x-k_0)+\sum_{i=1}^{n-1}(s_i-s_{i-1})\,\mathrm{ReLU}(x-k_i)$$<p>To the right of $k_i$ all earlier terms are switched on, and their slopes add up to $s_0+(s_1-s_0)+\dots+(s_i-s_{i-1})=s_i$. Correct in every piece.</p><p><b>How close?</b> If the target's second derivative is at most $K$, a straight join over a gap $h$ misses by at most $\frac{Kh^2}{8}$. With $n$ neurons $h=1/n$, so the miss is at most $\frac{K}{8n^2}$. Take $n$ large enough and you beat any tolerance. $\square$ The curve lab does exactly this construction.</p>`],
      ['Why depth is cheap', R`<p>Take the fold $t(x)=2\,\mathrm{ReLU}(x)-4\,\mathrm{ReLU}(x-\frac12)$ on the range 0 to 1. It goes up to 1 and back down: two pieces, two neurons. Apply it again to its own output, $t(t(x))$: up, down, up, down. After $L$ layers there are $2^L$ pieces from only $2L$ neurons.</p><p>A single hidden layer with $m$ ReLUs has at most $m+1$ pieces, because each neuron adds at most one corner. To match 20 layers of 2 neurons you would need more than a million neurons side by side. $\square$</p>`],
      ['Without the bend, everything collapses', R`<p>With $f(z)=z$, two layers give $(\mathbf X\mathbf W_1+\mathbf b_1)\mathbf W_2+\mathbf b_2=\mathbf X(\mathbf W_1\mathbf W_2)+(\mathbf b_1\mathbf W_2+\mathbf b_2)$: one layer. The full proof is in <a href="#activations/maths">lesson 18</a>.</p>`]] },
    code: { programs: [{ name: 'PyTorch', tabs: [
      ['Data', `import torch

torch.manual_seed(0)
X = torch.rand(400, 2) * 2 - 1                       # one row per sample
y = (X[:, :1] * X[:, 1:] < 0).float()                # XOR of the signs
X_test = torch.rand(200, 2) * 2 - 1
y_test = (X_test[:, :1] * X_test[:, 1:] < 0).float()`, 'The XOR pattern from the lab.'],
      ['Train', `from torch import nn

net = nn.Sequential(
    nn.Linear(2, 4), nn.Tanh(),          # [n x 2] -> [n x 4]
    nn.Linear(4, 1))                     # [n x 4] -> [n x 1]
opt = torch.optim.Adam(net.parameters(), lr=0.03)
loss_of = nn.BCEWithLogitsLoss()         # contains the sigmoid

for step in range(1500):
    loss = loss_of(net(X), y)
    opt.zero_grad(); loss.backward(); opt.step()
print("parameters:", sum(p.numel() for p in net.parameters()), " loss:", round(loss.item(), 3))`, 'The four-line loop from lesson 6 has not changed. Only the model has.'],
      ['Use', `with torch.no_grad():                    # no slopes needed when we only ask
    right = ((net(X_test) > 0) == (y_test > 0.5)).float().mean()
    print(f"right on new points: {right:.1%}")
    print("chance for (0.6, -0.5):", torch.sigmoid(net(torch.tensor([[0.6, -0.5]]))).item())`, 'Using a network means running the layers once, left to right.']] },
    { name: 'scikit-learn', tabs: [
      ['Data', `from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split

X, y = load_digits(return_X_y=True)          # 1,797 small pictures of digits
X_train, X_test, y_train, y_test = train_test_split(X / 16, y, random_state=0)`, 'Pixels run from 0 to 16, so dividing by 16 puts them in 0 to 1.'],
      ['Train', `from sklearn.neural_network import MLPClassifier

net = MLPClassifier(hidden_layer_sizes=(64,), activation="relu",
                    early_stopping=True, max_iter=500, random_state=0)
net.fit(X_train, y_train)`, 'Good for quick experiments on tables. For anything bigger, use PyTorch.'],
      ['Use', `print("right on new digits:", round(net.score(X_test, y_test), 3))
print([w.shape for w in net.coefs_])         # read the shapes`, 'The shapes should be (64, 64) and (64, 10): 64 pixels to 64 neurons to 10 digits.']] }] },
    check: [
      { q: 'A layer turns [32 × 10] into [32 × 50]. What shape is its weight matrix?', o: ['[10 × 50]', '[50 × 10]', '[32 × 50]'], a: 0, why: '$[32\\times10]\\cdot[10\\times50]=[32\\times50]$. The number of examples never appears in the weights, so the same network works for any number of rows.', go: ['l19x', 'Read the shapes'] },
      { q: 'What does the last neuron of an MLP see?', o: ['The original inputs', 'Only the outputs of the last hidden layer', 'Both'], a: 1, why: 'It draws a straight line, but in the folded space. That line looks curved when you unfold it.', go: ['l19f', 'Fold the paper'] },
      { q: 'Universal approximation says one hidden layer is enough. So why use more?', o: ['The theorem is wrong', 'It may need a huge number of neurons, and depth gets there with fewer', 'More layers always train faster'], a: 1, why: 'Folds multiply with depth: 20 small layers can make a million pieces.', go: ['maths', 'See the count'] }],
    init(el) {
      const host = $('#l19'), short = { sum: 0 };
      const node = (l, k) => { const s = S.net.sizes, L = s.length - 1; return [34 + 452 * l / L, 134 + (k - (s[l] - 1) / 2) * Math.min(56, 216 / s[l])]; };
      function netPic() {
        const N = S.net, L = N.W.length, big = Math.max(.5, ...N.W.flat(2).map(Math.abs)), R0 = 14, g = []; for (let i = 0; i < R0; i++) for (let j = 0; j < R0; j++) g.push([(j + .5) / R0 * 2 - 1, 1 - (i + .5) / R0 * 2]); const { A } = NET.forward(N, g); let s = '';
        N.W.forEach((W, l) => W.forEach((r, i) => r.forEach((w, j) => { const [a, b] = node(l, i), [c, d] = node(l + 1, j), m = (a + c) / 2; s += `<path d="M${a} ${b}C${m} ${b} ${m} ${d} ${c} ${d}" fill="none" stroke="${w > 0 ? COL.one : COL.zero}" stroke-opacity=".75" stroke-width="${(.4 + 4.5 * Math.abs(w) / big).toFixed(2)}"/>`; })));
        N.sizes.forEach((n, l) => { for (let k = 0; k < n; k++) { const [x, y] = node(l, k), z = Math.min(40, 200 / n), v = A[l].map(r => r[k]), m = l === L || N.act === 'sigmoid' && l ? null : Math.max(1e-9, ...v.map(Math.abs)), c = z / R0; let d1 = ''; const lv = ['', '', '', '']; v.forEach((q, i) => { const t = m ? q / m : (q - .5) * 2, id = t > .5 ? 0 : t > 0 ? 1 : t > -.5 ? 2 : 3; lv[id] += `M${(x - z / 2 + (i % R0) * c).toFixed(1)} ${(y - z / 2 + Math.floor(i / R0) * c).toFixed(1)}h${(c + .2).toFixed(1)}v${(c + .2).toFixed(1)}h-${(c + .2).toFixed(1)}z`; }); s += `<rect x="${x - z / 2}" y="${y - z / 2}" width="${z}" height="${z}" fill="${COL.paper}"/>` + lv.map((d, i) => `<path d="${d}" fill="${['var(--one-m)', COL.oneBg, COL.zeroBg, 'var(--zero-m)'][i]}"/>`).join('') + `<rect x="${x - z / 2}" y="${y - z / 2}" width="${z}" height="${z}" fill="none" stroke="${COL.ink}"/>`; } });
        $('#l19-net').innerHTML = s + ['inputs', ...S.hid.map((_, i) => `layer ${i + 1}`), 'output'].map((t, l) => `<text x="${node(l, 0)[0]}" y="13" text-anchor="middle">${t}</text>`).join('');
      }
      const draw = q => {
        const f = (a, b) => NET.at(S.net, [a, b]) - .5; $('#l19-map').innerHTML = P.draw(contour(P, f, 0, `stroke="${COL.accent}" stroke-width="2.5"`, q) + S.D.map(p => mark(P.X(p[0]), P.Y(p[1]), p[2], 5)).join(''), '', region(P, f, q)); netPic();
        $('#l19-st').innerHTML = stats([[plain(S.h.at(-1), 3), 'loss', 'hot'], [`${Math.round(100 * NET.right(S.net, X(), Y()))}%`, 'on the right side', 'ok'], [S.n, 'steps'], [NET.params(S.net.sizes), 'parameters']]); $('#l19-loss').innerHTML = S.h.length > 1 ? `<p class="cap">Loss</p>${spark(S.h, { color: COL.loss, h: 100 }).replace(/\d+ steps<\/text>/, `${S.n} steps</text>`)}` : '';
      };
      let lay = 0; const shapes = () => { const N = S.net, L = N.W.length, l = Math.min(lay, L - 1), x4 = X().slice(0, 4).map(r => r.map(v => Math.round(v * 100) / 100)), { A, Z } = NET.forward(N, x4), nm = (n, k) => R`\b{${n}}^{[${k}]}`, h = k => (k === 0 ? ['input 1', 'input 2'] : k === L ? ['out'] : Array.from({ length: N.sizes[k] }, (_, i) => `n${i + 1}`)); $('#l19-ls').innerHTML = `<span>The first four points, through</span>${seg('l19l', N.W.map((_, i) => [i, i === L - 1 ? 'the output layer' : `layer ${i + 1}`]), l, 'layer')}`; mulExplorer($('#l19-ex'), { L: A[l], Rm: N.W[l], b: [N.b[l]], C: Z[l], nL: nm('A', l), nR: nm('W', l + 1), nb: nm('b', l + 1), nC: nm('Z', l + 1), rows: ['point 1', 'point 2', 'point 3', 'point 4'], rRows: h(l), outCols: h(l + 1), sym: ['a', 'w', 'z', 'b'] }); };
      const sync = () => { setSeg(host, 'l19s', S.set); setSeg(host, 'l19a', S.act); $('#l19-lr').value = S.lr; setOut('l19-lr', S.lr.toFixed(2)); $('#l19-hs').innerHTML = S.hid.length ? S.hid.map((n, i) => slider(`l19-h${i}`, `Layer ${i + 1}`, 1, 8, 1, n, `neurons in layer ${i + 1}`)).join('') : '<p class="small">No hidden layer: a single neuron.</p>'; S.hid.forEach((n, i) => setOut(`l19-h${i}`, n)); }, all = () => { sync(); draw(6); shapes(); };
      const tick = k => { for (let i = 0; i < k; i++) NET.step(S.net, X(), Y(), S.lr); S.n += k; S.h.push(NET.loss(S.net, X(), Y())); if (S.h.length > 300) S.h = S.h.filter((_, i) => i % 2 === 0); };
      const run = runner($('[data-act=train]', host), () => { tick(8); const go = S.n < 5000 && Number.isFinite(S.h.at(-1)) && S.h.at(-1) > .01; draw(go ? 11 : 6); if (!go) shapes(); return go; });
      const start = () => { run.stop(); fresh(); all(); }, pre = k => { const [s, h, a, r] = PRE[k]; Object.assign(S, { set: s, hid: [...h], act: a, lr: r, D: data(s) }); start(); run.toggle(); };
      onAct(host, { 'p-one': () => pre('one'), 'p-four': () => pre('four'), 'p-ring': () => pre('ring'), 'p-lin': () => pre('lin'), train() { run.toggle(); if (!run.on) all(); }, step() { run.stop(); tick(1); all(); }, reset() { S.seed++; start(); }, addl() { if (S.hid.length < 3) { S.hid.push(4); start(); } }, dell() { if (S.hid.length) { S.hid.pop(); start(); } } });
      onSeg(host, 'l19s', v => { S.set = v; S.D = data(v); start(); }); onSeg(host, 'l19a', v => { S.act = v; start(); }); host.addEventListener('change', e => { const m = e.target.id.match(/^l19-h(\d)$/); if (m) { S.hid[+m[1]] = +e.target.value; start(); } }); host.addEventListener('input', e => { if (/^l19-h\d$/.test(e.target.id)) setOut(e.target.id, e.target.value); }); $('#l19-lr').addEventListener('input', e => { S.lr = +e.target.value; setOut('l19-lr', S.lr.toFixed(2)); }); onSeg($('#l19x'), 'l19l', v => { lay = +v; shapes(); }); all();
      onSlide(['l19-t'], () => { const t = val('l19-t'), m = p => { const h = fold(p); return [Q.X(p[0] + t * (h[0] - p[0])), Q.Y(p[1] + t * (h[1] - p[1]))]; }, G = []; for (let k = -2; k <= 6; k++) { const a = [], b = []; for (let i = 0; i <= 60; i++) { const s = -.5 + 2 * i / 60; a.push(m([k / 4, s])); b.push(m([s, k / 4])); } G.push(a, b); } const end = t > .97; $('#l19-fold').innerHTML = Q.draw(G.map(g => `<path d="${linePath(g)}" fill="none" stroke="${COL.soft}" stroke-opacity=".4"/>`).join('') + (end ? `<path d="M${Q.X(-.5)} ${Q.Y(-.5)}L${Q.X(2.5)} ${Q.Y(1)}" stroke="${COL.accent}" stroke-width="3"/>` : '') + XR.map(r => { const q = m(r); return mark(q[0], q[1], r[2], 10); }).join(''), `<text class="axl" x="270" y="374" text-anchor="middle">${end ? 'Output of neuron 1' : t < .03 ? 'Switch 1' : 'on the way'}</text>`); $('#l19-ft').innerHTML = end ? 'Both blue points sit at (1, 0). Now one straight line has blue below it and both orange points above it.' : t < .03 ? 'The original paper. No straight line separates blue from orange.' : 'Folding. The paper never tears: close points stay close.'; }, { 'l19-t': v => `${Math.round(v * 100)}%` });
      let view = 'sum'; const cur = () => { const n = val('l19-n'), k = Array.from({ length: n + 1 }, (_, i) => i / n), s = k.slice(1).map((v, i) => (T(v) - T(k[i])) * n), w = s.map((v, i) => (i ? v - s[i - 1] : v)), g = x => T(0) + ML.sum(w.map((c, i) => c * relu(x - k[i]))); let gap = 0; for (let i = 0; i <= 1000; i++) gap = Math.max(gap, Math.abs(g(i / 1000) - T(i / 1000))); $('#l19-cur').innerHTML = C.draw(C.line(T, COL.edge, 'stroke-width="6" stroke-linecap="round"', 300).replace('stroke-width="2.25" ', '') + (view === 'parts' ? w.map((c, i) => C.line(x => T(0) + c * relu(x - k[i]), i % 2 ? COL.one : COL.zero, 'stroke-opacity=".6"')).join('') : `<path d="${linePath(k.map(x => [C.X(x), C.Y(g(x))]))}" fill="none" stroke="${COL.accent}" stroke-width="2.5"/>` + k.slice(0, -1).map(x => `<circle cx="${C.X(x)}" cy="${C.Y(g(x))}" r="4" fill="${COL.accent}"/>`).join(''))); $('#l19-s3').innerHTML = stats([[n, n === 1 ? 'neuron' : 'neurons'], [gap.toFixed(3), 'largest gap', 'hot']]); };
      onSlide(['l19-n'], cur); onSeg($('#l19c'), 'l19v', v => { view = v; cur(); }); initHand('h19');
    }
  });
}
