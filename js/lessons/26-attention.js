{
  const soft = z => { const m = Math.max(...z), e = z.map(v => Math.exp(v - m)), t = e.reduce((a, v) => a + v, 0); return e.map(v => v / t); }, dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0), Kt = 'var(--K-t)', RO = 'var(--c)';
  /* the lens: hand-made vectors with four readable features, and real attention on top of them */
  const w = (t, k, q, v) => ({ t, k, q: q || k, v });
  const LENS = {
    big: { n: '"too big"', f: ['can be too big to fit', 'can be too small to hold', 'action', 'glue word'], s: 'it', vals: ['trophy', 'suitcase'], note: 'The trophy has to go in, so only the trophy can be too big.', w: [w('The', [0, 0, 0, 1]), w('trophy', [3, 0, 0, 0], null, [1, 0]), w("didn't", [0, 0, 1, .5]), w('fit', [.4, .4, 2, 0]), w('in', [0, 0, .3, 1]), w('the', [0, 0, 0, 1]), w('suitcase', [0, 3, 0, 0], null, [0, 1]), w('because', [0, 0, 0, 1.4]), w('it', [.3, .3, 0, .5], [3, .2, 0, 0]), w('was', [0, 0, .6, .6]), w('too', [.2, .2, 0, .8]), w('big', [.8, 0, 0, 0], [2, 0, 0, 0])] },
    small: { n: '"too small"', f: ['can be too big to fit', 'can be too small to hold', 'action', 'glue word'], s: 'it', vals: ['trophy', 'suitcase'], note: 'One word changed at the end of the sentence, and "it" now points at the suitcase.', w: [] },
    check: { n: 'bank, with a check', f: ['money', 'water', 'action', 'glue word'], s: 'bank', vals: ['money', 'water'], note: '"Deposit" and "check" pull the meaning of "bank" towards money.', w: [w('deposit', [2.6, 0, 1, 0], null, [1, 0]), w('a', [0, 0, 0, 1]), w('check', [2.4, 0, 0, 0], null, [1, 0]), w('at', [0, 0, 0, 1]), w('the', [0, 0, 0, 1]), w('bank', [.7, .7, 0, 0], [2, 2, 0, 0], [.5, .5])] },
    river: { n: 'bank, by a river', f: ['money', 'water', 'action', 'glue word'], s: 'bank', vals: ['money', 'water'], note: 'The same word with the same vector. Only its neighbours changed, and now it means land beside water.', w: [w('sit', [0, .3, 1.5, 0], null, [0, .2]), w('by', [0, 0, 0, 1]), w('the', [0, 0, 0, 1]), w('river', [0, 2.8, 0, 0], null, [0, 1]), w('bank', [.7, .7, 0, 0], [2, 2, 0, 0], [.5, .5])] }
  };
  LENS.small.w = LENS.big.w.map(x => ({ ...x })); LENS.small.w[8] = w('it', [.3, .3, 0, .5], [.2, 3, 0, 0]); LENS.small.w[11] = w('small', [0, .8, 0, 0], [0, 2, 0, 0]);
  const S = { lens: 'big', at: 8, open: false, head: 0, mask: 0, row: 6 };
  const lensNow = () => { const W = LENS[S.lens].w, sc = W.map(x => dot(W[S.at].q, x.k)), z = sc.map(v => v / 2); return { L: LENS[S.lens], W, sc, z, a: soft(z) }; };
  function lensDraw(focus) {
    const { L, W, sc, z, a } = lensNow(), at = S.at, wd = W.map(q => q.t.length * 9.4 + 18), gap = 7, tot = wd.reduce((x, y) => x + y, 0) + gap * (W.length - 1), VW = Math.max(560, tot + 8); let p = (VW - tot) / 2; const x = wd.map(v => { const c = p + v / 2; p += v + gap; return c; }), top = a.indexOf(Math.max(...a));
    const arcs = a.map((v, i) => { if (i === at) return ''; const h = 44 + Math.abs(x[i] - x[at]) * .32; return `<path d="M${x[at]} 236C${x[at]} ${236 - h} ${x[i]} ${236 - h} ${x[i]} 236" fill="none" stroke="${RO}" stroke-width="${(v * 13).toFixed(1)}" opacity="${(.15 + v * .85).toFixed(2)}"/>`; }).join('');
    const up = Math.max(...x.map(v => 44 + Math.abs(v - x[at]) * .32)) * .75 + 14;
    $('#l26-lens').innerHTML = `<svg class="lens" viewBox="0 ${(236 - up).toFixed(0)} ${VW.toFixed(0)} ${(66 + up).toFixed(0)}" role="group" aria-label="Attention from the word ${esc(W[at].t)}">${arcs}${W.map((q, i) => `<g data-w="${i}" tabindex="0" role="button" aria-pressed="${i === at}" aria-label="Look from ${esc(q.t)}, weight ${a[i].toFixed(2)}"><rect x="${x[i] - wd[i] / 2}" y="240" width="${wd[i]}" height="34" rx="6" fill="${i === at ? COL.ink : `color-mix(in srgb,${RO} ${(a[i] * 45).toFixed(0)}%,${COL.paper})`}" stroke="${COL.edge}"/><text x="${x[i]}" y="263" font-size="17" text-anchor="middle" fill="${i === at ? 'var(--paper)' : COL.ink}">${esc(q.t)}</text><text x="${x[i]}" y="294" font-size="14" text-anchor="middle" fill="${COL.soft}">${a[i].toFixed(2)}</text></g>`).join('')}</svg>
<ol class="alist">${W.map((q, i) => `<li><button type="button" data-w="${i}" aria-pressed="${i === at}"><b>${esc(q.t)}</b><i style="width:${(a[i] * 100).toFixed(1)}%"></i><span>${a[i].toFixed(2)}</span></button></li>`).join('')}</ol>`;
    const v = L.vals.map((_, d) => W.reduce((t, q, i) => t + a[i] * (q.v ? q.v[d] : 0), 0)), tt = v[0] + v[1] || 1;
    $('#l26-mix').innerHTML = `<p>${L.note}</p>${at === W.findIndex(q => q.t === L.s) ? `<p class="cap">What "${L.s}" has absorbed</p>${barsHtml(L.vals, v.map(q => q / tt), i => v[i] === Math.max(...v))}` : `<p class="small">You are looking from "${esc(W[at].t)}". Click "${L.s}" to go back.</p>`}`;
    $('#l26-ar').innerHTML = M(R`<p class="small">"${esc(W[at].t)}" asks, "${esc(W[top].t)}" answers best. Features: ${L.f.join(', ')}. So $d_k=4$ and $\sqrt{d_k}=2$.</p>` + al(R`\cQ{\b{q}}\cdot\cK{\b{k}} &= ${W[at].q.map((q, d) => R`\cQ{${num(q, 1)}}\cdot\cK{${num(W[top].k[d], 1)}}`).join('+')} = ${num(sc[top])}`, R`s=\frac{\cQ{\b{q}}\cdot\cK{\b{k}}}{\sqrt{4}} &= ${num(z[top])}`, R`\alpha = \frac{e^{${num(z[top])}}}{\sum_j e^{s_j}} &= \frac{${num(Math.exp(z[top]))}}{${num(z.reduce((t, q) => t + Math.exp(q), 0))}} = \boxed{${num(a[top])}}`));
    if (focus != null) { const t = $$(`[data-w="${focus}"]`, $('#l26-lens')).find(e => e.getBoundingClientRect().width); if (t) t.focus(); }
  }

  /* drag the arrows: one question, four labels */
  const D0 = () => [[1.8, 1.2], [2.4, .6], [.4, 2.2], [-1.8, 1.0], [-1, -1.6]], DN = ['question', 'river', 'bank', 'the', 'money']; let D = D0(), T_ = 1;
  const PD = Plot({ w: 460, h: 440, x: [-3, 3], y: [-3, 3], nx: 6, ny: 6, xl: 'Feature 1', yl: 'Feature 2', L: 46 });
  const arrow = (v, c, i, t) => { const x = PD.X(v[0]), y = PD.Y(v[1]), k = Math.atan2(y - PD.Y(0), x - PD.X(0)), h = s => `${(x - 12 * Math.cos(k + s)).toFixed(1)} ${(y - 12 * Math.sin(k + s)).toFixed(1)}`; return `<path d="M${PD.X(0)} ${PD.Y(0)}L${x} ${y}M${h(.45)}L${x} ${y}L${h(-.45)}" fill="none" stroke="${c}" stroke-width="2.6"/><text x="${x + 10 * Math.cos(k)}" y="${y + 16 * Math.sin(k) + 5}" text-anchor="${Math.cos(k) > .2 ? 'start' : Math.cos(k) < -.2 ? 'end' : 'middle'}" style="fill:${c === 'var(--Q-t)' ? c : Kt}">${t}</text><circle data-p="${i}" cx="${x}" cy="${y}" r="17" fill="transparent"/>`; };
  function dragDraw() {
    const [q, ...ks] = D, s = ks.map(k => dot(q, k)), a = soft(s.map(v => v * T_ / Math.SQRT2)); $('#l26-pl').innerHTML = PD.draw('', ks.map((k, i) => arrow(k, 'var(--K-t)', i + 1, DN[i + 1])).join('') + arrow(q, 'var(--Q-t)', 0, 'question'));
    $('#l26-dt').innerHTML = `<table class="t tight"><thead><tr><th scope="col">Label</th><th scope="col">${tex(R`\cQ{\b{q}}\cdot\cK{\b{k}}`)}</th><th scope="col">weight</th><th scope="col" class="w-bar"></th></tr></thead><tbody>${ks.map((_, i) => `<tr><th scope="row">${DN[i + 1]}</th><td>${plain(s[i])}</td><td>${a[i].toFixed(2)}</td><td><i class="mini" style="width:${(a[i] * 100).toFixed(0)}%"></i></td></tr>`).join('')}</tbody></table>`;
  }

  /* the root of d: random questions and labels, eight words, many draws */
  function rootDraw() {
    const d = 2 ** val('l26-d'), r = ML.rng(11), n = 8, big = [0, 0], sl = [0, 0]; let first = null, ss = 0, cnt = 0; const N = 120;
    for (let t = 0; t < N; t++) { const q = Array.from({ length: d }, () => ML.gauss(r)), s = Array.from({ length: n }, () => { let v = 0; for (let i = 0; i < d; i++) v += q[i] * ML.gauss(r); return v; }); s.forEach(v => { ss += v * v; cnt++; }); [1, 1 / Math.sqrt(d)].forEach((k, j) => { const p = soft(s.map(v => v * k)), m = Math.max(...p); big[j] += m / N; sl[j] += m * (1 - m) / N; if (!t) (first = first || [])[j] = p; }); }
    const col = (p, x0, c, t) => `<text x="${x0}" y="24" class="axl">${t}</text>${p.map((v, i) => `<rect x="${x0 + i * 29}" y="${(230 - v * 185).toFixed(1)}" width="22" height="${Math.max(1, v * 185).toFixed(1)}" fill="${c}"/><text x="${x0 + i * 29 + 11}" y="248" text-anchor="middle">${i + 1}</text>`).join('')}<path d="M${x0 - 4} 230.5h236" stroke="${COL.edge}"/>`;
    $('#l26-root').innerHTML = col(first[0], 14, COL.zero, 'Softmax of the raw scores') + col(first[1], 292, COL.accent, 'After dividing by √d') + `<text x="260" y="278" text-anchor="middle" class="axl">Word looked at</text>`;
    $('#l26-dv').innerHTML = tex(R`d_k=${d},\;\sqrt{d_k}=${num(Math.sqrt(d), 1)}`); $('#l26-rt').innerHTML = `<table class="t tight"><thead><tr><th scope="col">Average of ${N} draws</th><th scope="col">raw</th><th scope="col">divided</th></tr></thead><tbody>${[['Typical size of a score', num(Math.sqrt(ss / cnt), 1), num(Math.sqrt(ss / cnt / d), 1)], ['Weight of the winner', big[0].toFixed(2), big[1].toFixed(2)], ['Slope of the winner', sl[0].toFixed(3), sl[1].toFixed(3)]].map(r_ => `<tr><th scope="row">${r_[0]}</th><td>${r_[1]}</td><td><b>${r_[2]}</b></td></tr>`).join('')}</tbody></table>`;
  }

  /* three heads with different habits, on one sentence */
  const HW = ['The', 'tired', 'cat', 'slept', 'because', 'it', 'was', 'hungry'], hot = i => HW.map((_, k) => (k === i ? 4 : 0));
  /* features for heads 2 and 3: [is a thing, describes, does, glue] */
  const HEADS = [
    { n: 'The word before', d: 'Every word looks one step back. The first word has nobody, so it looks at itself.', K: HW.map((_, i) => hot(i)), Q: HW.map((_, i) => hot(Math.max(0, i - 1))) },
    { n: 'Who is it about?', d: 'Pronouns and verbs look for the thing they belong to.', K: [[0, 0, 0, 2], [0, 1, 0, 0], [3.4, 0, 0, 0], [0, 0, 1, 0], [0, 0, 0, 2], [1, 0, 0, 0], [0, 0, 1, 0], [0, 1, 0, 0]], Q: [[0, 0, 0, 1], [1, 0, 0, 0], [3, 0, 0, 0], [3, 0, 0, 0], [0, 0, 0, 1], [3, 0, 0, 0], [3, 0, 0, 0], [3, 0, 0, 0]] },
    { n: 'What is it like?', d: 'Things look for the words that describe them.', K: [[0, 0, 0, 2], [0, 3, 0, 0], [1, 0, 0, 0], [0, 0, 1, 0], [0, 0, 0, 2], [1, 0, 0, 0], [0, 0, 1, 0], [0, 3, 0, 0]], Q: [[0, 0, 0, 1], [0, 1, 0, 0], [0, 3, 0, 0], [0, 1, 1, 0], [0, 0, 0, 1], [0, 3, 0, 0], [0, 2, 0, 0], [0, 1, 0, 0]] }
  ];
  const headA = (h, mask) => { const { Q, K } = HEADS[h], r = Math.sqrt(Q[0].length); return Q.map((q, i) => { const s = K.map((k, j) => (mask && j > i ? -Infinity : dot(q, k) / r)), m = Math.max(...s), e = s.map(v => Math.exp(v - m)), t = e.reduce((a, b) => a + b, 0); return e.map(v => v / t); }); };
  function headDraw(focus) {
    const A = headA(S.head, S.mask), c = 44, x0 = 84, y0 = 74; let s = `<text x="${x0 + 4 * c}" y="14" class="axl" text-anchor="middle">looks at</text>`;
    HW.forEach((t, i) => { s += `<text x="${x0 + i * c + c / 2}" y="${y0 - 8}" transform="rotate(-38 ${x0 + i * c + c / 2} ${y0 - 8})">${t}</text><text x="${x0 - 8}" y="${y0 + i * c + 27}" text-anchor="end" ${i === S.row ? 'font-weight="600"' : ''}>${t}</text>`; });
    A.forEach((r, i) => { s += `<g data-r="${i}" tabindex="0" role="button" aria-pressed="${i === S.row}" aria-label="${HW[i]} looks mostly at ${HW[r.indexOf(Math.max(...r))]}">${r.map((v, j) => { const cut = S.mask && j > i; return `<rect x="${x0 + j * c}" y="${y0 + i * c}" width="${c - 2}" height="${c - 2}" fill="${cut ? 'none' : `color-mix(in srgb,${RO} ${(v * 96).toFixed(0)}%,${COL.paper})`}" stroke="${COL.edge}" ${cut ? 'stroke-dasharray="2 3"' : ''}/>${cut ? '' : `<text x="${x0 + j * c + c / 2 - 1}" y="${y0 + i * c + 27}" text-anchor="middle" style="fill:${v > .85 ? 'var(--paper)' : COL.ink}">${v.toFixed(2).replace(/^0/, '')}</text>`}`; }).join('')}<rect x="${x0 - 1}" y="${y0 + i * c - 1}" width="${8 * c}" height="${c}" fill="transparent" ${i === S.row ? `stroke="${COL.ink}" stroke-width="2"` : ''}/></g>`; });
    $('#l26-heat').innerHTML = s; if (focus != null) $(`[data-r="${focus}"]`, $('#l26-heat')).focus();
    const all = HEADS.map((_, h) => headA(h, S.mask)[S.row]); $('#l26-hs').innerHTML = `<p>${HEADS[S.head].d}</p><p class="cap">"${HW[S.row]}" looks mostly at</p>${table(['Head', 'Word', 'Weight'], all.map((r, h) => { const k = r.indexOf(Math.max(...r)); return [HEADS[h].n, `<b>${HW[k]}</b>`, r[k].toFixed(2)]; }), 'tight')}`;
  }

  /* by hand */
  const HQ = [1, 0, 1, 0], HK = [[2, 1, 2, 0], [1, 1, 1, 1], [0, 1, 0, 2]], HV = [[4, 0], [1, 1], [0, 0]], HN = ['river', 'bank', 'the'], hs = HK.map(k => dot(HQ, k)), ha = soft(hs.map(v => v / 2)), ho = [0, 1].map(d => ha.reduce((s, a, i) => s + a * HV[i][d], 0));

  lesson('attention', {
    lede: 'One idea turned language models from clumsy to capable: let every word look at every other word, and let the words themselves decide who matters.', needs: ['data-maths', 'mlp'],
    why: { h: 'What does "it" mean?', html: `
<p>Read these two sentences.</p><blockquote><p>The trophy didn't fit in the suitcase because it was too <b>big</b>.</p><p>The trophy didn't fit in the suitcase because it was too <b>small</b>.</p></blockquote>
<p>In the first, "it" is the trophy. In the second, the suitcase. You switched without noticing. For a computer this is hard: the word "it" is the same in both, and the clue stands three words later.</p>
<p>Networks before 2017 read one word at a time and kept a memory. Each new word pushed the older ones out a little. Move the slider to see how much of a word is left if every step keeps 80%.</p>
${lab('l26f', '<div id="l26-fade"></div>', `${slider('l26-n', 'Words in between', 1, 40, 1, 12, 'words in between')}<div id="l26-ft"></div>`)}
${guessBox('How would you let "it" find the trophy, however far away it is?', ['Give the network a longer memory', 'Let "it" look at all words directly and pick', 'Write grammar rules for pronouns'], 1, 'Skip the queue. If every word can look straight at every other word, distance stops mattering. What remains is to decide whom to listen to, and that can be learned.')}` },
    build: { h: 'Ask, match, listen', html: R`
<p>Think of a noisy room. You have a question, and everybody wears a badge saying what they know about. You scan the badges, and then listen mostly to the people whose badge fits your question. Attention does this for every word at the same time.</p>
<h3>Three vectors for every word</h3>
<ul class="plain"><li><span class="cQ"><b>Query</b></span>: what this word is looking for. For "it": <em>some thing that could be too big</em>.</li><li><span class="cK"><b>Key</b></span>: the badge. What this word offers. For "trophy": <em>a thing, and it could be too big</em>.</li><li><span class="cV"><b>Value</b></span>: what the word says when somebody listens to it.</li></ul>
<p>All three are made from the word's own vector $\b{x}$ by three tables of learned weights: $\cQ{\b{q}}=\b{x}\cQ{\b{W}^Q}$, $\cK{\b{k}}=\b{x}\cK{\b{W}^K}$, $\cV{\b{v}}=\b{x}\cV{\b{W}^V}$. Nobody tells the network what a query should mean. Training finds out what is useful to ask.</p>
<h3>Four small steps</h3>
<ol><li><b>Compare.</b> Take the dot product of my query with every key. As in lesson 3, it is large when two arrows point the same way.</li><li><b>Calm down.</b> Divide by $\sqrt{d_k}$, where $d_k$ is the length of the vectors. The lab below shows what goes wrong without it.</li><li><b>Share out.</b> Softmax turns the scores into weights that add up to 1.</li><li><b>Listen.</b> Add up all values, each times its weight. That sum is the word's new vector.</li></ol>
<p>For all words at once, stack the vectors as rows, one row per word:</p>
$$\operatorname{Attention}(\cQ{\b{Q}},\cK{\b{K}},\cV{\b{V}})=\operatorname{softmax}\!\left(\frac{\cQ{\b{Q}}\cK{\b{K}}^{\top}}{\sqrt{d_k}}\right)\cV{\b{V}}$$
<p>After one round, "bank" is no longer just "bank". It is "bank, the one next to a river".</p>
${note('It is called <b>self</b>-attention when the queries, keys and values all come from the same text. In translation, the queries can come from one text and the keys from another. That is cross-attention.')}
<h3>Several heads</h3>
<p>One question per word is not much. "It" may want to know what it refers to <em>and</em> what is being said about it. So run several attentions side by side, each with its own three weight tables. These are the <b>heads</b>. Each head works with shorter vectors: with 512 numbers per word and 8 heads, each head gets 64. The answers are put side by side again and mixed by one more table.</p>
<h3>Looking only backwards</h3>
<p>A model like GPT learns by guessing the next word. It must not peek at the answer. So before the softmax, every score that points to a later word is set to $-\infty$, which gives a weight of exactly 0. This is the <b>causal mask</b>.</p>` },
    lab: { h: 'See where words look', html: `<h3 class="first">The lens</h3><p>Click a word to see where it looks. Thicker lines are larger weights. Then change one word of the sentence and watch "it" move.</p>
${lab('l26', '<div id="l26-lens"></div>', `${field('Sentence', seg('l26s', Object.entries(LENS).map(([k, l]) => [k, l.n]), 'big', 'sentence'))}<div id="l26-mix"></div><details id="l26-det"><summary>Show the arithmetic</summary><div id="l26-ar"></div></details>`, ['In the two bank sentences, the word "bank" starts with exactly the same vector.', 'Glue words such as "the" have weak badges. Hardly anybody listens to them.', 'The arithmetic is real. The vectors are made by hand with four readable features, so you can see why it works. In a trained model they are learned and have hundreds of numbers.'], 'widefig')}
<h3>Drag the question</h3><p>One blue query, four orange keys. Drag any arrow by its tip.</p>
${lab('l26d', svgBox('l26-pl', 'A query arrow and four key arrows', 460, 440), `<div id="l26-dt"></div>${slider('l26-t', 'Length of the question', .2, 3, .1, 1, 'scale of the query')}${bar(btn('reset', 'Reset', 'quiet'))}`, ['Point the question at "money": its weight climbs and all others must shrink, because they share a total of 1.', 'A longer question gives sharper answers. A very short one listens to everybody equally.', 'A key can win by being long, not only by pointing the right way. It is a dot product, not a cosine.'])}
<h3>Why divide by the root?</h3><p>Random queries and keys, eight words to look at. Make the vectors longer.</p>
${lab('l26r', svgBox('l26-root', 'Softmax weights with and without dividing by the root of d', 540, 288), `${slider('l26-d', 'Vector length', 0, 9, 1, 6, 'vector length as a power of two')}<div id="l26-dv"></div><div id="l26-rt"></div>`, ['Without the division, longer vectors give larger scores, and softmax puts nearly everything on one word.', 'Then the slope is close to 0, and that head stops learning. With the division nothing changes as the vectors grow.'])}
<h3>Different heads, different habits</h3><p>Each row is one word and shows where it looks. Click a row to compare the heads.</p>
${lab('l26h', svgBox('l26-heat', 'Attention weights, one row per word', 470, 430), `${field('Head', seg('l26hd', HEADS.map((h, i) => [i, h.n]), 0, 'head'))}${field('May look', seg('l26mk', [[0, 'Everywhere'], [1, 'Only back']], 0, 'mask'))}<div id="l26-hs"></div>`, ['Every row adds up to 1.', 'Choose "What is it like?" and look at "it". With "Only back" the word "hungry" is out of reach, so "it" has to make do with "tired".', 'These three heads were set by hand. Heads found by training are often messier, but looking one word back, and linking pronouns to nouns, have both been found in real models.'])}` },
    hand: { h: '"Bank" looks around', html: R`<p>Three words, "the river bank", and we follow the query of "bank". Vectors have $d_k=4$ numbers and values have 2: (water, money).</p>${hand('h26', [
      ['What we start with', al(R`\cQ{\b{q}_{\text{bank}}}&=(${HQ.join(',\\,')})`, ...HN.map((n, i) => R`\cK{\b{k}_{\text{${n}}}}&=(${HK[i].join(',\\,')})\qquad\cV{\b{v}_{\text{${n}}}}=(${HV[i].join(',\\,')})`))],
      ['Compare: one dot product per word', al(...HN.map((n, i) => R`\text{${n}}:\;&${HQ.map((q, d) => R`\cQ{${q}}\cdot\cK{${HK[i][d]}}`).join('+')}=${hs[i]}`))],
      ['Divide by the root', R`$$\frac{(${hs.join(',\\,')})}{\sqrt4}=(${hs.map(v => v / 2).join(',\\,')})$$`],
      ['Softmax', R`$$e^2=${num(Math.exp(2))},\quad e^1=${num(Math.E)},\quad e^0=1,\qquad\text{sum }${num(Math.exp(2) + Math.E + 1)}$$$$\cM{\alpha}=(${ha.map(v => num(v, 3)).join(',\\;')})$$<p>"Bank" listens mostly to "river", a little to itself.</p>`],
      ['Listen', R`$$${HV.map((v, i) => R`${num(ha[i], 3)}\,\cV{(${v.join(',\\,')})}`).join('+')}=\boxed{(${ho.map(v => num(v)).join(',\\;')})}$$<p>The new vector of "bank" is strong on water and weak on money. Next to "check" it would have come out the other way.</p>`]])}` },
    maths: { parts: [
      ['Why √d, and not d', R`<p>Let the numbers in $\cQ{\b{q}}$ and $\cK{\b{k}}$ be independent, with average 0 and variance 1. One product $q_ik_i$ has average 0 and variance</p>$$\mathbb E[q_i^2k_i^2]=\mathbb E[q_i^2]\,\mathbb E[k_i^2]=1$$<p>The dot product adds $d_k$ of them. Variances of independent parts add up:</p>$$\operatorname{Var}(\cQ{\b{q}}\cdot\cK{\b{k}})=d_k\quad\Rightarrow\quad\text{typical size }\sqrt{d_k}$$<p>Dividing by $\sqrt{d_k}$ brings the variance back to 1, whatever the length. Dividing by $d_k$ would shrink the scores towards 0, and every word would listen to everybody equally. $\square$</p>${needs('variance', 'variance of a sum')}`],
      ['Why a sharp softmax stops learning', R`<p>For $\alpha_i=\operatorname{softmax}(\b{s})_i$ the slopes are</p>$$\frac{\partial\alpha_i}{\partial s_i}=\alpha_i(1-\alpha_i),\qquad\frac{\partial\alpha_i}{\partial s_j}=-\alpha_i\alpha_j$$<p>If one weight is near 1, the others are near 0. Then every one of these products has a factor near 0, and hardly any blame gets through to $\cQ{\b{W}^Q}$ and $\cK{\b{W}^K}$.</p>${needs('softmax', 'softmax and its slope')}`],
      ['The shapes, for all words at once', R`<p>With $T$ words and $d$ numbers per word, $\b{X}$ is $T\times d$.</p>$$${aligned([R`\cQ{\b{Q}}=\b{X}\cQ{\b{W}^Q}&:\;[T\times d][d\times d_k]=[T\times d_k]`, R`\cQ{\b{Q}}\cK{\b{K}}^\top&:\;[T\times d_k][d_k\times T]=[T\times T]`, R`\cM{\b{A}}\cV{\b{V}}&:\;[T\times T][T\times d_v]=[T\times d_v]`])}$$<p>Row $i$, column $j$ of $\cQ{\b{Q}}\cK{\b{K}}^\top$ is the question of word $i$ times the label of word $j$. That table has $T^2$ cells, so a text twice as long costs four times the work. This is the main price of attention.</p>`],
      ['More heads, same number of weights', R`<p>One head of full width needs $\cQ{\b{W}^Q},\cK{\b{W}^K},\cV{\b{W}^V}$ of size $d\times d$: $3d^2$ weights. With $h$ heads of width $\frac dh$:</p>$$h\cdot3\cdot d\cdot\frac dh=3d^2$$<p>The same. For $d=512$ and $h=8$, that is ${(3 * 512 * 512).toLocaleString('en').replace(/,/g, '{,}')}, plus the mixing table $\b{W}^O$ with another $d^2$. More heads means more questions, asked in less detail.</p>$$\operatorname{MultiHead}(\b{X})=[\text{head}_1;\dots;\text{head}_h]\,\b{W}^O$$`],
      ['The mask gives exactly zero', R`<p>Add $-\infty$ to every score with $j>i$. In the softmax,</p>$$\alpha_{ij}=\frac{e^{s_{ij}-\infty}}{\sum_ke^{\dots}}=\frac{0}{\dots}=0$$<p>and the other weights still add up to 1, because the forbidden terms are missing from the sum below too. Setting the weights to 0 <em>after</em> the softmax would leave rows that add up to less than 1. $\square$</p>`],
      ['Attention alone does not see word order', R`<p>Shuffle the words with a permutation table $\b{P}$ (each row and column has a single 1). Then $\b{X}'=\b{P}\b{X}$, so $\cQ{\b{Q}}'=\b{P}\cQ{\b{Q}}$, and likewise for $\cK{\b{K}}$ and $\cV{\b{V}}$. Softmax works row by row, so shuffling rows and columns can be pulled out of it:</p>$$\operatorname{softmax}\!\left(\frac{\b{P}\cQ{\b{Q}}\cK{\b{K}}^\top\b{P}^\top}{\sqrt{d_k}}\right)\b{P}\cV{\b{V}}=\b{P}\cM{\b{A}}\underbrace{\b{P}^\top\b{P}}_{\b{I}}\cV{\b{V}}=\b{P}\cM{\b{A}}\cV{\b{V}}$$<p>The outputs are the same vectors, shuffled in the same way. "Dog bites man" and "man bites dog" would look alike. That is why the next lesson has to add positions. $\square$</p>`]] },
    code: { html: '<p>A task that cannot be solved without looking around: eight pairs of (letter, number), then one letter. Which number belonged to it? One attention head learns it from scratch.</p>', programs: [{ name: 'PyTorch', tabs: [
      ['Data', `import torch
from torch import nn

def make(n):                                   # n little puzzles
    letters = torch.rand(n, 26).argsort(1)[:, :8]    # 8 different letters
    numbers = torch.randint(0, 10, (n, 8))           # a number for each
    pick = torch.randint(0, 8, (n,))                 # ask about one of them
    rows = torch.arange(n)
    return letters, numbers, letters[rows, pick], numbers[rows, pick]

torch.manual_seed(0)
print(make(1))`, 'For example the letters 3, 17, 8, … with the numbers 5, 0, 9, … and the question "8?". The right answer is 9.'],
      ['Train', `class Attention(nn.Module):
    def __init__(self, d=32):
        super().__init__()
        self.letter, self.number = nn.Embedding(26, d), nn.Embedding(10, d)
        self.WQ, self.WK, self.WV = [nn.Linear(d, d, bias=False) for _ in range(3)]
        self.out = nn.Linear(d, 10)

    def forward(self, letters, numbers, asked):
        memory = self.letter(letters) + self.number(numbers)     # [n, 8, d]
        Q = self.WQ(self.letter(asked)).unsqueeze(1)             # [n, 1, d]
        K, V = self.WK(memory), self.WV(memory)                  # [n, 8, d]
        scores = Q @ K.transpose(1, 2) / K.shape[-1] ** 0.5      # [n, 1, 8]
        self.weights = scores.softmax(dim=-1)
        return self.out((self.weights @ V).squeeze(1))           # [n, 10]

net = Attention()
opt = torch.optim.Adam(net.parameters(), lr=0.003)
for step in range(1501):
    *puzzle, answer = make(256)
    loss = nn.functional.cross_entropy(net(*puzzle), answer)
    opt.zero_grad(); loss.backward(); opt.step()
    if step % 500 == 0: print(step, round(loss.item(), 3))`, 'The four lines in <code>forward</code> are the whole of attention. PyTorch also has them ready-made and faster: <code>nn.functional.scaled_dot_product_attention(Q, K, V)</code>.'],
      ['Use', `letters, numbers, asked, answer = make(1000)
guess = net(letters, numbers, asked).argmax(1)
print("right:", (guess == answer).float().mean().item())

net(letters[:1], numbers[:1], asked[:1])       # one puzzle, to look inside
print("asked for ", asked[0].item())
print("letters   ", letters[0].tolist())
print("weights   ", [round(w, 2) for w in net.weights[0, 0].tolist()])`, 'Nearly all of the weight sits on the letter that was asked for. Nobody told the network to look there.']] }] },
    check: [
      { q: 'You double the length of a text. How does the size of the attention table change?', o: ['It doubles', 'It grows four times', 'It stays the same'], a: 1, why: 'Every word looks at every word: $T^2$ cells. That is why long contexts are expensive.', go: ['l26h', 'Count the cells of the table'] },
      { q: 'All keys are identical. What does every word get?', o: ['Nothing', 'The plain average of all values', 'Its own value'], a: 1, why: 'Equal keys give equal scores, and softmax of equal scores is the same weight for everybody. Attention needs differences between the badges.', go: ['l26d', 'Drag the four keys to one place'] },
      { q: 'In "the river bank", which of these decides how much "bank" listens to "river"?', o: ['The value of "river"', 'The query of "bank" and the key of "river"', 'How close the words are'], a: 1, why: 'The value is what is said, not how loudly it is heard. The distance does not appear in the formula at all.', go: ['hand', 'Follow the numbers'] },
      { q: 'Without $\\sqrt{d_k}$, a model with very long vectors trains badly. Why?', o: ['The numbers no longer fit into memory', 'Softmax becomes so sharp that its slope is almost 0', 'The weights stop adding up to 1'], a: 1, why: 'Scores grow like $\\sqrt{d_k}$. A sharp softmax has slopes near 0, so the query and key tables hardly learn.', go: ['l26r', 'Move the vector length'] }],
    init(el) {
      onSlide(['l26-n'], () => { const n = val('l26-n'), p = .8 ** n; $('#l26-fade').innerHTML = `<div class="bars"><span>Read in order</span><i class="hi" style="width:${p * 100}%"></i><span>${p.toFixed(3)}</span><span>Look directly</span><i class="hi" style="width:100%"></i><span>1 step</span></div>`; $('#l26-ft').innerHTML = mb(R`0.8^{${n}}=\boxed{${num(p, 4)}}`); });
      const lens = $('#l26-lens'); lensDraw(); onSeg($('#l26'), 'l26s', v => { S.lens = v; S.at = LENS[v].w.findIndex(q => q.t === LENS[v].s); lensDraw(); });
      lens.addEventListener('click', e => { const t = e.target.closest('[data-w]'); if (t) { S.at = +t.dataset.w; lensDraw(S.at); } });
      lens.addEventListener('keydown', e => { const t = e.target.closest('g[data-w]'); if (!t) return; const n = LENS[S.lens].w.length, i = +t.dataset.w; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); S.at = i; lensDraw(i); } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); e.stopPropagation(); S.at = (i + (e.key === 'ArrowRight' ? 1 : n - 1)) % n; lensDraw(S.at); } });
      draggable($('#l26-pl'), PD, { move: (i, x, y) => { D[i] = [x, y]; dragDraw(); } });
      const dd = onSlide(['l26-t'], () => { T_ = val('l26-t'); dragDraw(); }); onAct($('#l26d'), { reset: () => { D = D0(); $('#l26-t').value = 1; dd(); } });
      onSlide(['l26-d'], rootDraw, { 'l26-d': v => String(2 ** v) });
      headDraw(); const hh = $('#l26-heat'); onSeg($('#l26h'), 'l26hd', v => { S.head = +v; headDraw(); }); onSeg($('#l26h'), 'l26mk', v => { S.mask = +v; headDraw(); });
      hh.addEventListener('click', e => { const t = e.target.closest('[data-r]'); if (t) { S.row = +t.dataset.r; headDraw(S.row); } }); hh.addEventListener('keydown', e => { const t = e.target.closest('[data-r]'); if (t && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); S.row = +t.dataset.r; headDraw(S.row); } });
      initHand('h26');
    }
  });
}
