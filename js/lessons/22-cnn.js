/* The network is in js/cnn-model.js. It was trained once in PyTorch, and its weights are in js/cnn-weights.js. */
{
  const N = CNN.N, A3 = 'var(--one)', pct = x => `${(x * 100).toFixed(0)}%`, nameOf = r => CNN.NAMES[r.best], ink = X => X.flat().reduce((a, v) => a + v, 0);
  const tone = (v, m = 9) => (v > 0 ? `color-mix(in srgb,var(--cell) ${(100 * Math.min(.1 + .7 * v / m, .8)).toFixed(0)}%,var(--plot))` : v < 0 ? `color-mix(in srgb,var(--zero) ${(100 * Math.min(.08 - .45 * v / m, .55)).toFixed(0)}%,var(--plot))` : 'var(--paper)');
  /* a small printed grid. o.on(i, j) gives a class, o.num shows the numbers, null is an empty square */
  const grid = (A, cls, label, o = {}) => `<div class="g ${cls}" style="--n:${A[0].length}" role="img" aria-label="${label}">${A.map((r, i) => r.map((v, j) => `<i class="${o.on ? o.on(i, j) : ''}" style="background:${v === null ? 'var(--paper)' : o.tone ? o.tone(v) : v ? 'var(--ink)' : 'var(--paper)'}">${o.num && v !== null ? plain(v, o.dp || 0) : ''}</i>`).join('')).join('')}</div>`;
  const moved = () => CNN.shift(CNN.START(), 1, 0);
  const FILT = [['net0', 'Network 1', 0], ['net1', 'Network 2', 1], ['net2', 'Network 3', 2], ['net3', 'Network 4', 3], ['v', 'Vertical edge', [[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]]], ['h', 'Horizontal edge', [[-1, -1, -1], [0, 0, 0], [1, 1, 1]]], ['blur', 'Blur', [[1, 1, 1], [1, 1, 1], [1, 1, 1]]], ['own', 'Your own', null]];
  const S = { X: null, f: 'net2', own: [[0, 1, 0], [0, 1, 0], [0, 1, 0]], at: 36 };
  const kern = () => { const q = FILT.find(t => t[0] === S.f)[2]; return typeof q === 'number' ? { K: CNN.W.K[q], b: CNN.W.b[q], net: q } : { K: q || S.own, b: 0, net: -1 }; };
  const drawing = () => (S.X && ink(S.X) ? { X: S.X, note: 'From your drawing in the lab.' } : { X: CNN.START(), note: 'This uses a plus.' });

  /* ---------- the by-hand example ---------- */
  const HX = CNN.HAND.X, HK = CNN.HAND.K, HS = CNN.conv(HX, HK, 0), HP = HK.map((r, m) => r.map((k, n) => k * HX[m][n]));
  const terms = (i, j) => HK.flatMap((r, m) => r.map((k, n) => [HX[i + m][j + n], k])).filter(t => t[0]).map(([x, k]) => `${x}(${k})`).join('+');
  const handPic = k => { const [wi, wj] = k === 3 ? [0, 1] : k > 3 ? [1, 1] : [0, 0], seen = [[1, 0, 0, 0], [1, 0, 0, 0], [1, 1, 0, 0], [1, 1, 1, 1], [1, 1, 1, 1]][k - 1], top = Math.max(...HS.flat());
    return `<div class="conv-hand"><div><p class="cap">Drawing</p><div class="over">${grid(HX, 'h4', 'Drawing, 4 by 4', { num: 1, tone: v => (v ? 'var(--line)' : 'var(--paper)') })}<span class="win" style="--i:${wi};--j:${wj}"></span></div></div><div><p class="cap">Filter</p>${grid(HK, 'h3', 'Filter, 3 by 3', { num: 1, tone: v => tone(v, 2) })}</div><div><p class="cap">${k < 3 ? 'Products' : '&nbsp;'}</p>${k < 3 ? grid(HP, 'h3', 'Products', { num: 1, tone: v => tone(v, 2) }) : ''}</div><div><p class="cap">Map</p>${grid(HS.map((r, i) => r.map((v, j) => (k > 1 && seen[i * 2 + j] ? v : null))), 'h2', 'Feature map', { num: 1, tone: v => tone(v, 4), on: (i, j) => (k === 5 && HS[i][j] === top ? 'peak' : '') })}</div></div>`; };

  /* ---------- how the size of the map comes about ---------- */
  const Z = { at: 0 }, zi = () => { const N_ = val('l22-n'), F = val('l22-f'), Pd = val('l22-p'), St = val('l22-s'), D = val('l22-d'), Fe = D * (F - 1) + 1, room = N_ + 2 * Pd - Fe; return { N_, F, Pd, St, D, Fe, room, out: room < 0 ? 0 : Math.floor(room / St) + 1 }; };
  function sizePic() {
    const { N_, F, Pd, St, D, out } = zi(), T = N_ + 2 * Pd, c = Math.min(32, 262 / T), ox = 6, oy = 34, o2 = 292, n = out * out; Z.at = n ? Z.at % n : 0;
    const ai = out ? Math.floor(Z.at / out) : 0, aj = out ? Z.at % out : 0, y0 = ai * St, x0 = aj * St; let s = `<text x="${ox}" y="20" class="axl">Picture, ${N_} × ${N_}${Pd ? `, with ${Pd} empty around it` : ''}</text><text x="${o2}" y="20" class="axl">Map, ${out} × ${out}</text>`;
    for (let i = 0; i < T; i++) for (let j = 0; j < T; j++) { const pad = i < Pd || j < Pd || i >= T - Pd || j >= T - Pd; s += `<rect x="${ox + j * c}" y="${oy + i * c}" width="${c}" height="${c}" fill="${pad ? 'none' : COL.paper}" stroke="${COL.edge}" ${pad ? 'stroke-dasharray="2 3"' : ''}/>`; }
    if (out) { for (let m = 0; m < F; m++) for (let k = 0; k < F; k++) s += `<rect x="${ox + (x0 + k * D) * c}" y="${oy + (y0 + m * D) * c}" width="${c}" height="${c}" fill="color-mix(in srgb,${A3} 55%,transparent)" stroke="${COL.accent}"/>`; for (let i = 0; i < out; i++) for (let j = 0; j < out; j++) { const k = i * out + j; s += `<rect x="${o2 + j * c}" y="${oy + i * c}" width="${c}" height="${c}" fill="${k === Z.at ? COL.accent : k < Z.at ? `color-mix(in srgb,${A3} 18%,transparent)` : COL.paper}" stroke="${COL.edge}"/>`; } } else s += `<text x="${o2}" y="52">The filter is wider than the picture.</text>`;
    $('#l22-size').innerHTML = s;
  }

  /* ---------- what one square of a deep map can see ---------- */
  function fieldPic() {
    const L = val('l22-l'), mode = S.mode || 'plain', jump = l => (mode === 'plain' ? 1 : 2 ** (l - 1)), U = 63, w = 640, c = (w - 20) / U, mid = 31, h = 330, gap = Math.min(80, (h - 60) / L); let set = new Set([0]), s = ''; const rows = [];
    rows[L] = set; for (let l = L; l >= 1; l--) { const n = new Set(); set.forEach(v => [-1, 0, 1].forEach(d => n.add(v + d * jump(l)))); set = rows[l - 1] = n; }
    const y = l => h - 34 - l * gap, x = v => 10 + (mid + v) * c;
    for (let l = L; l >= 1; l--) rows[l].forEach(v => [-1, 0, 1].forEach(d => { s += `<path d="M${(x(v) + c / 2).toFixed(1)} ${y(l) + 12}L${(x(v + d * jump(l)) + c / 2).toFixed(1)} ${y(l - 1)}" stroke="color-mix(in srgb,${A3} 35%,transparent)"/>`; }));
    for (let l = 0; l <= L; l++) { const step = mode === 'stride' ? 2 ** l : 1; for (let v = -mid; v <= mid; v++) if (v % step === 0) s += `<rect x="${(x(v) + .5).toFixed(1)}" y="${y(l)}" width="${(c - 1).toFixed(1)}" height="12" rx="1.5" fill="${rows[l].has(v) ? COL.accent : 'var(--line)'}"/>`; s += `<text x="10" y="${y(l) + 26}">${l ? `Layer ${l}` : 'Picture'}</text>`; }
    $('#l22-field').innerHTML = s; const r = 1 + 2 * Array.from({ length: L }, (_, i) => jump(i + 1)).reduce((a, b) => a + b, 0);
    $('#l22-s3').innerHTML = stats([[`${r} × ${r}`, 'squares seen in the picture', 'key'], [9 * L, 'weights in the stack'], [r * r, 'weights in one big filter that sees as much']]);
    $('#l22-t3').textContent = { plain: 'Every layer adds one square on each side.', dil: 'The gaps double in every layer, so the view doubles too, and the map keeps its size.', stride: 'Every map has half as many squares as the one below it, so each step up covers twice as much.' }[mode];
  }

  /* ---------- pooling ---------- */
  const PO = { kind: 'max', x: 0 }, relu = M_ => M_.map(r => r.map(v => Math.max(0, v))), pool = (M_, k) => [0, 1, 2].map(i => [0, 1, 2].map(j => { const q = [M_[2 * i][2 * j], M_[2 * i][2 * j + 1], M_[2 * i + 1][2 * j], M_[2 * i + 1][2 * j + 1]]; return k === 'max' ? Math.max(...q) : q.reduce((a, b) => a + b) / 4; }));
  function poolPic() {
    const m = x => relu(CNN.conv(CNN.shape('box', 1 + x, 2, 4), CNN.W.K[2], CNN.W.b[2])), a = m(0), b = m(PO.x), pa = pool(a, PO.kind), pb = pool(b, PO.kind), diff = (p, q) => p.flat().filter((v, i) => Math.abs(v - q.flat()[i]) > 1e-9).length;
    $('#l22-pool').innerHTML = `<div class="conv-pool"><div><p class="cap">Map after ReLU, 6 × 6</p>${grid(b, 'fm by2', 'Map before pooling', { num: 1, dp: 1, tone })}</div><div><p class="cap">${PO.kind === 'max' ? 'Largest' : 'Average'} of every four, 3 × 3</p>${grid(pb, 'fm', 'Map after pooling', { num: 1, dp: 1, tone })}</div></div>`;
    $('#l22-s4').innerHTML = stats([[`${diff(a, b)} of 36`, 'numbers changed before pooling'], [`${diff(pa, pb)} of 9`, 'changed after pooling', 'key']]);
    $('#l22p [data-act=move]').textContent = PO.x ? 'Move it back' : 'Move the box one square';
  }

  /* ---------- blame through many layers, with and without a shortcut ---------- */
  function blame(L, g) {
    const w = 16, r = ML.rng(7), mats = Array.from({ length: L }, () => { const on = Array.from({ length: w }, () => (r() < .5 ? 0 : 1)); return on.map(o => Array.from({ length: w }, () => o * g * ML.gauss(r) / Math.sqrt(w))); });
    const back = skip => { let v = Array(w).fill(1 / Math.sqrt(w)); const o = [1]; for (let l = L - 1; l >= 0; l--) { const u = v.map((_, j) => mats[l].reduce((a, q, i) => a + q[j] * v[i], 0)); v = u.map((x, j) => x + (skip ? v[j] : 0)); o.push(Math.hypot(...v)); } return o; };
    return [back(false), back(true)];
  }
  function skipPic() {
    const L = val('l22-dl'), g = val('l22-g'), [a, b] = blame(L, g), lg = v => Math.log10(Math.max(v, 1e-300)), all = [...a, ...b].map(lg), lo = Math.floor(Math.min(...all, -1)), hi = Math.ceil(Math.max(...all, 1)), P = Plot({ w: 520, h: 340, x: [0, L], y: [lo, hi], xl: 'Layers travelled back from the loss', yl: 'Size of the blame', L: 64, ty: v => (Number.isInteger(v) ? (v === 0 ? '1' : `10${String(v).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])}`) : '') });
    const path = (o, c) => `<path d="${linePath(o.map((v, i) => [P.X(i), P.Y(lg(v))]))}" fill="none" stroke="${c}" stroke-width="2.5"/>`; $('#l22-skip').innerHTML = P.draw(path(a, COL.zero) + path(b, COL.accent));
    const e = v => (v >= .01 && v < 1e4 ? num(v, 2) : R`${(v / 10 ** Math.floor(lg(v))).toFixed(1)}\times10^{${Math.floor(lg(v))}}`); $('#l22-s5').innerHTML = stats([[tex(e(a[L])), 'blame reaching the first layer, plain'], [tex(e(b[L])), 'with shortcuts', 'key']]);
  }

  lesson('cnn', {
    lede: 'A picture is a grid, and neighbours in a grid belong together. Convolutional networks build that fact into the wiring, and need far fewer weights because of it.', needs: ['mlp', 'backprop'],
    why: { h: 'Move the drawing one square, and the network is lost', html: () => {
      const A = CNN.START(), B = CNN.shift(A, 1, 0), diff = A.flat().filter((v, i) => v !== B.flat()[i]).length, one = (X, t) => { const r = CNN.dense(X); return `<div><p class="cap">${t}</p>${grid(X, 'draw', t)}<p class="says">It says <b class="${nameOf(r) === 'plus' ? '' : 'no'}">${nameOf(r)}</b>, ${pct(r.p[r.best])} sure</p></div>`; };
      return `<p>Take an ordinary network with one input per square and train it on centred drawings of a plus, a cross and a box. It gets them right. Now slide the plus one square to the right. To you nothing happened. To the network, ${diff} of its ${N * N} inputs changed, and completely different weights are now in charge.</p>
<div class="pair cn narrow">${one(A, 'A plus in the middle')}${one(B, 'The same plus, one square to the right')}</div>
<p>You could show it every drawing in every place. For an 8 × 8 grid that works. A phone photo has twelve million pixels, and a dog may stand anywhere in it.</p>
${guessBox('What would fix the problem at its root?', ['A much bigger network', 'One small detector, used in every place', 'Cropping every picture to the centre'], 1, 'A detector that does not care where it stands. If the same nine weights are used everywhere, whatever they learn in one corner they know in all the others.')}`; } },
    build: { h: 'A small window that slides', html: R`
<h3>The filter</h3>
<p>A <b>filter</b> (or kernel) is a tiny table of weights, usually 3 × 3. Lay it on the picture, multiply each weight by the pixel under it, add everything up. That is an ordinary neuron with nine inputs. A big sum means "the thing I look for is here".</p>
<p>Then slide one pixel over and do it again <em>with the same nine weights</em>. The sums form a new grid, the <b>feature map</b>: a picture of where the pattern was found.</p>
${note('Nobody designs the filters. They start random, and gradient descent shapes them. In trained photo networks the first layer usually ends up with edges and colour blobs.')}
<h3>Channels: many filters, stacked</h3>
<p>One filter finds one pattern, so use many. Sixteen filters give sixteen maps, called <b>channels</b>. The next layer's filters look at all sixteen at once, so each is a small block of $3\times3\times16$ weights. A colour photo already starts with three channels: red, green and blue.</p>
<h3>Four settings you will meet everywhere</h3>
<ul class="plain"><li><b>Padding</b>: a frame of zeros around the picture, so the filter can also be centred on edge pixels and the map does not shrink.</li><li><b>Stride</b>: how far the window moves each time. Stride 2 halves the width and height.</li><li><b>Dilation</b>: gaps between the weights. The window covers more ground with the same nine numbers.</li><li><b>Pooling</b>: keep only the largest (or the average) of every 2 × 2 squares. The map gets smaller, and "exactly here" becomes "around here".</li></ul>
<h3>Deep layers see further</h3>
<p>One square of the first map has seen 3 × 3 pixels. One square of the second map has seen 3 × 3 squares of the first, which is 5 × 5 pixels. This area is its <b>receptive field</b>. It grows with depth, so early layers can only find edges, middle layers combine edges into corners and textures, and late layers can respond to a whole wheel or face.</p>
<h3>Shortcuts: the idea behind ResNet</h3>
<p>By 2015, people noticed something odd: a 56-layer network did <em>worse</em> than a 20-layer one, even on the training data. The extra layers could have simply copied their input, but copying turned out to be hard to learn. The fix was to give every block a shortcut around it. The block then outputs $x+F(x)$ and only has to learn the <em>change</em> $F(x)$. Doing nothing is easy, just make $F$ small. And on the way back, the plus sign lets the blame through untouched. With this, networks of 152 layers trained well, and every Transformer uses the same shortcut.</p>` },
    lab: { h: 'Slide, resize, stack', html: () => `<h3 class="first">A filter at work</h3><p>Click or drag on the drawing to change it. The four network filters were learned from examples. The others are classics written by people.</p>
${lab('l22', `<div class="cnn"><div><p class="cap">Your drawing, 8 × 8</p><div class="g draw pad" id="l22-pad" style="--n:${N}" role="group" aria-label="Drawing, 8 by 8 squares. Arrow keys move, space paints.">${Array.from({ length: N * N }, (_, k) => `<button type="button" data-k="${k}" tabindex="${k ? -1 : 0}"></button>`).join('')}<span class="win" hidden></span></div></div><div><p class="cap">Feature map, 6 × 6</p><div id="l22-map"></div><p class="cap k">Filter</p><div id="l22-ker"></div></div></div>`,
      `${bar(btn('go', 'Slide the filter', 'go'), btn('move', 'Move the drawing', 'small'))}${field('Drawing', bar(btn('plus', 'Plus', 'small'), btn('cross', 'Cross', 'small'), btn('box', 'Box', 'small'), btn('clear', 'Empty', 'small quiet')))}<label class="field"><span>Filter</span><select id="l22-sel">${FILT.map(f => `<option value="${f[0]}"${f[0] === S.f ? ' selected' : ''}>${f[1]}</option>`).join('')}</select></label>${statBox('l22-s1')}${say('l22-t1')}`,
      ['Move the drawing. The map moves with it, and the CNN keeps its answer.', 'The ordinary network changes its mind, because it was only trained on centred drawings. So was the CNN.', 'Pick "Vertical edge": the upright strokes light up on one side and go orange on the other.', 'Both networks only know three shapes, so they always pick one of them. Draw a face and see.'])}
<h3>How large is the map?</h3><p>Change the settings and watch how many places the filter has.</p>
${lab('l22s', svgBox('l22-size', 'A filter sliding over a picture, and the resulting map', 560, 304), `${bar(btn('go', 'Slide', 'go'), btn('same', 'Keep the size', 'small'), btn('half', 'Halve it', 'small'))}${slider('l22-n', 'Picture N', 5, 12, 1, 8, 'picture width')}${slider('l22-f', 'Filter F', 1, 5, 1, 3, 'filter width')}${slider('l22-p', 'Padding P', 0, 2, 1, 0, 'padding')}${slider('l22-s', 'Stride S', 1, 3, 1, 1, 'stride')}${slider('l22-d', 'Dilation D', 1, 3, 1, 1, 'dilation')}${slider('l22-ci', 'Channels in', 1, 64, 1, 3, 'channels in')}${slider('l22-co', 'Channels out', 1, 64, 1, 16, 'channels out')}<div id="l22-eq"></div>${statBox('l22-s2')}`, ['The number of weights does not depend on the picture. A bigger photo costs more time but no more weights.', 'A 1 × 1 filter cannot see neighbours. It mixes the channels, which is a cheap way to make them fewer.'])}
<h3>What one square of a deep map has seen</h3><p>One row of the picture is at the bottom. Follow the lines down from the single square at the top.</p>
${lab('l22r', svgBox('l22-field', 'Receptive field of a stack of convolutions', 640, 330), `${slider('l22-l', 'Layers of 3 × 3', 1, 5, 1, 3, 'number of layers')}${field('How', seg('l22m', [['plain', 'Plain'], ['stride', 'Stride 2'], ['dil', 'Growing gaps']], 'plain', 'kind of stack'))}${statBox('l22-s3')}${say('l22-t3')}`, ['Two layers of 3 × 3 see as much as one 5 × 5, with 18 weights instead of 25, and with an extra bend in between.', 'Five plain layers see 11 squares. With stride 2 they see 63.'])}
<h3>Pooling forgets the exact place</h3>
${lab('l22p', '<div id="l22-pool"></div>', `${field('Keep the', seg('l22k', [['max', 'Largest'], ['avg', 'Average']], 'max', 'kind of pooling'))}${bar(btn('move', 'Move the box one square'))}${statBox('l22-s4')}`, ['The drawing moves one square. Fewer of the pooled numbers change, because a maximum may stay inside its block of four.', 'It is not magic: a move across the border of a block does change the result.'])}
<h3>Blame through many layers, with and without a shortcut</h3><p>Random ReLU layers of 16 neurons. We start with blame of size 1 at the end and multiply it back, exactly as in backpropagation.</p>
${lab('l22x', svgBox('l22-skip', 'Size of the blame against depth, on a log scale', 520, 340) + legend([[COL.zero, 'Plain'], [COL.accent, 'With shortcuts, x + F(x)']]), `${slider('l22-dl', 'Layers', 5, 60, 1, 30, 'number of layers')}${slider('l22-g', 'Size of the weights', .1, 2, .1, .5, 'typical weight size')}${statBox('l22-s5')}`, ['Each gridline is a factor of ten or more, so a small slope down is a disaster.', 'Shortcuts keep the blame from dying. With large weights it can still grow, which is why ResNets also normalise.'])}` },
    hand: { h: 'One filter, four places', html: R`<p>A 4 × 4 drawing of a diagonal, and a filter that likes diagonals: 1 where it wants ink and −1 where it does not.</p>${hand('h22', [
      ['Lay the filter on the top left corner and multiply', '<p>Nine products. Empty squares give 0, so only the inked ones count.</p>'],
      ['Add them up', `$$${terms(0, 0)}=${HS[0][0]}$$<p>That is the highest score this filter can reach. A perfect match.</p>`],
      ['Slide one square to the right', `$$${terms(0, 1)}=${HS[0][1]}$$<p>Now the ink lies under the −1 weights, so the score is negative.</p>`],
      ['The two places below', `<p>Bottom left gives $${HS[1][0]}$ and bottom right $${HS[1][1]}$. The map is complete.</p>${badge('[4 × 4], [3 × 3] → [2 × 2]')}`],
      ['Bend and pool', `<p>ReLU turns the negative scores into 0. Then keep the largest of the four:</p>$$\\max(${HS.flat().map(v => Math.max(0, v)).join(',\\,')})=\\boxed{${Math.max(...HS.flat())}}$$<p>There is a diagonal somewhere in this picture. The map still knew where, the maximum does not.</p>`]], handPic)}` },
    maths: { parts: [
      ['A filter is an ordinary neuron with two rules added', () => { const { X, note: nt } = drawing(), r = CNN.run(X), q = r.peak[2], K = CNN.W.K[2], on = K.flatMap((k, m) => k.map((w, n) => [X[q.i + m][q.j + n], w])).filter(t => t[0]), rows = []; on.forEach((t, i) => { if (i % 3 === 0) rows.push([]); rows[rows.length - 1].push(t[1]); });
        return proof(M(R`<p>An ordinary neuron adds up every pixel times its own weight, plus $b$. Rule 1: look at only $3\times3$ pixels. Rule 2: use the same nine weights $K$ in every place.</p>$$${aligned([R`s&=b+\sum_{\text{all pixels}}x\,w`, R`S_{i,j}&=b+\sum_{m=0}^{2}\sum_{n=0}^{2}X_{i+m,\,j+n}\,K_{m,n}`])}$$<p>Strictly speaking this is called cross-correlation. A true convolution flips the filter first. Since the weights are learned, it makes no difference, and everyone says convolution.</p>`),
          M(R`<p>${nt} Network filter 3 at its best place, row ${q.i + 1}, column ${q.j + 1}. Only inked squares count.</p>$$${aligned([...rows.map((g, i) => (i ? R`&\quad${g.map(w => signed(w, 2)).join('')}` : R`S&=${num(CNN.W.b[2], 2)}${g.map(w => signed(w, 2)).join('')}`)), R`&=\boxed{${num(q.v, 2)}}`])}$$`)); }],
      ['The size of the map is the number of places the filter fits', () => { const z = $('#l22-n') ? zi() : { N_: 8, F: 3, Pd: 0, St: 1, D: 1, Fe: 3, room: 5, out: 6 };
        return proof(M(R`<p>With dilation $D$, the filter covers $F_D=D(F-1)+1$ squares: $F$ weights and $F-1$ steps of size $D$ between them. With padding, the picture is $N+2P$ wide.</p><p>The left edge can stand at $0,S,2S,\dots$ and must not pass $N+2P-F_D$. Count the multiples of $S$ from 0 up to there:</p>$$\text{size}=\left\lfloor\frac{N+2P-D(F-1)-1}{S}\right\rfloor+1$$<p>The brackets $\lfloor\ \rfloor$ round down, because a place that does not fit is skipped. $\square$</p><p>To keep the size with $S=1$, solve for $P$: $P=\frac{D(F-1)}{2}$. For the usual $F=3$ that is $P=1$.</p>`),
          M(z.room < 0 ? '<p>Your filter does not fit into the picture.</p>' : R`$$${aligned([R`F_D&=${z.D}(${z.F}-1)+1=${z.Fe}`, R`\text{size}&=\left\lfloor\tfrac{${z.N_}+${2 * z.Pd}-${z.Fe}}{${z.St}}\right\rfloor+1`, R`&=\boxed{${z.out}}`])}$$`), 'With the settings in the lab'); }],
      ['Move the drawing, and the map moves with it', () => { const { X, note: nt } = drawing(); let Y = CNN.shift(X, 1, 0), way = 'right'; if (ink(Y) < ink(X)) { Y = CNN.shift(X, -1, 0); way = 'left'; }
        const a = CNN.run(X), b = CNN.run(Y), all = CNN.everywhere(), v = r => r.h.map(x => num(x, 2)).join('&');
        return proof(M(R`<p>Move the drawing one square right: $X'_{i,j}=X_{i,j-1}$. Put that into the filter sum.</p>$$${aligned([R`S'_{i,j}&=b+\sum_{m,n}X'_{i+m,\,j+n}K_{m,n}`, R`&=b+\sum_{m,n}X_{i+m,\,(j-1)+n}K_{m,n}`, R`&=S_{i,j-1}`])}$$<p>The map holds the same numbers, one place along. This is called <b>translation equivariance</b>. The largest value of the map is the same too, as long as the drawing stays away from the edges. $\square$</p>`),
          M(R`<p>${nt} The largest value of the four maps, before and after a step ${way}:</p>$$\begin{array}{cccc}${v(a)}\\[4pt]${v(b)}\end{array}$$<p>Every shape in every place it fits: this CNN gets ${all.cnn} of ${all.n}, the ordinary network ${all.dense}.</p>`)); }],
      ['Sharing nine weights saves thousands', () => { const W = CNN.W, d = 64 * 16 + 16 + 16 * 3 + 3, c = W.K.length * 10 + W.K.length * 3 + 3; return proof(M(R`<p>A map has $M^2$ squares. An ordinary layer links every map square to all $N^2$ pixels, and gives each its own $b$. A filter reuses one set.</p>$$${aligned([R`\text{ordinary}&=M^2\,(N^2+1)`, R`\text{filter}&=F^2+1`])}$$<p>The filter's count has no $N$ in it. With $C_{\text{in}}$ channels in and $C_{\text{out}}$ out, a layer has</p>$$(F^2\,C_{\text{in}}+1)\,C_{\text{out}}$$<p>weights, however large the photo is.</p>`),
        M(R`$$${aligned([R`\text{ordinary}&=36\cdot65=2340`, R`\text{filter}&=9+1=10`, R`\text{saving}&=\boxed{234}\ \text{times}`])}$$<p>The whole CNN in the first lab has ${c} weights. The ordinary network has ${d}.</p>`), 'For one 6 × 6 map'); }],
      ['How far a deep layer sees', R`<p>Let layer $l$ have filter width $F_l$ and stride $S_l$. Moving one square in the map of layer $l-1$ is a move of $J_{l-1}=S_1S_2\cdots S_{l-1}$ pixels in the picture.</p><p>A square of layer $l$ looks at $F_l$ squares below, so its view is wider than theirs by $F_l-1$ such moves:</p>$$r_l=r_{l-1}+(F_l-1)\,J_{l-1},\qquad r_0=1$$$$r_L=1+\sum_{l=1}^{L}(F_l-1)\prod_{i<l}S_i$$<p>With $F=3$ and no stride, $r_L=1+2L$: slow, straight growth. With stride 2 everywhere, $r_L=1+2(1+2+4+\dots)=2^{L+1}-1$: it doubles.</p><p>In practice the pixels in the middle count much more than those at the rim, because many more paths lead to them.</p>`],
      ['To improve a filter, add up what every place asks for', () => { const { X, note: nt } = drawing(), r = CNN.run(X), y = r.p.map((p, i) => [p, i]).sort((a, b) => b[0] - a[0])[1][1], g = CNN.grad(X, y), f = 2, d = g.delta[f].flat().reduce((a, v) => a + v, 0), q = r.peak[f];
        return proof(M(R`<p>Let $\delta_{i,j}$ be the slope of the loss for map square $S_{i,j}$. The weight $K_{m,n}$ feeds every map square, so by the chain rule its slope adds over all of them.</p>$$${aligned([R`\frac{\partial\mathcal L}{\partial K_{m,n}}&=\sum_{i,j}\frac{\partial\mathcal L}{\partial S_{i,j}}\cdot\frac{\partial S_{i,j}}{\partial K_{m,n}}`, R`&=\sum_{i,j}\delta_{i,j}\,X_{i+m,\,j+n}`])}$$<p>This network keeps only the largest square of each map, so every other $\delta$ is 0. Training moves $K$ a little against this slope.</p>`) + needs('chain-rule', 'the chain rule') + needs('softmax', 'softmax and the loss'),
          M(R`<p>${nt} Suppose the right answer were "${CNN.NAMES[y]}". The best patch of filter 3 times $\delta=${num(d, 2)}$:</p>$$${aligned([R`\frac{\partial\mathcal L}{\partial\mathbf K}&=${num(d, 2)}${bmat(X.slice(q.i, q.i + 3).map(s => s.slice(q.j, q.j + 3)), 0)}`, R`&=${bmat(g.dK[f], 2)}`])}$$`)); }],
      ['Why a shortcut keeps the blame alive', R`<p>A plain block computes $y=F(x)$, a residual block $y=x+F(x)$. Write $J_F$ for the table of slopes of $F$. Then</p>$$\frac{\partial y}{\partial x}=J_F\qquad\text{against}\qquad\frac{\partial y}{\partial x}=I+J_F$$<p>Through $L$ blocks, the plain network multiplies $J_1J_2\cdots J_L$. If each shrinks things to 0.35 of their size, 30 of them leave about $10^{-14}$. With shortcuts, multiply out:</p>$$(I+J_1)(I+J_2)\cdots(I+J_L)=I+\sum_l J_l+\sum_{l<k}J_lJ_k+\dots$$<p>The first term is $I$: a direct road from the loss to every layer, with nothing multiplied on the way. $\square$</p>`]] },
    code: { programs: [{ name: 'PyTorch', tabs: [
      ['Data', `import torch
from torch import nn
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split

digits = load_digits()                                     # 1797 handwritten digits, 8 x 8
X = torch.tensor(digits.images / 16).float().unsqueeze(1)  # [1797, 1, 8, 8]: one channel
y = torch.tensor(digits.target)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=0)`, 'Real handwriting on the same 8 × 8 grid. PyTorch wants pictures as $[\\text{examples},\\text{channels},\\text{height},\\text{width}]$.'],
      ['Train', `class Block(nn.Module):                       # a small ResNet block: x + F(x)
    def __init__(self, c):
        super().__init__()
        self.F = nn.Sequential(nn.Conv2d(c, c, 3, padding=1), nn.BatchNorm2d(c), nn.ReLU(),
                               nn.Conv2d(c, c, 3, padding=1), nn.BatchNorm2d(c))
    def forward(self, x):
        return torch.relu(x + self.F(x))

torch.manual_seed(0)
model = nn.Sequential(
    nn.Conv2d(1, 32, 3, padding=1), nn.ReLU(),     # 32 maps, 8 x 8
    Block(32),
    nn.MaxPool2d(2),                               # 32 maps, 4 x 4
    Block(32),
    nn.AdaptiveAvgPool2d(1), nn.Flatten(),         # 32 numbers, wherever the shape was
    nn.Linear(32, 10))

opt = torch.optim.AdamW(model.parameters(), lr=0.003)
for epoch in range(15):
    for rows in torch.randperm(len(X_train)).split(64):
        loss = nn.functional.cross_entropy(model(X_train[rows]), y_train[rows])
        opt.zero_grad(); loss.backward(); opt.step()
    if epoch % 5 == 4: print(epoch + 1, round(loss.item(), 4))`, 'The shortcut is the <code>x +</code> in <code>forward</code>. Padding 1 keeps the size, so the two sides of the plus fit together.'],
      ['Use', `model.eval()                                  # BatchNorm now uses its stored averages
with torch.no_grad():
    guess = model(X_test).argmax(dim=1)

print("right on new digits:", (guess == y_test).float().mean().item())
print("first new digit:", guess[0].item(), "truth:", y_test[0].item())`, 'For real photos, start from a network somebody already trained on a million pictures (<code>torchvision.models.resnet18</code>) and retrain only the last layer. It needs a few hundred examples instead of a million.']] }] },
    check: [
      { q: 'You switch from 200 × 200 photos to 800 × 800. How many more weights does a 3 × 3 convolution layer need?', o: ['16 times as many', '4 times as many', 'None'], a: 2, why: 'The same nine weights (per channel) slide over the larger photo. There are 16 times as many places to compute, but nothing new to learn.', go: ['l22s', 'Change the picture size'] },
      { q: 'A layer must keep a 32 × 32 map at 32 × 32, with a 5 × 5 filter and stride 1. Which padding?', o: ['1', '2', '5'], a: 1, why: 'The filter sticks out by 2 when it is centred on an edge pixel. By the formula, $32+2\\cdot2-5+1=32$.', go: ['l22s', 'Try F = 5 and P = 2'] },
      { q: 'A small CNN with three plain 3 × 3 layers must spot 40-pixel-wide cracks. It fails. What is the likely reason?', o: ['Too many weights', 'Each output has only seen 7 × 7 pixels', 'The cracks are in different places'], a: 1, why: 'Three plain layers see $1+2\\cdot3=7$ pixels. No neuron ever has the whole crack in view. Add stride, pooling, dilation or depth.', go: ['l22r', 'See the view grow'] },
      { q: 'Would a CNN be a good choice for a table with columns age, income and postcode?', o: ['Yes, it saves weights', 'No, neighbouring columns mean nothing', 'Yes, if you sort the columns'], a: 1, why: 'Sharing weights only makes sense if the same pattern can occur in different places. Columns of a table have no such neighbours. Use a tree model or a plain network.', go: ['build', 'What the sliding window assumes'] }],
    init(el) {
      S.X = S.X || moved(); let timer = 0; const host = $('#l22'), pad = $('#l22-pad'), px = $$('button', pad), win = $('.win', pad), go = $('[data-act=go]', host);
      const draw = () => {
        const { K, b, net } = kern(), M_ = CNN.conv(S.X, K, b), done = S.at >= 36, mx = Math.max(1, ...M_.flat().map(Math.abs)); let q = { v: -Infinity }; M_.forEach((r, i) => r.forEach((v, j) => { if (v > q.v) q = { v, i, j }; }));
        px.forEach((e, k) => { const i = Math.floor(k / N), j = k % N, v = S.X[i][j]; e.style.background = v ? 'var(--ink)' : 'var(--paper)'; e.setAttribute('aria-pressed', String(!!v)); e.setAttribute('aria-label', `row ${i + 1}, column ${j + 1}`); });
        $('#l22-map').innerHTML = grid(M_.map((r, i) => r.map((v, j) => (i * 6 + j < S.at ? v : null))), 'fm', 'Feature map', { num: 1, tone: v => tone(v, mx), on: (i, j) => (done && ink(S.X) && i === q.i && j === q.j ? 'peak' : '') });
        const own = S.f === 'own'; $('#l22-ker').innerHTML = own ? `<div class="g ker pad" style="--n:3">${K.flat().map((v, i) => `<button type="button" data-w="${i}" style="background:${tone(v, 2)}" aria-label="Weight ${i + 1}: ${v}. Click to change">${plain(v, 0)}</button>`).join('')}</div>` : grid(K, 'ker', 'Filter weights', { num: 1, dp: net >= 0 ? 1 : 0, tone: v => tone(v, 3) });
        win.hidden = !ink(S.X) && done; const [wi, wj] = done ? [q.i, q.j] : [Math.floor(Math.max(0, S.at - 1) / 6), Math.max(0, S.at - 1) % 6]; win.style.setProperty('--i', wi); win.style.setProperty('--j', wj);
        const r = CNN.run(S.X), d = CNN.dense(S.X); $('#l22-s1').innerHTML = ink(S.X) ? stats([[nameOf(r), `this CNN, ${pct(r.p[r.best])} sure`, 'key'], [nameOf(d), `ordinary network, ${pct(d.p[d.best])} sure`]]) : '';
        $('#l22-t1').textContent = !ink(S.X) ? 'Nothing is drawn, so there is nothing to recognise.' : own ? 'Click a weight to change it: 1, 0 or −1.' : !CNN.isShape(S.X) ? 'This drawing is none of the three shapes, so do not trust the percentages.' : done ? 'The frame marks the best match.' : '';
      };
      const stop = () => { clearInterval(timer); timer = 0; go.textContent = 'Slide the filter'; };
      const put = X => { stop(); S.at = 36; S.X = X; draw(); };
      onAct(host, {
        go() { if (timer) { stop(); S.at = 36; return draw(); } if (REDUCED) return draw(); S.at = 0; go.textContent = 'Skip to the end'; timer = setInterval(() => { if (!host.isConnected || !host.offsetParent) return stop(); S.at++; if (S.at >= 36) stop(); draw(); }, 90); },
        move() { const n = ink(S.X); let Y = CNN.shift(S.X, 1, 0); if (ink(Y) < n) { Y = S.X; while (n && ink(CNN.shift(Y, -1, 0)) === n) Y = CNN.shift(Y, -1, 0); } put(Y); },
        plus: () => put(CNN.START()), cross: () => put(CNN.shape('cross', 1, 1, 5)), box: () => put(CNN.shape('box', 2, 2, 4)), clear: () => put(CNN.blank())
      });
      $('#l22-sel').addEventListener('change', e => { S.f = e.target.value; draw(); });
      $('#l22-ker').addEventListener('click', e => { const t = e.target.closest('[data-w]'); if (!t) return; const i = +t.dataset.w, v = S.own[Math.floor(i / 3)][i % 3]; S.own[Math.floor(i / 3)][i % 3] = v === 1 ? 0 : v === 0 ? -1 : 1; draw(); $(`[data-w="${i}"]`, host).focus(); });
      let brush = null; const set = (e, v) => { const k = +e.dataset.k; S.X[Math.floor(k / N)][k % N] = v; put(S.X); };
      pad.addEventListener('pointerdown', e => { const t = e.target.closest('button'); if (!t || e.button) return; e.preventDefault(); t.focus(); brush = t.getAttribute('aria-pressed') === 'true' ? 0 : 1; set(t, brush); });
      pad.addEventListener('pointermove', e => { if (brush === null) return; const t = document.elementFromPoint(e.clientX, e.clientY); if (t && t.dataset.k && pad.contains(t) && t.getAttribute('aria-pressed') !== String(!!brush)) set(t, brush); });
      ['pointerup', 'pointercancel'].forEach(t => addEventListener(t, () => { brush = null; }));
      pad.addEventListener('keydown', e => { const k = +e.target.dataset.k, i = Math.floor(k / N), j = k % N, to = { ArrowLeft: [i, j - 1], ArrowRight: [i, j + 1], ArrowUp: [i - 1, j], ArrowDown: [i + 1, j] }[e.key]; if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); return set(e.target, S.X[i][j] ? 0 : 1); } if (!to) return; e.preventDefault(); e.stopPropagation(); const n = px[clamp(to[0], 0, N - 1) * N + clamp(to[1], 0, N - 1)]; px.forEach(q => { q.tabIndex = -1; }); n.tabIndex = 0; n.focus(); });
      draw();

      const sh = $('#l22s'), run = runner($('[data-act=go]', sh), (() => { let t = 0; return () => { if (t++ % 6) return true; const { out } = zi(); if (!out) return false; Z.at = (Z.at + 1) % (out * out); sizePic(); return Z.at !== out * out - 1; }; })(), 'Slide');
      const size = onSlide(['l22-n', 'l22-f', 'l22-p', 'l22-s', 'l22-d', 'l22-ci', 'l22-co'], () => { const z = zi(), a = val('l22-ci'), b = val('l22-co'); Z.at = 0; sizePic(); $('#l22-eq').innerHTML = mb(z.out ? R`\left\lfloor\frac{${z.N_}+2\cdot${z.Pd}-${z.Fe}}{${z.St}}\right\rfloor+1=\boxed{${z.out}}` : R`${z.N_}+2\cdot${z.Pd}<${z.Fe}`); $('#l22-s2').innerHTML = stats([[z.out ? `${b} × ${z.out} × ${z.out}` : 'none', 'map out'], [((z.F ** 2 * a + 1) * b).toLocaleString('en'), 'weights', 'key']]); });
      const setv = o => { Object.entries(o).forEach(([k, v]) => { $('#l22-' + k).value = v; }); size(); };
      onAct(sh, { go: () => { if (!run.on && Z.at === zi().out ** 2 - 1) Z.at = 0; run.toggle(); }, same: () => setv({ n: 8, f: 3, p: 1, s: 1, d: 1 }), half: () => setv({ n: 8, f: 3, p: 1, s: 2, d: 1 }) });
      onSlide(['l22-l'], fieldPic); onSeg($('#l22r'), 'l22m', v => { S.mode = v; fieldPic(); });
      poolPic(); onSeg($('#l22p'), 'l22k', v => { PO.kind = v; poolPic(); }); onAct($('#l22p'), { move: () => { PO.x = 1 - PO.x; poolPic(); } });
      onSlide(['l22-dl', 'l22-g'], skipPic); initHand('h22', handPic);
    }
  });
}
