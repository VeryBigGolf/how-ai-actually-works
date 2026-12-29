{
  const { ACT, sig } = ML, AN = { tanh: 'Tanh', relu: 'ReLU', sigmoid: 'Sigmoid', gelu: 'GELU' };
  const T0 = () => ({ W1: [[.5, -.4], [.3, .8]], b1: [[.1, -.2]], W2: [[.7], [-.6]], b2: [[.05]], x: [1, 0], y: 1, act: 'tanh', lr: .5, n: 0 });
  let T = T0(), pick = [0, 0], stage = 0;
  function tr(P = T) {
    const g = ACT[P.act], z1 = [0, 1].map(j => P.x[0] * P.W1[0][j] + P.x[1] * P.W1[1][j] + P.b1[0][j]), a1 = z1.map(z => g.f(z)), z2 = a1[0] * P.W2[0][0] + a1[1] * P.W2[1][0] + P.b2[0][0], yh = sig(z2);
    const L = -(P.y ? Math.log(yh) : Math.log(1 - yh)), dy = (yh - P.y) / (yh * (1 - yh)), s2 = yh * (1 - yh), d2 = dy * s2, gp = z1.map(z => g.d(z)), d1 = [0, 1].map(j => d2 * P.W2[j][0] * gp[j]);
    return { z1, a1, z2, yh, L, dy, s2, d2, gp, d1, gW1: [0, 1].map(i => [0, 1].map(j => d1[j] * P.x[i])), gb1: [d1], gW2: a1.map(a => [d2 * a]), gb2: [[d2]] };
  }
  const KEYS = ['W1', 'b1', 'W2', 'b2'], PAR = [...[0, 1].flatMap(i => [0, 1].map(j => ({ s: `w_{${i + 1}${j + 1}}^{[1]}`, k: 'W1', i, j }))), ...[0, 1].map(j => ({ s: `b_{${j + 1}}^{[1]}`, k: 'b1', i: 0, j })), ...[0, 1].map(i => ({ s: `w_{${i + 1}1}^{[2]}`, k: 'W2', i, j: 0 })), { s: 'b_1^{[2]}', k: 'b2', i: 0, j: 0 }];
  const stepped = () => { const g = tr(), P = { ...T }; KEYS.forEach(k => { P[k] = T[k].map((r, i) => r.map((v, j) => v - T.lr * g['g' + k][i][j])); }); return P; };
  const nudge = (p, e) => { const P = { ...T, [p.k]: T[p.k].map(r => [...r]) }; P[p.k][p.i][p.j] += e; return tr(P).L; };
  function graph() {
    const t = tr(), [pi, pj] = pick, p = { x: [[58, 74], [58, 236]], h: [[250, 74], [250, 236]], o: [[430, 155]] }, back = stage > 0, LS = COL.loss;
    const wire = (a, b, w, hot, id) => `<g${id ? ` data-e="${id}" style="cursor:pointer"` : ''}><path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" stroke="transparent" stroke-width="16"/><path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" stroke="${hot ? LS : w >= 0 ? 'var(--one-m)' : 'var(--zero-m)'}" stroke-width="${hot ? 3.5 : 1.75}"/></g>`, tag = (a, b, w, f, hot) => { const x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f; return `<rect x="${x - 23}" y="${y - 11}" width="46" height="21" rx="3" fill="${COL.paper}"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="14"${hot ? ` style="fill:var(--M-t);font-weight:600"` : ''}>${plain(w, 2)}</text>`; };
    const nd = (q, v, s, d, dy = 48) => `<circle cx="${q[0]}" cy="${q[1]}" r="30" fill="${COL.paper}" stroke="${COL.ink}" stroke-width="1.5"/><text x="${q[0]}" y="${q[1] + 5}" text-anchor="middle" font-size="15">${plain(v, Number.isInteger(v) ? 0 : 3)}</text><text x="${q[0]}" y="${q[1] + dy}" text-anchor="middle" font-size="13">${s}</text>${d == null ? '' : `<text x="${q[0]}" y="${q[1] + dy + 18}" text-anchor="middle" font-size="13.5" style="fill:var(--M-t)">blame ${plain(d, 4)}</text>`}`;
    let s = ''; for (const i of [0, 1]) for (const j of [0, 1]) s += wire(p.x[i], p.h[j], T.W1[i][j], i === pi && j === pj, `${i}${j}`); for (const j of [0, 1]) s += wire(p.h[j], p.o[0], T.W2[j][0], j === pj); s += `<path d="M460 155H500" stroke="${LS}" stroke-width="2"/>`;
    for (const i of [0, 1]) for (const j of [0, 1]) s += tag(p.x[i], p.h[j], T.W1[i][j], i === j ? .5 : .28, i === pi && j === pj); for (const j of [0, 1]) s += tag(p.h[j], p.o[0], T.W2[j][0], .5, j === pj);
    return s + nd(p.x[0], T.x[0], 'input 1') + nd(p.x[1], T.x[1], 'input 2') + nd(p.h[0], t.a1[0], 'hidden 1', stage > 1 ? t.d1[0] : null) + nd(p.h[1], t.a1[1], 'hidden 2', stage > 1 ? t.d1[1] : null) + nd(p.o[0], t.yh, 'output', back ? t.d2 : null) + `<text x="532" y="150" text-anchor="middle" font-size="13">loss</text><text x="532" y="169" text-anchor="middle" font-size="15" style="fill:var(--M-t);font-weight:600">${plain(t.L, 3)}</text>`;
  }
  /* depth: a real network with 16 neurons per layer, 40 random inputs */
  const DX = (() => { const u = ML.rng(3); return Array.from({ length: 40 }, () => [ML.gauss(u), ML.gauss(u)]); })(), DY = DX.map(r => (r[0] * r[1] > 0 ? 1 : 0));
  let act = 'sigmoid', view = 'back';
  const F = (z, a, q) => (a === 'relu' ? R`\max(0,${num(z, q)})` : a === 'sigmoid' ? R`\sigma(${num(z, q)})` : a === 'tanh' ? R`\tanh(${num(z, q)})` : R`\mathrm{GELU}(${num(z, q)})`);
  lesson('backprop', {
    lede: 'The answer was wrong. Which of a million weights is to blame, and by how much? Backpropagation finds out in a single sweep.', needs: ['mlp', 'gradient-descent'],
    why: { h: 'Who is to blame?', html: `
<p>A network says “10% chance of rain”, and it pours. Something in there must change. But the network has a million weights, and each one had a tiny part in the answer. For gradient descent we need the slope of the loss for <em>every single one</em>.</p>
<p>The obvious way is to try. Nudge one weight, run the whole network again, see how the loss changes, put it back. That works, and it costs one full run per weight. A million runs for one step of learning. For a language model you would wait longer than the universe is old.</p>
<p>The way out is to notice that all these questions share most of their work. If you know how much the <em>output</em> of a neuron is to blame, you almost know how much each of its weights is to blame. So start at the end and pass the blame backwards.</p>
${guessBox('How does the cost of <b>all</b> slopes by backpropagation compare with one forward run?', ['About the same, a few times as much', 'One run for every weight', 'It depends on the learning rate'], 0, 'One sweep back costs roughly one or two sweeps forward, however many weights there are. Without this, deep learning would not exist.')}` },
    build: { h: 'The chain rule, organised well', html: R`
<h3>A chain of small effects</h3>
<p>Imagine gears. Turn the first by 1 and the second turns by 2. Turn the second by 1 and the third turns by 3. So turning the first by 1 turns the third by $2\times3=6$. Effects along a chain <b>multiply</b>. That is the chain rule.</p>
<p>In a network the chain from a weight to the loss looks like this: the weight changes a neuron's <em>sum</em>, the sum changes its <em>output</em>, the output changes the <em>next sum</em>, and so on, until the <em>loss</em>. Each link has a simple slope:</p>
<ul class="plain"><li>from a weight to the sum: the <b>input</b> on that wire</li><li>from the sum to the output: the slope of the <b>activation</b></li><li>from an output to the next sum: the <b>weight</b> on that wire</li></ul>
<h3>Forward, then backward</h3>
<ol><li><b>Forward.</b> Run the network and remember every sum and every output.</li><li><b>Backward.</b> At the output, the blame is simply prediction minus truth. Pass it back along the wires, multiplied by the weights. Where several wires meet, add up. At each neuron multiply by the slope of its activation.</li><li><b>Collect.</b> The slope for a weight is the input on its wire times the blame of the neuron it leads to.</li><li><b>Step.</b> Move every weight a little against its slope.</li></ol>
<h3>Long chains are dangerous</h3>
<p>Each layer multiplies the blame by something. If that is typically 0.5, after 30 layers a billionth is left: <b>vanishing gradients</b>, and the first layers learn nothing. If it is 2, the blame grows a billionfold: <b>exploding gradients</b>, and training blows up. Much of the next lesson is about keeping this number close to 1.</p>
${note('The idea was found several times. The 1986 paper by Rumelhart, Hinton and Williams made it famous.')}` },
    lab: { h: 'Trace the blame', html: `<p>A real network, small enough to check with a calculator. It is learning XOR. Click a wire on the left side to choose the weight you want to blame.</p>${lab('l20', svgBox('l20-g', 'Two inputs, two hidden neurons, one output', 570, 325) + '<div id="l20-eq"></div>', `${bar(btn('next', 'Pass the blame back', 'go'), btn('reset', 'Reset', 'quiet'))}${say('l20-t')}${field('Input', seg('l20x', [['00', '0, 0'], ['10', '1, 0'], ['01', '0, 1'], ['11', '1, 1']], '10', 'XOR input'))}${field('Bend', seg('l20a', Object.entries(AN).filter(k => k[0] !== 'gelu'), 'tanh', 'activation'))}${slider('l20-r', 'Rate $\\alpha$', .05, 2, .05, .5, 'learning rate')}${statBox('l20-st')}<details class="full"><summary>All nine slopes, checked by nudging</summary><div class="full-b" id="l20-tab"></div></details>`, ['Choose input 0, 0 and pick any wire. An input of 0 had no part in the mistake, so its weight gets no blame.', 'With ReLU, a hidden neuron at 0 passes no blame back at all.', 'Open “All nine slopes”. The second column comes from nudging each weight a tiny bit. The numbers agree.'])}
<h3>Thirty layers of chain rule</h3><p>A real network with 16 neurons in every layer and random weights. The bars show how much blame reaches each layer, on a scale where each line is ten times the one below.</p>${lab('l20d', svgBox('l20-bars', 'Size of the blame in each layer, on a logarithmic scale', 520, 340), `${field('Bend', seg('l20b', Object.entries(AN), 'sigmoid', 'activation'))}${slider('l20-l', 'Layers', 2, 30, 1, 12, 'number of hidden layers')}${slider('l20-w', 'Weight size', .3, 4, .05, 1, 'size of the random weights')}${statBox('l20-s2')}${say('l20-t2')}`, ['Sigmoid fades at almost any weight size, because its slope is at most 0.25.', 'ReLU with size 1.4 stays level. That is no accident: the square root of 2 comes up again in lesson 21.', 'Push the size to 3 and the first layers get enormous blame.'])}` },
    hand: { h: 'One weight, with pen and paper', html: R`<p>The shortest network: one input $x=2$, one hidden neuron with ReLU, one output, no biases. Weights $w_1=0.5$ and $w_2=3$. The target is $1$ and the loss is $\frac12(\hat y-1)^2$.</p>${hand('h20', [
      ['Forward', R`$$z=0.5\times2=1,\quad a=\mathrm{ReLU}(1)=1,\quad\hat y=3\times1=3,\quad\cM{\mathcal L}=\tfrac12(3-1)^2=2$$`],
      ['Blame at the output', R`$$\cM{\frac{\partial\mathcal L}{\partial\hat y}}=\hat y-1=\boxed{2}$$<p>One unit higher at the output would cost 2 more.</p>`],
      ['The second weight', R`<p>Its input was $a=1$, so its slope is $2\times1=\boxed{2}$.</p>`],
      ['Pass it back', R`<p>To the hidden output, along $w_2$: $2\times3=6$. Through the ReLU, whose slope is 1 here: still $6$.</p>`],
      ['The first weight', R`<p>Its input was $x=2$, so its slope is $6\times2=\boxed{12}$.</p>`],
      ['Check by nudging', R`<p>Take $w_1=0.501$. Then $\hat y=3\times1.002=3.006$ and $\cM{\mathcal L}=\frac12(2.006)^2=2.012018$. The loss rose by $0.012018$ for a nudge of $0.001$: about $12$. Correct.</p>`]])}` },
    maths: { parts: [
      ['The chain for one weight', R`${eq('3.3', R`\frac{\partial \cM{\mathcal{L}}}{\partial w_{ij}^{[1]}} = \frac{\partial \cM{\mathcal{L}}}{\partial \hat{y}} \cdot \frac{\partial \hat{y}}{\partial z^{[2]}} \cdot \frac{\partial z^{[2]}}{\partial a_j^{[1]}} \cdot \frac{\partial a_j^{[1]}}{\partial z_j^{[1]}} \cdot \frac{\partial z_j^{[1]}}{\partial w_{ij}^{[1]}}`, [[R`w_{ij}^{[1]}`, 'weight from input $i$ to hidden neuron $j$'], [R`a_j^{[1]},\, z_j^{[1]}`, 'output and raw sum of hidden neuron $j$'], [R`z^{[2]}`, 'raw sum of the output neuron']])}<p>If a neuron feeds several neurons in the next layer, there are several chains, and their products are <b>added</b>. A nudge travels along all paths at once, and for tiny nudges the effects simply add.</p>${needs('chain-rule', 'the chain rule')}`],
      ['Whole layers at once', R`<p>Collect the blame of each raw sum in $\boldsymbol\delta^{[l]}$, one row per example. Take the layer formula $\mathbf Z^{[l+1]}=f(\mathbf Z^{[l]})\mathbf W^{[l+1]}+\mathbf b^{[l+1]}$. For one example, neuron $j$ of layer $l$ reaches every neuron $k$ of the next layer:</p>$$\delta_j^{[l]}=\sum_k\delta_k^{[l+1]}\,w_{jk}^{[l+1]}\,f'(z_j^{[l]})$$<p>The sum over $k$ is a row times a column of the transposed matrix. So for all examples and neurons together:</p>${eq('3.4', R`\boldsymbol{\delta}^{[L]} = \frac{1}{n}\left(\hat{\b{y}} - \b{y}\right), \quad \boldsymbol{\delta}^{[l]} = \left(\boldsymbol{\delta}^{[l+1]}\,\b{W}^{[l+1]\top}\right) \odot f'\!\left(\b{Z}^{[l]}\right), \quad \frac{\partial \cM{\mathcal{L}}}{\partial \b{W}^{[l]}} = \b{A}^{[l-1]\top}\,\boldsymbol{\delta}^{[l]}`, [[R`\boldsymbol{\delta}^{[l]} \in \mathbb{R}^{n \times d_l}`, 'slope of the loss for each raw sum in layer $l$'], [R`\odot`, 'multiply matching cells'], [R`\hat{\b{y}} - \b{y}`, 'prediction minus truth, from cross-entropy with a sigmoid (lesson 7)']])}<p><b>Shapes.</b> $\mathbf A^{[l-1]\top}\boldsymbol\delta^{[l]}$ is $[d_{l-1}\times n]\cdot[n\times d_l]=[d_{l-1}\times d_l]$, the same shape as $\mathbf W^{[l]}$. A slope always has the shape of the thing it updates.</p>`],
      ['Why it is so cheap', R`<p>A forward pass multiplies $[n\times a]\cdot[a\times b]$ per layer: $nab$ multiplications. The backward pass does two products per layer, $\boldsymbol\delta\mathbf W^\top$ and $\mathbf A^\top\boldsymbol\delta$, each also $nab$. So forward plus backward costs about 3 forward passes, for all slopes. Nudging costs one pass <em>per weight</em>. For a million weights that is over 300,000 times as much. $\square$</p>`],
      ['How fast does the blame fade?', R`<p>Suppose the weights into a layer are independent with average 0 and variance $\sigma_w^2$, and there are $m$ neurons per layer. Then for each step back:</p>$$\mathbb E\bigl[(\delta^{[l]})^2\bigr]=m\,\sigma_w^2\;\mathbb E\bigl[f'(z)^2\bigr]\;\mathbb E\bigl[(\delta^{[l+1]})^2\bigr]$$<p>With weight size $g$ as in the lab, $\sigma_w^2=g^2/m$, so each layer multiplies the typical blame by $g\sqrt{\mathbb E[f'^2]}$. For sigmoid $f'\le\frac14$, so you would need $g\ge4$ just to stand still. For ReLU, $f'$ is 1 half the time and 0 otherwise, so $\mathbb E[f'^2]=\frac12$, and the factor is exactly 1 at $g=\sqrt2$. $\square$</p>${needs('variance', 'variance of a sum')}`]] },
    code: { programs: [{ name: 'NumPy, by hand', tabs: [
      ['Data', `import numpy as np
rng = np.random.default_rng(0)

X = rng.uniform(-1, 1, (200, 2))                    # one row per sample
y = (X[:, :1] * X[:, 1:] < 0).astype(float)         # XOR of the signs
n = len(X)`, 'The same pattern as in lesson 19.'],
      ['Train', `W1 = rng.normal(0, 1, (2, 4)); b1 = np.zeros((1, 4))
W2 = rng.normal(0, 1, (4, 1)); b2 = np.zeros((1, 1))
alpha = 1.0

for step in range(5000):
    Z1 = X @ W1 + b1                                # forward
    A1 = np.tanh(Z1)
    y_hat = 1 / (1 + np.exp(-(A1 @ W2 + b2)))

    d2 = (y_hat - y) / n                            # blame at the output
    d1 = (d2 @ W2.T) * (1 - A1 ** 2)                # blame at the hidden layer

    W2 -= alpha * A1.T @ d2; b2 -= alpha * d2.sum(0, keepdims=True)
    W1 -= alpha * X.T @ d1;  b1 -= alpha * d1.sum(0, keepdims=True)`, 'Three lines forward, two lines of blame, two lines of steps. Note that both blames are computed before any weight changes.'],
      ['Use', `loss = -np.mean(y * np.log(y_hat) + (1 - y) * np.log(1 - y_hat))
print("loss", round(loss, 4), " right:", np.mean((y_hat > 0.5) == (y == 1)))`, 'No library did the calculus here.']] },
    { name: 'PyTorch, automatic', tabs: [
      ['Data', `import torch

x = torch.tensor([[1.0, 0.0]])                       # the lab's network
W1 = torch.tensor([[0.5, -0.4], [0.3, 0.8]], requires_grad=True)
b1 = torch.tensor([[0.1, -0.2]], requires_grad=True)
W2 = torch.tensor([[0.7], [-0.6]], requires_grad=True)
b2 = torch.tensor([[0.05]], requires_grad=True)`, 'requires_grad=True asks PyTorch to remember everything that happens to these tensors.'],
      ['Train', `y_hat = torch.sigmoid(torch.tanh(x @ W1 + b1) @ W2 + b2)
loss = -torch.log(y_hat).sum()                       # the target is 1
loss.backward()                                      # the whole backward pass`, 'While you compute forward, PyTorch records a graph of the operations. backward() walks it in reverse.'],
      ['Use', `print("loss", round(loss.item(), 4))
print(W1.grad)
print(W2.grad)`, 'Compare with “All nine slopes” in the lab, before any step, with tanh and input 1, 0.']] }] },
    check: [
      { q: 'A weight sits on a wire whose input is 0 for this example. What is its slope?', o: ['0', 'The blame of the neuron it leads to', 'It cannot be computed'], a: 0, why: 'The slope is input times blame, and the input is 0. The weight did not take part, so it is not changed.', go: ['l20', 'Try input 0, 0'] },
      { q: 'Why go backwards and not forwards?', o: ['Because each neuron’s blame can be reused for all weights before it', 'Because the loss is at the end of the file', 'Forward would give wrong slopes'], a: 0, why: 'There is one loss and there are many weights. Starting from the one shares the work among the many.' },
      { q: 'Loss barely moves. The first layer’s slopes are about $10^{-9}$, the last layer’s about $10^{-1}$. What is this?', o: ['Exploding gradients', 'Vanishing gradients', 'Overfitting'], a: 1, why: 'The blame shrinks on its way back. Better starting weights, ReLU or GELU, normalisation and skip connections all help.', go: ['l20d', 'Rebuild the situation'] }],
    init() {
      const host = $('#l20');
      const draw = () => {
        const t = tr(), [i, j] = pick, nx = stepped(), q = 4; $('#l20-g').innerHTML = graph();
        const sub = `_{${i + 1}${j + 1}}^{[1]}`;
        $('#l20-eq').innerHTML = stage === 0 ? al(R`z_${j + 1}&=(${T.x[0]})(${num(T.W1[0][j], 2)})+(${T.x[1]})(${num(T.W1[1][j], 2)})${T.b1[0][j] < 0 ? '' : '+'}${num(T.b1[0][j], 2)}=${num(t.z1[j], q)}`, R`a_${j + 1}&=${F(t.z1[j], T.act, q)}=${num(t.a1[j], q)}`, R`\hat y&=\sigma(${num(t.z2, q)})=${num(t.yh, q)}`, R`\cM{\mathcal L}&=-\ln(${num(T.y ? t.yh : 1 - t.yh, q)})=\boxed{${num(t.L, q)}}`)
          : stage === 1 ? al(R`\cM{\delta_{\text{out}}}&=\hat y-y=${num(t.yh, q)}-${T.y}=\boxed{${num(t.d2, q)}}`)
          : stage === 2 ? al(R`\cM{\delta_${j + 1}}&=\cM{\delta_{\text{out}}}\cdot w^{[2]}_{${j + 1}1}\cdot f'(z_${j + 1})`, R`&=(${num(t.d2, q)})(${num(T.W2[j][0], 3)})(${num(t.gp[j], q)})=\boxed{${num(t.d1[j], q)}}`)
          : al(R`\cM{\frac{\partial\mathcal L}{\partial w${sub}}}&=x_${i + 1}\cdot\cM{\delta_${j + 1}}=(${T.x[i]})(${num(t.d1[j], q)})=\boxed{${num(t.gW1[i][j], q)}}`, R`w${sub}&\leftarrow${num(T.W1[i][j], q)}-(${num(T.lr, 2)})(${num(t.gW1[i][j], q)})=\boxed{${num(nx.W1[i][j], q)}}`);
        $('#l20-t').innerHTML = ['<b>Forward.</b> The network has given its answer. The orange path leads from your weight to the loss.', `<b>Blame at the output.</b> It said ${plain(t.yh, 3)} and the truth is ${T.y}. The difference is the blame.`, '<b>Blame at the hidden neurons.</b> Along the wire, times the slope of the bend.', T.x[pick[0]] ? '<b>Slope for your weight,</b> and its new value.' : '<b>No blame.</b> The input on this wire is 0.'][stage];
        $('[data-act=next]', host).textContent = ['Blame at the output', 'Blame at the hidden layer', 'Slope for my weight', 'Update all nine'][stage];
        $('#l20-st').innerHTML = stats([[plain(t.L, 4), 'loss now', 'hot'], [plain(tr(nx).L, 4), 'loss after a step', 'ok'], [T.n, T.n === 1 ? 'step' : 'steps']]);
        $('#l20-tab').innerHTML = table(['Weight', 'Value', 'Backprop', 'Nudging'], PAR.map(p => [tex(p.s), plain(T[p.k][p.i][p.j], 3), plain(t['g' + p.k][p.i][p.j], 5), plain((nudge(p, 1e-5) - nudge(p, -1e-5)) / 2e-5, 5)]));
      };
      onAct(host, { next() { if (stage < 3) stage++; else { T = { ...stepped(), n: T.n + 1 }; stage = 0; } draw(); }, reset() { T = T0(); pick = [0, 0]; stage = 0; setSeg(host, 'l20x', '10'); setSeg(host, 'l20a', 'tanh'); $('#l20-r').value = .5; setOut('l20-r', '0.50'); draw(); } });
      onSeg(host, 'l20x', v => { T.x = [+v[0], +v[1]]; T.y = T.x[0] ^ T.x[1]; if (!T.x[pick[0]] && T.x[1 - pick[0]]) pick = [1 - pick[0], pick[1]]; stage = 0; draw(); }); onSeg(host, 'l20a', v => { T.act = v; stage = 0; draw(); }); $('#l20-g').addEventListener('click', e => { const g = e.target.closest('[data-e]'); if (g) { pick = [+g.dataset.e[0], +g.dataset.e[1]]; draw(); } }); onSlide(['l20-r'], () => { T.lr = val('l20-r'); draw(); });
      const deep = () => {
        const L = val('l20-l'), g = val('l20-w'), N = NET.make([2, ...new Array(L).fill(16), 1], act, 5, g), G = NET.grads(N, DX, DY), v = G.D.slice(0, L).map(D => Math.log10(Math.sqrt(ML.mean(D.flat().map(x => x * x))) * DX.length + 1e-30)), lo = Math.min(-4, Math.floor(Math.min(...v))), hi = Math.max(1, Math.ceil(Math.max(...v))), P = Plot({ w: 520, h: 340, x: [.4, L + .6], y: [lo, hi], xl: 'Hidden layer (1 is next to the input)', yl: 'Typical blame', nx: Math.min(L, 8), ny: 6, L: 60, tx: v => (Number.isInteger(v) ? v : ''), ty: v => (Number.isInteger(v) ? `10${String(v).replace('-', '−').split('').map(c => ({ '−': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' })[c]).join('')}` : '') }), k = 10 ** ((v[0] - v[L - 1]) / Math.max(1, L - 1));
        $('#l20-bars').innerHTML = P.draw(v.map((q, i) => `<rect x="${P.X(i + .65)}" width="${P.X(1.7) - P.X(1)}" y="${P.Y(q)}" height="${Math.max(0, P.h - P.B - P.Y(q))}" fill="${COL.loss}" fill-opacity=".85"/>`).join(''));
        const f = 10 ** (v[0] - v[L - 1]); $('#l20-s2').innerHTML = stats([[k.toFixed(2), 'times, per layer', 'hot'], [f >= 1e4 || f < .01 ? `10<sup>${plain(Math.round(Math.log10(f)), 0)}</sup>` : f >= 100 ? Math.round(f).toLocaleString('en') : f.toFixed(2), 'first layer against last']]);
        $('#l20-t2').innerHTML = k < .8 ? '<b>Vanishing.</b> The first layers get almost no signal.' : k > 1.25 ? '<b>Exploding.</b> The first layers would take wild steps.' : '<b>Healthy.</b> All layers get blame of similar size.';
      };
      onSeg($('#l20d'), 'l20b', v => { act = v; deep(); }); onSlide(['l20-l', 'l20-w'], deep); initHand('h20');
    }
  });
}
