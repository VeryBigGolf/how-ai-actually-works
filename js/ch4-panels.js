/* Blueprint mode: one panel per block of Figure 1, all fed by the same live forward pass. */
const TF = { weights: 'trained', P: null, own: null, zeroPE: false, cheat: false, head: 1, sub: {}, g: 1, b: 0, tau: 1, topk: 8, pos: 0, c: null, asked: {} };
const SRC = ['I', 'love', 'AI'], TGT = ['<BOS>', "j'aime", 'IA'], LAB = [6, 7, 2];
function tfRun() {
  TF.P = TF.weights === 'trained' ? Toy.TRAINED : TF.weights === 'own' && TF.own ? TF.own : Toy.init(2);
  TF.c = Toy.forward(TF.P, [3, 4, 5], [1, 6, 7], { zeroPE: TF.zeroPE, noMask: TF.cheat });
}
/* equation number -> block that explains it, so links work while another panel is open */
const EQ_HOME = { 1: 'e-emb', 2: 'e-pe', 3: 'e-pe', 4: 'e-mha/qkv', 5: 'e-mha/s', 6: 'e-mha/soft', 7: 'e-mha/cat', 8: 'e-an1', 9: 'e-an1', 10: 'e-ff', 11: 'd-mmha/mask', 12: 'd-xmha/qkv', 13: 'linear', 14: 'softmax', 15: 'train/0', 16: 'train/0', 17: 'train/1', 18: 'train/3' };

/* two rows of tokens joined by arcs whose width is the attention weight */
function arcs(A, from, to, color) {
  const w = 540, h = 210, x = (i, n) => w * (i + 0.5) / n; let s = '';
  A.forEach((r, i) => r.forEach((a, j) => { const x1 = x(i, from.length), x2 = x(j, to.length); s += `<path d="M${x1} 46C${x1} 105 ${x2} 105 ${x2} 164" fill="none" stroke="${color}" stroke-width="${(a * 11).toFixed(1)}" opacity="${(0.12 + a * 0.75).toFixed(2)}"><title>${esc(from[i])} to ${esc(to[j])}: ${a.toFixed(3)}</title></path>`; }));
  return `<svg class="arc" viewBox="0 0 ${w} ${h}" role="img" aria-label="Attention from ${esc(from.join(', '))} to ${esc(to.join(', '))}">${s}${from.map((t, i) => `<text x="${x(i, from.length)}" y="32" font-weight="500">${esc(t)}</text>`).join('')}${to.map((t, i) => `<text x="${x(i, to.length)}" y="190" font-weight="500">${esc(t)}</text>`).join('')}</svg><p class="small">Top: the token that is looking. Bottom: the token it looks at. Thicker means more attention.</p>`;
}
const barsHtml = (names, v, hi) => `<div class="bars">${names.map((n, i) => `<span>${esc(n)}</span><i class="${hi(i) ? 'hi' : ''}" style="width:${(v[i] * 100).toFixed(1)}%"></i><span>${v[i].toFixed(3)}</span>`).join('')}</div>`;
const fullMat = t => MathTex({ tex: t, block: true });
const heatOf = hex => x => `color-mix(in srgb, ${hex} ${(clamp(x, 0, 1) * 55).toFixed(0)}%, transparent)`;

/* ---------- embedding ---------- */
function panEmb(h, side) {
  const e = side === 'e', c = TF.c[e ? 'encIn' : 'decIn'], ids = e ? [3, 4, 5] : [1, 6, 7], toks = e ? SRC : TGT, X = e ? R`\b{X}_{\text{emb}}` : R`\b{Y}_{\text{emb}}`;
  h.innerHTML = `<h3>${e ? 'Input Embedding' : 'Output Embedding'}: from an ID to a row of numbers</h3>
  <p>${M(`A computer cannot multiply the word "${e ? 'love' : "j'aime"}". Each token has an ID, and the ID picks one row of a table $\\b{E}$. That row <em>is</em> the token from here on.${e ? '' : ' The decoder reads the same table as the encoder, as in the original paper.'}`)}</p>
  ${eq('4.1', R`${X} = \sqrt{d_{\text{model}}}\;\b{E}\left[\,\text{ids}\,\right], \qquad \sqrt{d_{\text{model}}} = \sqrt{4} = 2`, [[R`\b{E} \in \mathbb{R}^{8 \times 4}`, 'embedding table, one row per vocabulary token. <b>Learned</b> during training, never typed in by hand'], [R`\text{ids}`, `$[${ids.join(', ')}]$ for ${toks.map(t => esc(t)).join(', ')}`], [R`${X} \in \mathbb{R}^{3 \times 4}`, 'one row per token in the sentence']])}
  ${mx(TF.P.E, { name: R`\b{E}`, rows: Toy.VOCAB.map((t, i) => `${i}  ${t}`), cls: (x, i) => (ids.includes(i) ? 'look' : '') })}
  <p>${M(`The highlighted rows ${ids.join(', ')} are copied out in sentence order, then multiplied by 2. The paper scales embeddings this way so that the positional signal added next does not drown them.`)}</p><div class="p-ex"></div>`;
  explorer($('.p-ex', h), { badge: '2 · [3 × 4] = [3 × 4]', mats: [{ A: c.looked.v, name: R`\b{E}[\text{ids}]`, rows: toks, hl: () => 'cell' }, { A: c.emb.v, name: X, rows: toks }], ops: [R`\times 2 =`], expand: (i, j) => R`x_{${i + 1},${j + 1}} = \sqrt{4}\cdot e_{${ids[i]},${j + 1}} = 2 \times ${par(c.looked.v[i][j], 2)} = \boxed{${num(c.emb.v[i][j], dpOf(c.emb.v))}}` });
}
/* ---------- positional encoding ---------- */
function panPE(h, side) {
  const e = side === 'e', c = TF.c[e ? 'encIn' : 'decIn'], toks = e ? SRC : TGT, pe = Toy.PE(3, 4), cols = ['var(--one)', 'var(--zero)', 'var(--ink)', 'var(--axis)'];
  const enc = (ids, z) => Toy.forward(TF.P, ids, [1], { zeroPE: z }).memory.v;
  const a = enc([3, 4, 5], TF.zeroPE), b = enc([5, 4, 3], TF.zeroPE), same = a[2].every((x, k) => Math.abs(x - b[0][k]) < 1e-9);
  const curve = k => { const p = []; for (let i = 0; i <= 100; i++) { const t = i / 5; p.push([40 + t * 24, 90 - 70 * (k % 2 ? Math.cos : Math.sin)(t / (k < 2 ? 1 : 100))]); } return linePath(p); };
  h.innerHTML = `<h3>Positional Encoding: telling the machine about order</h3>
  <p>${M('Attention compares every token with every other token and adds up the results. A sum does not care about order. Without extra help, "dog bites man" and "man bites dog" are the same bag of words. So we add a pattern of numbers that is different at each position.')}</p>
  ${eq('4.2', R`\cP{\operatorname{PE}}_{(pos,\,2i)} = \sin\!\left(\frac{pos}{10000^{2i/d_{\text{model}}}}\right), \quad \cP{\operatorname{PE}}_{(pos,\,2i+1)} = \cos\!\left(\frac{pos}{10000^{2i/d_{\text{model}}}}\right)`, [['pos', 'position in the sentence: 0, 1, 2'], ['i', 'index of the sine and cosine pair: 0 or 1 when $d_{\\text{model}} = 4$'], [R`\cP{\b{PE}} \in \mathbb{R}^{3 \times 4}`, 'fixed by the formula, not learned']])}
  <svg viewBox="0 0 540 190" class="ax" style="width:100%;height:auto" role="img" aria-label="The four positional encoding curves"><path d="M40 90H525M40 12V168" stroke="var(--edge)"/>${[0, 1, 2, 3].map(k => `<path d="${curve(k)}" fill="none" stroke="${cols[k]}" stroke-width="1.75"/>`).join('')}${[0, 1, 2].map(p => `<path d="M${40 + p * 24} 12V168" stroke="var(--P)" stroke-dasharray="3 4"/>${[0, 1, 2, 3].map(k => `<circle cx="${40 + p * 24}" cy="${90 - 70 * pe[p][k]}" r="4" fill="${cols[k]}"/>`).join('')}<text x="${40 + p * 24}" y="184" text-anchor="middle">${p}</text>`).join('')}<text x="520" y="184" text-anchor="end">position 20</text><text x="32" y="24" text-anchor="end">1</text><text x="32" y="164" text-anchor="end">−1</text></svg>
  <p class="small">Blue and orange: columns 1 and 2 (fast sine and cosine). The other two: columns 3 and 4, a hundred times slower. In larger models there are hundreds of speeds, like the hands of a clock.</p>
  <div class="p-pe"></div>
  <h3>The ⊕ in the figure: add it, cell by cell</h3>
  ${eq('4.3', R`\b{X}_0 = \b{X}_{\text{emb}} + \cP{\b{PE}}`, [[R`\b{X}_0 \in \mathbb{R}^{3 \times 4}`, 'what enters the first stack: meaning plus position']])}
  <div class="p-add"></div><div class="p-pred"></div>
  <div class="lab p-tog"><label class="chk"><input type="checkbox" class="zpe" ${TF.zeroPE ? 'checked' : ''}> Zero out the positional encoding, everywhere in the machine</label>
  <p>${M('Same three words, two orders. Look at the encoder output row for "AI":')}</p><div class="mxs">${mx([a[2]], { name: R`\text{I love \textbf{AI}}`, dp: 3 })}<span class="op">${same ? '=' : '≠'}</span>${mx([b[0]], { name: R`\text{\textbf{AI} love I}`, dp: 3 })}</div>
  <p>${same ? '<b>Identical.</b> The encoder cannot tell whether AI is loved or does the loving.' : '<b>Different.</b> The word order has left a trace in the numbers.'} ${M(`With this setting, the probabilities of the three correct French tokens are $${LAB.map((k, t) => num(TF.c.P[t][k])).join(R`,\;`)}$.`)}</p></div>`;
  explorer($('.p-pe', h), { badge: 'PE is [3 × 4]', mats: [{ A: pe, name: R`\cP{\b{PE}}`, rows: ['pos 0', 'pos 1', 'pos 2'], cols: ['sin', 'cos', 'sin', 'cos'], dp: 3 }], ops: [], expand: (p, j) => { const i = j >> 1, f = j % 2 ? R`\cos` : R`\sin`; return aligned([R`\operatorname{PE}_{(${p},\,${j})} &= ${f}\!\left(\frac{${p}}{10000^{${2 * i}/4}}\right) \why{column index ${j}, so i = ${i}}`, R`&= ${f}\!\left(\frac{${p}}{${i ? 100 : 1}}\right) = \boxed{${num(pe[p][j], 4)}}`]); } });
  explorer($('.p-add', h), { badge: '[3 × 4] + [3 × 4] = [3 × 4]', mats: [{ A: c.emb.v, name: R`\b{X}_{\text{emb}}`, rows: toks, hl: () => 'cell' }, { A: c.pe, name: R`\cP{\b{PE}}`, hl: () => 'cell', dp: 3 }, { A: c.x.v, name: R`\b{X}_0`, rows: toks, dp: 3 }], ops: ['+', '='], expand: (i, j) => R`${num(c.emb.v[i][j], 2)} ${signed(c.pe[i][j], 3)} = \boxed{${num(c.x.v[i][j], 3)}}` });
  ask(h, 'pe', { q: 'We compare the encoder output for the word "AI" in "I love AI" and in "AI love I". If the positional encoding is all zeros, what do we see?', opts: ['The two rows are exactly equal', 'The two rows are similar but not equal', 'The encoder output becomes zero'], ans: 0, why: 'Attention sums over a set of tokens, and a set has no order. Every row then depends only on which words are present. Tick the box and compare.' });
  $('.zpe', h).addEventListener('change', e => { TF.zeroPE = e.target.checked; TF.refresh(); });
}
/* a prediction check that stays answered while the reader moves between panels */
function ask(h, key, o) { const d = $('.p-pred', h); if (TF.asked[key]) { d.innerHTML = `<p class="small">${M(o.why)}</p>`; return; } predict(d, o); d.addEventListener('click', () => { if (d.dataset.done) TF.asked[key] = 1; }); }

/* ---------- attention, three flavours ---------- */
const ATT = {
  enc: { t: 'Encoder self-attention', q: SRC, k: SRC, nx: R`\b{X}`, ny: R`\b{X}`, d: 'Every English token looks at every English token. $\\cQ{\\b{Q}}$, $\\cK{\\b{K}}$ and $\\cV{\\b{V}}$ all come from the same incoming matrix, which is why the figure shows one line splitting into three.' },
  dec: { t: 'Masked self-attention', q: TGT, k: TGT, nx: R`\b{Y}`, ny: R`\b{Y}`, d: 'Every French token looks at the French tokens so far. The math is the same as in the encoder, with one extra step: a mask that hides the future.' },
  x: { t: 'Cross-attention', q: TGT, k: SRC, nx: R`\b{Y}_{1}`, ny: R`\b{X}_{\text{enc}}`, d: 'Follow the three arrows in the figure. $\\cQ{\\b{Q}}$ (blue) rises from the decoder. $\\cK{\\b{K}}$ (orange) and $\\cV{\\b{V}}$ (black) curve over from the top of the encoder. The French side asks and the English side answers.' }
};
function panAtt(h, tag) {
  const I = ATT[tag], c = TF.c[tag], hd = c.heads[TF.head - 1], P = TF.P, H = TF.head, masked = tag === 'dec';
  const tabs = [['qkv', 'Q, K, V'], ['s', '1. Scores'], ['sc', '2. Scale'], ...(masked ? [['mask', '3. Mask']] : []), ['soft', `${masked ? 4 : 3}. Softmax`], ['o', `${masked ? 5 : 4}. Blend`], ['cat', 'Join heads']];
  let s = TF.sub[tag] || 'qkv'; if (!tabs.some(t => t[0] === s)) s = 'qkv';
  const Q = R`\cQ{\b{Q}_${H}}`, K = R`\cK{\b{K}_${H}}`, V = R`\cV{\b{V}_${H}}`, sup = (m, col) => R`\c${col}{\b{W}_${H}^{${m}}}`, f2 = ['f1', 'f2'], N = `${I.q.length}`;
  const attEq = tag === 'x' ? eq('4.12', R`\cQ{\b{Q}_i} = \b{Y}_1\,\cQ{\b{W}_i^Q}, \qquad \cK{\b{K}_i} = \b{X}_{\text{enc}}\,\cK{\b{W}_i^K}, \qquad \cV{\b{V}_i} = \b{X}_{\text{enc}}\,\cV{\b{W}_i^V}`, [[R`\b{Y}_1 \in \mathbb{R}^{T_{\text{dec}} \times 4}`, 'decoder state after its first Add & Norm'], [R`\b{X}_{\text{enc}} \in \mathbb{R}^{T_{\text{enc}} \times 4}`, 'final output of the encoder'], [R`\cQ{\b{W}_i^Q},\, \cK{\b{W}_i^K},\, \cV{\b{W}_i^V} \in \mathbb{R}^{4 \times 2}`, 'learned projections of head $i$']])
    : eq('4.4', R`\cQ{\b{Q}_i} = ${I.nx}\,\cQ{\b{W}_i^Q}, \qquad \cK{\b{K}_i} = ${I.nx}\,\cK{\b{W}_i^K}, \qquad \cV{\b{V}_i} = ${I.nx}\,\cV{\b{W}_i^V}`, [[R`${I.nx} \in \mathbb{R}^{3 \times 4}`, 'incoming token rows'], [R`\cQ{\b{W}_i^Q},\, \cK{\b{W}_i^K},\, \cV{\b{W}_i^V} \in \mathbb{R}^{4 \times 2}`, 'learned projection matrices of head $i$'], [R`\cQ{\b{Q}_i},\, \cK{\b{K}_i},\, \cV{\b{V}_i} \in \mathbb{R}^{3 \times 2}`, '$d_k = d_v = 2$ numbers per token']]);
  const headSeg = `<div class="bar"><b>Head</b>${seg('t-head', [[1, 'Head 1'], [2, 'Head 2']], H, 'attention head')}</div>`;
  let body = '', after = () => {};
  if (s === 'qkv') {
    TF.qkv = TF.qkv || 'Q'; const m = TF.qkv, src = m === 'Q' ? c.xq.v : c.xkv.v, col = m, rowN = m === 'Q' ? I.q : I.k, nmX = m === 'Q' ? I.nx : I.ny;
    body = `<p>Each token is turned into three small vectors by three learned matrices. Think of a library:</p><ul><li>${M('$\\cQ{\\text{Query}}$: what I am looking for.')}</li><li>${M('$\\cK{\\text{Key}}$: the label on the spine of each book.')}</li><li>${M('$\\cV{\\text{Value}}$: the content I take home if the label matches.')}</li></ul>${attEq}
    <div class="bar">${seg('t-qkv', [['Q', 'Make Q'], ['K', 'Make K'], ['V', 'Make V']], m, 'which projection')}</div><div class="p-ex"></div>`;
    after = () => { const A = src, W = P[`${tag}.W${m}${H}`], C = hd[m].v; mulExplorer($('.p-ex', h), { L: A, Rm: W, C, nL: nmX, nR: sup(m, col), nC: R`\c${col}{\b{${m}}_${H}}`, rows: rowN, sym: ['x', 'w', m.toLowerCase(), 'b'] }); };
  } else if (s === 's') {
    body = `<p>${M('How well does each query match each key? The dot product answers: large when two vectors point the same way, negative when they point apart.')}</p>
    ${eq('4.5', R`\operatorname{Attention}(\cQ{\b{Q}}, \cK{\b{K}}, \cV{\b{V}}) = \operatorname{softmax}\!\left(\frac{\cQ{\b{Q}}\cK{\b{K}^{\top}}}{\sqrt{d_k}}\right)\cV{\b{V}}`, [[R`\cQ{\b{Q}}\cK{\b{K}^{\top}}`, `scores, one row per looking token and one column per looked-at token. <b>This step</b>`], ['d_k = 2', 'length of each query and key']])}<div class="p-ex"></div>
    ${full(R`Show full derivation of $\b{S} = \cQ{\b{Q}}\cK{\b{K}^{\top}}$`, fullMat(aligned([R`\b{S} &= \cQ{\b{Q}_${H}}\,\cK{\b{K}_${H}^{\top}}`, R`&= ${bmat(hd.Q.v, 3)}${bmat(Toy.raw.transpose(hd.K.v), 3)}`, R`&= \boxed{${bmat(hd.S.v, 3)}}`])))}`;
    after = () => mulExplorer($('.p-ex', h), { L: hd.Q.v, Rm: Toy.raw.transpose(hd.K.v), C: hd.S.v, nL: Q, nR: R`\cK{\b{K}_${H}^{\top}}`, nC: R`\b{S}`, rows: I.q, outCols: I.k, sym: ['q', 'k', 's', 'b'] });
  } else if (s === 'sc') {
    const i = 0, w1 = hd.Sm.v.map(r => r), a = Toy.raw.softmax(w1), b = Toy.raw.softmax(hd.S.v.map((r, x) => r.map((v, y) => (c.mask ? v + c.mask[x][y] : v))));
    TF.noScale = TF.noScale || false; const row = masked ? 2 : 0;
    body = `<p>${M('Divide every score by $\\sqrt{d_k} = \\sqrt{2} \\approx 1.414$. It looks like a detail. It is what keeps large models trainable.')}</p><div class="p-ex"></div>
    <div class="bar"><b>Softmax of the row "${esc(I.q[row])}"</b>${seg('t-ns', [[0, R`Divided`], [1, 'Not divided']], +TF.noScale, 'scaling')}</div>${barsHtml(I.k, (TF.noScale ? b : a)[row], j => (TF.noScale ? b : a)[row][j] === Math.max(...(TF.noScale ? b : a)[row]))}
    <h3>Now make the vectors longer</h3><p>${M('If queries and keys have independent entries with variance 1, their dot product has variance $d_k$. Real models use $d_k = 64$ or more, so raw scores get large and softmax puts nearly everything on one token. There its slope $\\alpha(1 - \\alpha)$ is close to zero and learning stops.')}</p>
    ${slider('t-dk', 'Length $d_k$', 1, 10, 1, 6, 'log2 of d_k')}<div class="p-dk"></div>`;
    after = () => {
      explorer($('.p-ex', h), { badge: '[3 × 3] ÷ √2 = [3 × 3]', mats: [{ A: hd.S.v, name: R`\b{S}`, rows: I.q, cols: I.k, hl: () => 'cell' }, { A: hd.Sc.v, name: R`\b{S}_{\text{scaled}}`, rows: I.q, cols: I.k }], ops: [R`\div\sqrt{2} =`], expand: (x, y) => R`\frac{s_{${x + 1},${y + 1}}}{\sqrt{d_k}} = \frac{${num(hd.S.v[x][y], 3)}}{\sqrt{2}} = \frac{${num(hd.S.v[x][y], 3)}}{1.414} = \boxed{${num(hd.Sc.v[x][y], 3)}}` });
      const dk = () => {
        const d = 2 ** +$('#t-dk').value, u = Toy.rng(42), g = () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u()); let r = [0, 0], sl = [0, 0]; const n = 300;
        for (let t = 0; t < n; t++) { const q = Array.from({ length: d }, g), sc_ = [0, 1, 2, 3, 4].map(() => q.reduce((z, x) => z + x * g(), 0));[1, Math.sqrt(d)].forEach((q_, k) => { const p = Toy.raw.softmax([sc_.map(x => x / q_)])[0], m = Math.max(...p); r[k] += m / n; sl[k] += m * (1 - m) / n; }); }
        setOut('t-dk', d); $('.p-dk', h).innerHTML = `<table class="t"><thead><tr><th>${n} random queries, 5 random keys each</th><th class="n">Raw scores</th><th class="n">Divided by ${tex(`\\sqrt{${d}}`)}</th></tr></thead><tbody><tr><td>Average largest attention weight</td><td class="n">${r[0].toFixed(3)}</td><td class="n">${r[1].toFixed(3)}</td></tr><tr><td>Average slope ${tex(R`\alpha(1-\alpha)`)} there</td><td class="n">${sl[0].toFixed(4)}</td><td class="n">${sl[1].toFixed(4)}</td></tr></tbody></table>`;
      }; $('#t-dk').addEventListener('input', dk); dk();
    };
  } else if (s === 'mask') {
    const mk = Toy.causal(3);
    body = `<p>${M('During training the decoder sees the whole French sentence at once. Position 1 must predict "j\'aime", and "j\'aime" is sitting right there in position 2. The mask writes $-\\infty$ over every score that looks to the right.')}</p>
    ${eq('4.11', R`\b{S}_{\text{masked}} = \frac{\cQ{\b{Q}}\cK{\b{K}^{\top}}}{\sqrt{d_k}} + \cM{\b{M}}, \qquad \cM{m_{ij}} = \begin{cases} 0 & j \le i \\ -\infty & j > i \end{cases}`, [[R`\cM{\b{M}} \in \mathbb{R}^{3 \times 3}`, 'causal mask: zero on and below the diagonal']])}<div class="p-ex"></div>
    ${callout('proof', 'why $-\\infty$ and not zero', `<p>${M('Softmax exponentiates every score. A score of 0 would still get $e^{0} = 1$, a real share. Only $-\\infty$ disappears:')}</p>${fullMat(R`\alpha_{1,2} = \frac{e^{-\infty}}{e^{s_{11}} + e^{-\infty} + e^{-\infty}} = \frac{0}{e^{s_{11}} + 0 + 0} = 0 \why{since $e^{-\infty} = 0$}`)}`)}
    <div class="p-pred"></div><div class="lab p-cheat"><h4>Cheat: remove the mask</h4><label class="chk"><input type="checkbox" class="cht" ${TF.cheat ? 'checked' : ''}> Remove the mask in the whole machine and look at the Softmax tab</label>
    <p>${M('Now the honest test. Train two copies from the same random start for the same 96 steps, one with the mask and one without. Then ask both to translate, one token at a time, when no future exists to look at.')}</p><div class="bar">${btn('race', 'Train both copies', 'go')}</div><div class="p-race" role="status"></div></div>`;
    after = () => {
      const Mk = TF.cheat ? Toy.zeros(3, 3) : mk;
      explorer($('.p-ex', h), { start: [0, 1], badge: '[3 × 3] + [3 × 3] = [3 × 3]', mats: [{ A: hd.Sc.v, name: R`\b{S}_{\text{scaled}}`, rows: I.q, cols: I.k, hl: () => 'cell' }, { A: Mk, name: R`\cM{\b{M}}`, hl: () => 'cell', cls: x => (x < 0 ? 'maskd' : ''), dp: 0 }, { A: hd.Sm.v, name: R`\b{S}_{\text{masked}}`, rows: I.q, cols: I.k, cls: x => (x === -Infinity ? 'maskd' : ''), dp: 3 }], ops: ['+', '='], expand: (i, j) => R`${num(hd.Sc.v[i][j], 3)} + ${Mk[i][j] ? R`(-\infty)` : '0'} = \boxed{${num(hd.Sm.v[i][j], 3)}} ${Mk[i][j] ? R`\why{position ${i + 1} may not look at position ${j + 1}}` : ''}` });
      ask(h, 'mask', { q: 'We train without the causal mask. The training loss falls nicely. What happens when the model has to write a translation by itself?', opts: ['It translates even better, because it saw more context', 'It fails, because it learned to copy the next token instead of predicting it', 'Nothing changes, since the weights are the same'], ans: 1, why: 'The answer was visible during training, so copying it was the easiest way to a low loss. At inference the next token does not exist yet and there is nothing to copy.' });
      $('.cht', h).addEventListener('change', e => { TF.cheat = e.target.checked; TF.refresh(); });
      onAct($('.p-cheat', h), { race: () => {
        const go = noMask => { const p = Toy.init(2), o = Toy.newOpt(); for (let i = 0; i < 96; i++) Toy.trainStep(p, o, { lr: 0.01, wd: 0.02, noMask }); return { loss: Toy.PAIRS.reduce((z, q) => z + Toy.lossOf(p, q, { noMask }) / 3, 0), out: Toy.PAIRS.map(q => Toy.generate(p, q.src, { noMask }).map(x => Toy.VOCAB[x.k]).filter(x => x !== '<EOS>').join(' ') || '(nothing)') }; };
        const a = go(false), b = go(true), want = ["j'aime IA", "j'aime", 'IA'], cell = (o, i) => `<td class="${o === want[i] ? 't1' : 't0'}">${esc(o)}</td>`;
        $('.p-race', h).innerHTML = `<div class="scroll"><table class="t"><thead><tr><th>Trained</th><th class="n">Training loss</th><th>I love AI</th><th>I love</th><th>AI</th></tr></thead><tbody><tr><td>With the mask</td><td class="n">${a.loss.toFixed(3)}</td>${a.out.map(cell).join('')}</tr><tr><td>Without the mask</td><td class="n">${b.loss.toFixed(3)}</td>${b.out.map(cell).join('')}</tr></tbody></table></div><p>Nearly the same loss, very different ability. The cheater learned to read the answer key.</p>`;
      } });
    };
  } else if (s === 'soft') {
    body = `<p>${M('Scores can be any size. Softmax turns each row into positive shares that add up to 1. Read a row as: "of all my attention, how much goes to each token?"')}</p>
    ${eq('4.6', R`\alpha_{ij} = \frac{e^{s_{ij}}}{\sum_{k} e^{s_{ik}}}`, [[R`\alpha_{ij}`, 'share of attention that token $i$ gives to token $j$'], [R`s_{ij}`, `the scaled${masked ? ' and masked' : ''} score`]])}<div class="p-ex"></div><p class="small">Row sums: ${hd.A.v.map(r => r.reduce((x, y) => x + y, 0).toFixed(2)).join(', ')}</p>${arcs(hd.A.v, I.q, I.k, 'var(--M)')}
    ${tag === 'x' ? `<p>Read it like a word alignment. The row &lt;BOS&gt; must produce "j'aime", and the row "j'aime" must produce "IA". Switch between the heads and check which English words they consult.</p>` : ''}`;
    after = () => explorer($('.p-ex', h), { badge: 'softmax of each row, [3 × 3] = [3 × 3]', mats: [{ A: hd.Sm.v, name: masked ? R`\b{S}_{\text{masked}}` : R`\b{S}_{\text{scaled}}`, rows: I.q, cols: I.k, hl: () => 'row', dp: 3, cls: x => (x === -Infinity ? 'maskd' : '') }, { A: hd.A.v, name: R`\b{A}_${H}`, rows: I.q, cols: I.k, heat: heatOf('var(--one)'), dp: 3 }], ops: [R`\xrightarrow{\operatorname{softmax}}`],
      expand: (i, j) => { const r = hd.Sm.v[i], ex = r.map(Math.exp), t = ex.reduce((x, y) => x + y, 0); return aligned([R`\alpha_{${i + 1},${j + 1}} &= \frac{e^{${num(r[j], 3)}}}{${r.map(x => `e^{${num(x, 3)}}`).join(' + ')}}`, R`&= \frac{${num(ex[j], 3)}}{${ex.map(x => num(x, 3)).join(' + ')}} = \frac{${num(ex[j], 3)}}{${num(t, 3)}} = \boxed{${num(hd.A.v[i][j], 3)}}${r[j] === -Infinity ? R` \why{since $e^{-\infty} = 0$}` : ''}`]); } });
  } else if (s === 'o') {
    body = `<p>${M('Use the shares as weights. Each output row is a mixture of all the value rows, so a token leaves this step carrying information from the tokens it attended to.')}</p>${fullMat(R`\b{O}_${H} = \b{A}_${H}\,\cV{\b{V}_${H}}`)}<div class="p-ex"></div>
    ${callout('key', '', `<p>${M(`The new row for "${esc(I.q[1])}" is $${hd.A.v[1].map((a, j) => `${num(a)}\\,\\cV{\\b{v}}_{\\text{${I.k[j].replace(/[<>]/g, '')}}}`).join(' + ')}$. Attention is a weighted average, and the weights are computed from the content itself.`)}</p>`)}`;
    after = () => mulExplorer($('.p-ex', h), { L: hd.A.v, Rm: hd.V.v, C: hd.O.v, nL: R`\b{A}_${H}`, nR: V, nC: R`\b{O}_${H}`, rows: I.q, rRows: I.k, sym: [R`\alpha`, 'v', 'o', 'b'] });
  } else {
    body = `<p>${M('Two heads ran side by side with their own weights, so they can look for different things. Put their outputs next to each other and let one more learned matrix mix them.')}</p>
    ${eq('4.7', R`\operatorname{MultiHead}(\cQ{\b{Q}}, \cK{\b{K}}, \cV{\b{V}}) = \operatorname{Concat}(\operatorname{head}_1, \dots, \operatorname{head}_h)\,\b{W}^O`, [[R`\operatorname{head}_i = \b{O}_i \in \mathbb{R}^{3 \times 2}`, 'output of head $i$'], [R`\b{W}^O \in \mathbb{R}^{4 \times 4}`, 'learned mixing matrix'], ['h = 2', 'number of heads']])}
    <div class="mxs">${mx(c.heads[0].O.v, { name: R`\operatorname{head}_1`, rows: I.q, dp: 3 })}<span class="op">beside</span>${mx(c.heads[1].O.v, { name: R`\operatorname{head}_2`, dp: 3 })}</div><p>${badge('[3 × 2] beside [3 × 2] = [3 × 4]')}</p><div class="p-ex"></div>`;
    after = () => mulExplorer($('.p-ex', h), { L: c.C.v, Rm: P[`${tag}.WO`], C: c.out.v, nL: R`\operatorname{Concat}`, nR: R`\b{W}^O`, nC: R`\operatorname{MultiHead}`, rows: I.q, sym: ['c', 'w', 'm', 'b'] });
  }
  h.innerHTML = `<h3>${I.t}</h3><p>${M(I.d)}</p><div class="bar">${seg('t-sub', tabs, s, 'step of attention')}</div>${s === 'cat' ? '' : headSeg}${body}
  <div class="bar">${btn('subprev', 'Previous step', 'quiet')}${btn('subnext', s === 'cat' ? 'Next block' : 'Next step', 'go')}</div>`;
  after();
  onSeg(h, 't-sub', v => { TF.sub[tag] = v; TF.redraw(true); }); onSeg(h, 't-head', v => { TF.head = +v; TF.redraw(); }); onSeg(h, 't-qkv', v => { TF.qkv = v; TF.redraw(); }); onSeg(h, 't-ns', v => { TF.noScale = v === '1'; TF.redraw(); });
  const k = tabs.findIndex(t => t[0] === s);
  onAct(h, { subprev: () => { if (k) { TF.sub[tag] = tabs[k - 1][0]; TF.redraw(true); } else TF.move(-1); }, subnext: () => { if (k < tabs.length - 1) { TF.sub[tag] = tabs[k + 1][0]; TF.redraw(true); } else TF.move(1); } });
}
/* ---------- add & norm ---------- */
const ANS = { 'e-an1': ['encAN1', SRC, 'multi-head attention'], 'e-an2': ['encAN2', SRC, 'feed forward'], 'd-an1': ['decAN1', TGT, 'masked attention'], 'd-an2': ['decAN2', TGT, 'cross-attention'], 'd-an3': ['decAN3', TGT, 'feed forward'] };
function panAN(h, id) {
  const [k, toks, sub] = ANS[id], c = TF.c[k], S_ = c.sum.v, st = c.y.stats;
  h.innerHTML = `<h3>Add & Norm, after ${sub}</h3>
  <h3>Add: the residual arrow</h3><p>${M(`The arrow that bypasses the ${sub} block carries a copy of its input. The block only has to learn a <em>correction</em>, which is added on top.`)}</p>
  ${eq('4.8', R`\b{X}_{\text{add}} = \b{X} + \operatorname{Sublayer}(\b{X})`, [[R`\operatorname{Sublayer}(\b{X}) \in \mathbb{R}^{3 \times 4}`, `output of the ${sub} block`]])}<div class="p-ex"></div>
  ${full('Why the skip arrow keeps gradients alive', `${fullMat(R`\frac{\partial\,(x + F(x))}{\partial x} = 1 + F'(x)`)}<p>Without the skip, the gradient is multiplied by $F'(x)$ in every layer. With a small slope such as 0.1, six layers leave $0.1^6 = 0.000001$ of the signal. With the skip the factor is $1 + 0.1$, and $1.1^6 \\approx 1.77$. The 1 is an open lane for the gradient.</p>`)}
  <h3>Norm: put every token back on the same scale</h3><p>LayerNorm works on one row at a time. Subtract the row's mean and divide by its standard deviation.</p>
  ${eq('4.9', R`\begin{gathered} \mu = \frac{1}{d}\sum_{j=1}^{d} x_j, \qquad \sigma^2 = \frac{1}{d}\sum_{j=1}^{d}(x_j - \mu)^2 \\ \hat{x}_j = \frac{x_j - \mu}{\sqrt{\sigma^2 + \epsilon}}, \qquad y_j = \gamma_j\,\hat{x}_j + \beta_j \end{gathered}`, [['d = 4', 'numbers in one token row'], [R`\epsilon = 10^{-5}`, 'prevents division by zero'], [R`\gamma_j,\, \beta_j`, 'learned scale and shift, 1 and 0 in our toy model']])}
  <div class="p-rows">${S_.map((r, i) => full(`Token "${esc(toks[i])}": every number`, fullMat(aligned([
    R`\mu &= \frac{${joinSum(r.map(x => num(x, 3)))}}{4} = ${num(st[i].mu, 3)}`,
    R`\sigma^2 &= \frac{${r.map(x => `(${num(x, 3)} ${signed(-st[i].mu, 3)})^2`).join(' + ')}}{4} = ${num(st[i].v, 3)}`,
    ...r.map((x, j) => R`\hat{x}_${j + 1} &= \frac{${num(x, 3)} ${signed(-st[i].mu, 3)}}{\sqrt{${num(st[i].v, 3)} + 0.00001}} = \frac{${num(x - st[i].mu, 3)}}{${num(st[i].s, 3)}} = \boxed{${num(c.y.v[i][j], 3)}}`)])), i === 0)).join('')}</div>
  <p>${M('Each result row has mean 0 and variance 1. Then $\\gamma$ and $\\beta$ let the model choose another scale if that helps. Try them on this block:')}</p>
  ${slider('t-g', 'Scale $\\gamma$', 0, 3, 0.05, TF.g, 'gamma')}${slider('t-b', 'Shift $\\beta$', -2, 2, 0.05, TF.b, 'beta')}<div class="p-ex2"></div><p class="small">The sliders show the effect here only. The rest of the machine keeps 1 and 0.</p>`;
  explorer($('.p-ex', h), { badge: '[3 × 4] + [3 × 4] = [3 × 4]', mats: [{ A: c.x.v, name: R`\b{X}`, rows: toks, hl: () => 'cell', dp: 3 }, { A: c.sub.v, name: R`\operatorname{Sublayer}(\b{X})`, hl: () => 'cell', dp: 3 }, { A: S_, name: R`\b{X}_{\text{add}}`, rows: toks, dp: 3 }], ops: ['+', '='], expand: (i, j) => R`${num(c.x.v[i][j], 3)} ${signed(c.sub.v[i][j], 3)} = \boxed{${num(S_[i][j], 3)}}` });
  let ex; const Yv = () => Toy.map(c.y.v, x => TF.g * x + TF.b), exp = (i, j) => R`y_${j + 1} = \gamma\,\hat{x}_${j + 1} + \beta = (${num(TF.g)})(${num(c.y.v[i][j], 3)}) ${signed(TF.b, 2)} = \boxed{${num(TF.g * c.y.v[i][j] + TF.b, 3)}}`;
  const mats = () => [{ A: c.y.v, name: R`\hat{\b{X}}`, rows: toks, hl: () => 'cell', dp: 3 }, { A: Yv(), name: R`\b{Y} = \operatorname{LayerNorm}(\b{X}_{\text{add}})`, rows: toks, dp: 3 }];
  ex = explorer($('.p-ex2', h), { mats: mats(), ops: [R`\xrightarrow{\gamma,\,\beta}`], expand: exp });
  const up = () => { TF.g = +$('#t-g').value; TF.b = +$('#t-b').value; setOut('t-g', TF.g.toFixed(2)); setOut('t-b', plain(TF.b)); ex.set({ mats: mats() }); };
  ['t-g', 't-b'].forEach(i => $('#' + i).addEventListener('input', up)); up();
}
/* ---------- feed forward ---------- */
function panFF(h, side) {
  const t = side === 'e' ? 'encff' : 'decff', toks = side === 'e' ? SRC : TGT, c = TF.c[t], P = TF.P, z = c.z.v.flat().filter(x => x <= 0).length;
  h.innerHTML = `<h3>Feed Forward: each token thinks alone</h3><p>${M('Attention mixes information <em>between</em> tokens. This block processes each token <em>by itself</em> with a small network like the one in lesson 19: widen from 4 to 8 numbers, bend with $\\operatorname{ReLU}$, shrink back to 4. The same weights serve every position.')}</p>
  ${eq('4.10', R`\operatorname{FFN}(\b{x}) = \max\!\left(0,\, \b{x}\b{W}_1 + \b{b}_1\right)\b{W}_2 + \b{b}_2`, [[R`\b{W}_1 \in \mathbb{R}^{4 \times 8},\; \b{b}_1 \in \mathbb{R}^{1 \times 8}`, 'widen'], [R`\b{W}_2 \in \mathbb{R}^{8 \times 4},\; \b{b}_2 \in \mathbb{R}^{1 \times 4}`, 'shrink back']])}
  <h3>Widen</h3><div class="p-1"></div><h3>Bend</h3><p>ReLU silenced ${z} of 24 numbers here. They are struck through.</p><div class="p-2"></div><h3>Shrink</h3><div class="p-3"></div>
  ${callout('dim', '', `<p>${badge('[3 × 4] · [4 × 8] + [1 × 8] = [3 × 8]')} then ReLU, then ${badge('[3 × 8] · [8 × 4] + [1 × 4] = [3 × 4]')}</p>`)}`;
  mulExplorer($('.p-1', h), { L: c.x.v, Rm: P[t + '.W1'], b: P[t + '.b1'], C: c.z.v, nL: R`\b{X}`, nR: R`\b{W}_1`, nb: R`\b{b}_1`, nC: R`\b{Z}`, rows: toks, sym: ['x', 'w', 'z', 'b'] });
  explorer($('.p-2', h), { badge: 'max(0, z) on every cell', mats: [{ A: c.z.v, name: R`\b{Z}`, rows: toks, hl: () => 'cell', cls: x => (x <= 0 ? 'dead' : ''), dp: 3 }, { A: c.a.v, name: R`\operatorname{ReLU}(\b{Z})`, rows: toks, cls: x => (x === 0 ? 'dead' : ''), dp: 3 }], ops: [R`\rightarrow`], expand: (i, j) => R`\max(0,\; ${num(c.z.v[i][j], 3)}) = \boxed{${num(c.a.v[i][j], 3)}}` });
  mulExplorer($('.p-3', h), { L: c.a.v, Rm: P[t + '.W2'], b: P[t + '.b2'], C: c.out.v, nL: R`\operatorname{ReLU}(\b{Z})`, nR: R`\b{W}_2`, nb: R`\b{b}_2`, nC: R`\operatorname{FFN}(\b{X})`, rows: toks, sym: ['a', 'w', 'f', 'b'] });
}
/* ---------- head: linear, softmax, probabilities ---------- */
function panLin(h) {
  h.innerHTML = `<h3>Linear: a score for every word in the vocabulary</h3><p>${M('The decoder hands over one row of 4 numbers per position. Each of the 8 columns of $\\b{W}_{\\text{vocab}}$ belongs to one vocabulary token, and the dot product says how well the row fits that token. These raw scores are called <em>logits</em>.')}</p>
  ${eq('4.13', R`\b{Z} = \b{H}_{\text{dec}}\,\b{W}_{\text{vocab}} + \b{b}_{\text{vocab}}`, [[R`\b{H}_{\text{dec}} \in \mathbb{R}^{T_{\text{dec}} \times 4}`, 'decoder output'], [R`\b{W}_{\text{vocab}} \in \mathbb{R}^{4 \times 8}`, 'learned, one column per token'], [R`\b{Z} \in \mathbb{R}^{T_{\text{dec}} \times 8}`, 'one row of logits per position']])}<div class="p-ex"></div>`;
  mulExplorer($('.p-ex', h), { L: TF.c.H.v, Rm: TF.P.Wvocab, b: TF.P.bvocab, C: TF.c.z.v, nL: R`\b{H}_{\text{dec}}`, nR: R`\b{W}_{\text{vocab}}`, nb: R`\b{b}_{\text{vocab}}`, nC: R`\b{Z}`, rows: TGT, outCols: Toy.VOCAB, start: [0, 6], sym: ['h', 'w', 'z', 'b'] });
}
function tempProbs(z, tau, k) { const cut = [...z].sort((a, b) => b - a)[k - 1], m = z.map(x => (x >= cut ? x / tau : -Infinity)); return Toy.raw.softmax([m])[0]; }
const knobs = p => `${slider(p + '-tau', 'Temperature $\\tau$', 0.1, 4, 0.05, TF.tau, 'temperature')}${slider(p + '-k', 'Top-K', 1, 8, 1, TF.topk, 'top K')}`;
function bindKnobs(p, f) { const g = () => { TF.tau = +$(`#${p}-tau`).value; TF.topk = +$(`#${p}-k`).value; setOut(p + '-tau', TF.tau.toFixed(2)); setOut(p + '-k', TF.topk); f(); };['-tau', '-k'].forEach(s => $('#' + p + s).addEventListener('input', g)); g(); }
function panSoft(h) {
  h.innerHTML = `<h3>Softmax: from scores to probabilities</h3><p>${M('The same function as in attention, now across the vocabulary. Dividing by a temperature $\\tau$ first sharpens the choice ($\\tau < 1$) or flattens it ($\\tau > 1$). Training uses $\\tau = 1$.')}</p>
  ${eq('4.14', R`P(\text{token}_k) = \frac{e^{z_k/\tau}}{\sum_{j=1}^{V} e^{z_j/\tau}}`, [['z_k', 'logit of token $k$, from Eq.(4.13)'], [R`\tau`, 'temperature, chosen by the user at inference'], ['V = 8', 'vocabulary size']])}
  <div class="bar"><b>Position</b>${seg('t-pos', TGT.map((t, i) => [i, 'after ' + esc(t)]), TF.pos, 'position')}</div><div class="p-pred"></div><div class="p-kn">${knobs('ts')}</div><div class="p-bars"></div><div class="p-math"></div>`;
  ask(h, 'tau', { q: 'You raise the temperature from 1 to 4. What happens to the probabilities?', opts: ['The favourite gets even more', 'They move closer together, so surprising tokens become more likely', 'They are all divided by 4 and no longer add up to 1'], ans: 1, why: 'Dividing the logits by 4 shrinks the gaps between them, and softmax only sees gaps. The sum stays 1. High temperature reads as creative, low as cautious.' });
  bindKnobs('ts', () => {
    const z = TF.c.z.v[TF.pos], p = tempProbs(z, TF.tau, TF.topk), k = p.indexOf(Math.max(...p)), kept = p.map((x, i) => i).filter(i => p[i] > 0);
    $('.p-bars', h).innerHTML = barsHtml(Toy.VOCAB, p, i => i === LAB[TF.pos]) + `<p class="small">The coloured bar is the correct next token.${TF.topk < 8 ? ` Top-K kept the ${TF.topk} largest logits and removed the rest before softmax.` : ''}</p>`;
    $('.p-math', h).innerHTML = fullMat(aligned([R`P(\text{${Toy.VOCAB[k].replace(/[<>]/g, '')}}) &= \frac{e^{${num(z[k], 3)}/${num(TF.tau)}}}{${kept.slice(0, 4).map(i => `e^{${num(z[i], 3)}/${num(TF.tau)}}`).join(' + ')}${kept.length > 4 ? R` + \cdots` : ''}}`, R`&= \frac{${num(Math.exp(z[k] / TF.tau), 3)}}{${num(kept.reduce((s, i) => s + Math.exp(z[i] / TF.tau), 0), 3)}} = \boxed{${num(p[k], 3)}}`]))
      + full('Show full derivation: all eight exponentials', `<div class="scroll"><table class="t"><thead><tr><th>Token</th><th class="n">$z_k$</th><th class="n">$z_k/\\tau$</th><th class="n">$e^{z_k/\\tau}$</th><th class="n">$P$</th></tr></thead><tbody>${z.map((x, i) => `<tr><td>${esc(Toy.VOCAB[i])}</td><td class="n">${plain(x, 3)}</td><td class="n">${p[i] ? plain(x / TF.tau, 3) : 'removed'}</td><td class="n">${p[i] ? plain(Math.exp(x / TF.tau), 3) : '0'}</td><td class="n">${p[i].toFixed(3)}</td></tr>`).join('')}</tbody></table></div>`);
  });
  onSeg(h, 't-pos', v => { TF.pos = +v; TF.redraw(); });
}
const GEN = { src: 0, inp: [1], log: [], how: 'greedy', done: false };
function panProb(h) {
  const S3 = Toy.PAIRS.map(p => p.src.map(i => Toy.VOCAB[i]).join(' '));
  h.innerHTML = `<h3>Output Probabilities: training against inference</h3>
  <div class="cols"><div><h4>Training: teacher forcing, in parallel</h4><p>The whole correct French sentence goes in at once, shifted by one. All three rows are predicted in a single pass, and each is compared with the truth.</p>${LAB.map((k, t) => `<p class="small">Row ${t + 1}, after ${esc(TGT[t])}: ${M(`$P(\\text{${Toy.VOCAB[k].replace(/[<>]/g, '')}}) = ${num(TF.c.P[t][k], 3)}$`)}</p>`).join('')}</div>
  <div><h4>Inference: one token at a time</h4><p>There is no French sentence yet. The model starts from &lt;BOS&gt;, predicts one token, appends it to its own input and runs again, until it produces &lt;EOS&gt;.</p></div></div>
  <div class="lab"><div class="bar"><b>English</b>${seg('g-src', S3.map((s, i) => [i, s]), GEN.src, 'source sentence')}</div><div class="bar"><b>Choose by</b>${seg('g-how', [['greedy', 'Highest probability'], ['sample', 'Rolling the dice']], GEN.how, 'decoding')}</div>${knobs('tg')}
  <div class="bar">${btn('gen', 'Generate next token', 'go')}${btn('greset', 'Reset', 'quiet')}</div><div class="g-out" role="status"></div></div>`;
  const show = () => {
    const c = Toy.forward(TF.P, Toy.PAIRS[GEN.src].src, GEN.inp, { zeroPE: TF.zeroPE, noMask: TF.cheat }), z = c.z.v[GEN.inp.length - 1], p = tempProbs(z, TF.tau, TF.topk);
    $('.g-out', h).innerHTML = `<p>Decoder input: ${GEN.inp.map((i, k) => `<span class="tok${k === GEN.inp.length - 1 ? ' now' : ''}">${esc(Toy.VOCAB[i])}</span>`).join('')}</p>${GEN.done ? `<p><b>Finished:</b> ${GEN.inp.slice(1).map(i => esc(Toy.VOCAB[i])).join(' ') || '(nothing)'}</p>` : `<p>Only the last row matters now. Probabilities for the next token:</p>${barsHtml(Toy.VOCAB, p, i => p[i] === Math.max(...p))}`}${GEN.log.length ? `<ol>${GEN.log.map(l => `<li>chose <b>${esc(Toy.VOCAB[l.k])}</b> with probability ${l.p.toFixed(3)}${l.k === 2 ? ', so stop' : ', append it and run the decoder again'}</li>`).join('')}</ol>` : ''}`;
    $('[data-act=gen]', h).disabled = GEN.done; return p;
  };
  const reset = () => { GEN.inp = [1]; GEN.log = []; GEN.done = false; show(); };
  onAct(h, { greset: reset, gen: () => { const p = show(); let k = p.indexOf(Math.max(...p)); if (GEN.how === 'sample') { let r = Math.random(); k = p.findIndex(x => (r -= x) < 0); if (k < 0) k = p.indexOf(Math.max(...p)); } GEN.log.push({ k, p: p[k] }); if (k === 2) GEN.done = true; else GEN.inp.push(k); if (GEN.inp.length > 6) GEN.done = true; show(); } });
  onSeg(h, 'g-src', v => { GEN.src = +v; reset(); }); onSeg(h, 'g-how', v => { GEN.how = v; }); bindKnobs('tg', show);
}
function panIn(h, side) {
  const e = side === 'e', t = e ? SRC : TGT, ids = e ? [3, 4, 5] : [1, 6, 7];
  h.innerHTML = `<h3>${e ? 'Inputs' : 'Outputs, shifted right'}</h3><p>${e ? 'The English sentence, cut into tokens and replaced by ID numbers.' : 'The French sentence the decoder has produced so far. In training it is the correct sentence, moved one place to the right, with &lt;BOS&gt; filling the gap. That way the row for position 2 contains word 1, and its job is to predict word 2.'}</p>
  <p>${t.map((x, i) => `<span class="tok">${esc(x)}<small>ID ${ids[i]}</small></span>`).join('')}</p>${fullMat(R`\text{ids} = \left[\,${ids.join(R`,\; `)}\,\right], \qquad T_{\text{${e ? 'enc' : 'dec'}}} = 3`)}<p>${M('How raw text becomes these IDs is shown under "Its data", above the figure.')}</p>${btn('todata', 'See its data')}`;
  onAct(h, { todata: () => TF.mode('data') });
}
function panStack(h) {
  h.innerHTML = `<h3>N×: the same block, stacked</h3><p>${M('Input and output of a grey block have the same shape, $[3 \\times 4]$ here. So the output of one can be the input of the next. Our toy runs $N = 1$ so that you can follow every number. The original paper stacks $N = 6$ encoder blocks and 6 decoder blocks, each with its own weights.')}</p>
  <div class="scroll"><table class="t"><thead><tr><th></th><th class="n">This toy</th><th class="n">Vaswani et al., 2017</th></tr></thead><tbody>${[['N', 1, 6], [R`d_{\text{model}}`, 4, 512], ['h', 2, 8], ['d_k = d_v', 2, 64], [R`d_{\text{ff}}`, 8, '2,048'], ['V', 8, 'about 37,000']].map(r => `<tr><td>${tex(r[0])}</td><td class="n">${r[1]}</td><td class="n">${r[2]}</td></tr>`).join('')}</tbody></table></div><p>Every encoder block refines the previous one. The final encoder output goes to the cross-attention of <em>every</em> decoder block.</p>`;
}
const PANELS = {
  'e-in': h => panIn(h, 'e'), 'd-in': h => panIn(h, 'd'), 'e-emb': h => panEmb(h, 'e'), 'd-emb': h => panEmb(h, 'd'), 'e-pe': h => panPE(h, 'e'), 'd-pe': h => panPE(h, 'd'),
  'e-mha': h => panAtt(h, 'enc'), 'd-mmha': h => panAtt(h, 'dec'), 'd-xmha': h => panAtt(h, 'x'), 'e-ff': h => panFF(h, 'e'), 'd-ff': h => panFF(h, 'd'),
  linear: panLin, softmax: panSoft, probs: panProb, stack: panStack
};
Object.keys(ANS).forEach(k => { PANELS[k] = h => panAN(h, k); });
const ORDER = ['e-in', 'e-emb', 'e-pe', 'e-mha', 'e-an1', 'e-ff', 'e-an2', 'd-in', 'd-emb', 'd-pe', 'd-mmha', 'd-an1', 'd-xmha', 'd-an2', 'd-ff', 'd-an3', 'linear', 'softmax', 'probs'];
