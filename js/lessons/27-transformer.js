/* The machine itself: figure1.js draws it, toy.js runs it, ch4-panels.js explains each block, ch4-modes.js covers its data and its training. */
{
  const HIDE = ['e-in', 'e-emb', 'e-pe', 'e-mha', 'e-an1', 'e-ff', 'e-an2', 'd-xmha', 'd-an2', 'd-an2'], SPARK = 'translate: I love AI => j\'aime IA'.split(' ');
  const S = { only: 0, ln: null };

  /* ---------- the figure and its panel ---------- */
  function machine(el) {
    const fig = TF.fig = $('#t-fig .fig1'); let box = TF.box || 'e-in', panel = $('#t-pan');
    const flags = () => {
      $('#t-ws').innerHTML = seg('t-weights', [['trained', 'Trained'], ['raw', 'Untrained (random)'], ...(TF.own ? [['own', 'From your training']] : [])], TF.weights, 'weights');
      $('#t-flags').innerHTML = [TF.zeroPE && 'Positional encoding is switched off.', TF.cheat && 'The causal mask is removed.'].filter(Boolean).join(' ');
    };
    const draw = top => {
      $$('.modes button', el).forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === TF.cur));
      const blue = TF.cur === 'blue'; $$('[data-act=fprev],[data-act=fnext]', el).forEach(b => { b.disabled = blue && ORDER.indexOf(box) === (b.dataset.act === 'fprev' ? 0 : ORDER.length - 1); });
      const keep = panel.scrollTop, fresh = panel.cloneNode(false); panel.replaceWith(fresh); panel = fresh;
      if (blue) { shade({}); figSelect(fig, box); PANELS[box](fresh); $('#t-where').textContent = box === 'stack' ? FIG_BOXES.stack : `${ORDER.indexOf(box) + 1} of ${ORDER.length}`; }
      else if (TF.cur === 'data') { shade({}); figSelect(fig, DATA.i === 3 ? 'd-in' : 'e-in'); dataMode(fresh); $('#t-where').textContent = ''; }
      else { figSelect(fig, ''); trainMode(fresh); $('#t-where').textContent = ''; }
      fresh.scrollTop = top ? 0 : keep;
      /* narrow screens: the panel is not a box of its own, so bring its start up to the figure if it has scrolled away */
      if (top && getComputedStyle(fresh).overflowY === 'visible') { const over = $('#t-fig').getBoundingClientRect().bottom - fresh.getBoundingClientRect().top; if (over > 4) scrollBy({ top: -over - 8, behavior: 'auto' }); }
    };
    TF.redraw = draw; TF.refresh = () => { tfRun(); flags(); draw(); };
    TF.mode = (m, b) => { TR4.run = false; TF.cur = m; if (b) TF.box = box = b; draw(true); };
    TF.setWeights = v => { TF.weights = v; tfRun(); flags(); };
    TF.move = d => { const i = Math.max(0, ORDER.indexOf(box)); TF.mode('blue', ORDER[clamp(i + d, 0, ORDER.length - 1)]); };
    TF.openEq = n => { const [b, s] = EQ_HOME[n].split('/'); if (b === 'train') { TR4.i = +s; TF.mode('train'); } else { if (s) TF.sub[{ 'e-mha': 'enc', 'd-mmha': 'dec', 'd-xmha': 'x' }[b]] = s; TF.mode('blue', b); } };
    const pick = e => { const g = e.target.closest('[data-b]'); if (g) TF.mode('blue', g.dataset.b); };
    fig.addEventListener('click', pick); fig.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(e); } });
    $('.modes', el).addEventListener('click', e => { const b = e.target.closest('[data-mode]'); if (b) TF.mode(b.dataset.mode); });
    onSeg($('#t-w'), 't-weights', v => { TF.weights = v; TF.refresh(); });
    onAct($('#t-w'), { treset: () => { Object.assign(TF, { weights: 'trained', zeroPE: false, cheat: false, tau: 1, topk: 8, head: 1, pos: 0, g: 1, b: 0, noScale: false }); TF.refresh(); } });
    onAct($('#t-fig'), { fprev: () => TF.move(-1), fnext: () => TF.move(1) });
    TF.cur = TF.cur || 'blue'; tfRun(); flags(); draw();
  }

  /* ---------- positions: a wave added on top, or a turn ---------- */
  const TH = 25 * Math.PI / 180, QA = 20 * Math.PI / 180, KA = 62 * Math.PI / 180, RL = 1.5, PR = Plot({ w: 420, h: 420, x: [-2.6, 2.6], y: [-2.6, 2.6], nx: 4, ny: 4, L: 40, B: 34 });
  function ropeDraw() {
    const a = val('l27-pa'), b = val('l27-pb'), pol = t => [RL * Math.cos(t), RL * Math.sin(t)], wave = p => [Math.sin(p * TH), Math.cos(p * TH)], add = (u, v) => u.map((x, i) => x + v[i]), dt = (u, v) => u[0] * v[0] + u[1] * v[1];
    const rot = S.pos !== 'add', q = rot ? pol(QA + a * TH) : add(pol(QA), wave(a)), k = rot ? pol(KA + b * TH) : add(pol(KA), wave(b));
    const ar = (v, c, t, dash) => { const x = PR.X(v[0]), y = PR.Y(v[1]), g = Math.atan2(y - PR.Y(0), x - PR.X(0)), h = s => `${(x - 12 * Math.cos(g + s)).toFixed(1)} ${(y - 12 * Math.sin(g + s)).toFixed(1)}`; return `<path d="M${PR.X(0)} ${PR.Y(0)}L${x} ${y}M${h(.45)}L${x} ${y}L${h(-.45)}" fill="none" stroke="${c}" stroke-width="${dash ? 1.4 : 2.6}" ${dash ? 'opacity=".45"' : ''}/>${t ? `<text x="${x + 14 * Math.cos(g)}" y="${y + 18 * Math.sin(g) + 5}" text-anchor="middle" style="fill:${c === COL.amber ? 'var(--K-t)' : c === COL.blue ? 'var(--Q-t)' : c}">${t}</text>` : ''}`; };
    $('#l27-rp').innerHTML = PR.draw(rot ? `<circle cx="${PR.X(0)}" cy="${PR.Y(0)}" r="${PR.X(RL) - PR.X(0)}" fill="none" stroke="${COL.edge}" stroke-dasharray="3 4"/>` : '', ar(pol(QA), COL.blue, '', 1) + ar(pol(KA), COL.amber, '', 1) + ar(k, COL.amber, 'key B') + ar(q, COL.blue, 'query A'));
    $('#l27-rs').innerHTML = stats([[plain(dt(q, k)), 'score A · B', 'key'], [b - a, 'words from A to B']]);
    $('#l27-rt').innerHTML = rot ? `Each word turns its arrow by 25° per position. A has turned ${a * 25}°, B ${b * 25}°. Only the difference matters to the angle between them.` : 'Each position has its own fixed pattern, which is added to the word\'s vector. The score depends on where both words are.';
  }

  /* ---------- where the normalisation sits: a real forward and backward pass through random blocks ---------- */
  function normRun(L, seed) {
    const d = 24, r = ML.rng(seed), W = (a, b) => { const s = 1 / Math.sqrt(1.5 * d); return Array.from({ length: a }, () => Array.from({ length: b }, () => ML.gauss(r) * s)); }, blocks = Array.from({ length: L }, () => [W(d, 2 * d), W(2 * d, d)]);
    const mul = (x, M_) => M_[0].map((_, j) => x.reduce((s, v, i) => s + v * M_[i][j], 0)), back = (g, M_) => M_.map(row => row.reduce((s, v, j) => s + v * g[j], 0)), len = v => Math.hypot(...v), mean = v => v.reduce((a, b) => a + b, 0) / d;
    const ln = x => { const m = mean(x), s = Math.sqrt(mean(x.map(v => (v - m) ** 2))); return { y: x.map(v => (v - m) / s), s }; }, lnB = (g, { y, s }) => { const m = mean(g), p = mean(g.map((v, i) => v * y[i])); return g.map((v, i) => (v - m - p * y[i]) / s); };
    const x0 = ln(Array.from({ length: d }, () => ML.gauss(r))).y, g0 = Array.from({ length: d }, () => ML.gauss(r)), o = {};
    ['none', 'post', 'pre'].forEach(mode => {
      let x = x0; const mem = []; blocks.forEach(([A, B]) => { const l = mode === 'pre' ? ln(x) : null, z = mul(l ? l.y : x, A), f = mul(z.map(v => Math.max(0, v)), B), s = x.map((v, i) => v + f[i]), after = mode === 'post' ? ln(s) : null; mem.push({ l, z, after }); x = after ? after.y : s; });
      const size = len(x) / Math.sqrt(d); let g = mode === 'pre' ? lnB(g0, ln(x)) : g0; const b0 = len(g), blame = [1];
      for (let k = L - 1; k >= 0; k--) { const [A, B] = blocks[k], m = mem[k]; if (m.after) g = lnB(g, m.after); let b = back(back(g, B).map((v, i) => (m.z[i] > 0 ? v : 0)), A); if (m.l) b = lnB(b, m.l); g = g.map((v, i) => v + b[i]); blame.push(len(g) / b0); }
      o[mode] = { size, blame };
    }); return o;
  }
  const NM = { none: ['No norm', COL.zero], post: ['Post-LN', COL.one], pre: ['Pre-LN', COL.ink] };
  function normDraw() {
    const L = val('l27-nl'), runs = [1, 2, 3, 4, 5, 6].map(s => normRun(L, s)), gm = f => Math.exp(runs.reduce((a, r) => a + Math.log(f(r)), 0) / runs.length), res = {}; Object.keys(NM).forEach(k => { res[k] = { size: gm(r => r[k].size), blame: Array.from({ length: L + 1 }, (_, i) => gm(r => r[k].blame[i])) }; });
    const lg = Math.log10, all = Object.values(res).flatMap(r => r.blame.map(lg)), P = Plot({ w: 520, h: 330, x: [0, L], y: [Math.floor(Math.min(...all, -.5) * 2) / 2, Math.ceil(Math.max(...all, .5) * 2) / 2], xl: 'Blocks travelled back from the output', yl: 'Size of the blame', L: 64, ty: v => (Number.isInteger(v) ? String(+(10 ** v).toPrecision(2)) : '') });
    $('#l27-nm').innerHTML = P.draw(Object.entries(NM).map(([k, [, c]]) => `<path d="${linePath(res[k].blame.map((v, i) => [P.X(i), P.Y(lg(v))]))}" fill="none" stroke="${c}" stroke-width="2.5"/>`).join(''));
    const f = v => (v >= 100 ? Math.round(v).toLocaleString('en') : num(v)); $('#l27-nt').innerHTML = `<table class="t tight"><thead><tr><th scope="col"></th><th scope="col">Output size</th><th scope="col">Blame at the first block</th></tr></thead><tbody>${Object.entries(NM).map(([k, [n]]) => `<tr><th scope="row">${n}</th><td>${f(res[k].size)}</td><td>${f(res[k].blame[L])}</td></tr>`).join('')}</tbody></table>`;
  }

  function onlyDraw() {
    const f = $('#l27-gf'), svg = $('.fig1', f); f.classList.toggle('dec-only', !!S.only);
    $$('[data-b]', svg).forEach(g => { g.classList.toggle('off', !!S.only && HIDE.includes(g.dataset.b)); }); $$('[data-to]', svg).forEach(g => { g.classList.toggle('off', !!S.only && HIDE.includes(g.dataset.to) || !!S.only && (g.dataset.to === 'd-ff' || g.dataset.to === 'd-an3' && g.classList.contains('skip'))); });
    $('#l27-gt').innerHTML = S.only ? `<p>One stack, one text. The question and the answer stand in the same sequence:</p><p class="toks">${SPARK.map((t, i) => `<span class="tok${i > 4 ? ' now' : ''}">${esc(t)}</span>`).join('')}</p><p>Masked self-attention lets the answer look back at the question, so no separate reader is needed. This is GPT, LLaMA and Claude.</p>`
      : `<p>Two stacks, two texts. The left one reads the English sentence, with every word looking at every other. The right one writes French and asks the left one through <b>cross-attention</b>:</p><p class="toks"><span class="tok">I</span><span class="tok">love</span><span class="tok">AI</span></p><p class="toks"><span class="tok now">&lt;BOS&gt;</span><span class="tok now">j'aime</span><span class="tok now">IA</span></p><p>This is the 2017 original, and still a good fit for translation and speech recognition.</p>`;
  }

  /* one token by hand */
  const HX = [1, -1, 2, 0], HF = [1, 1, 0, 0], HA = HX.map((v, i) => v + HF[i]), hm = HA.reduce((a, b) => a + b) / 4, hs = Math.sqrt(HA.reduce((a, b) => a + (b - hm) ** 2, 0) / 4), HN = HA.map(v => (v - hm) / hs), HV = [["j'aime", [1, 0, 1, 0]], ['IA', [0, 1, 0, 0]], ['<EOS>', [1, 1, 0, 0]]], HZ = HV.map(([, c]) => c.reduce((s, v, i) => s + v * HN[i], 0)), HE = HZ.map(Math.exp), ht = HE.reduce((a, b) => a + b), HP = HE.map(v => v / ht);
  const tx = t => R`\text{${t.replace(/[<>]/g, '')}}`;
  const PV = 37000, D = 512, DF = 2048, pAtt = 4 * D * D, pFF = 2 * D * DF + DF + D, pLN = 2 * D, pEnc = pAtt + pFF + 2 * pLN, pDec = 2 * pAtt + pFF + 3 * pLN, pAll = PV * D + 6 * (pEnc + pDec), th = v => Math.round(v).toLocaleString('en').replace(/,/g, '{,}');

  lesson('transformer', {
    lede: 'Attention, feed-forward layers, shortcuts and normalisation, stacked. That is the machine from the 2017 paper, and you can open every box of it here.', needs: ['attention', 'training'],
    why: { h: 'The job: translate one sentence', html: `
<p>The Transformer was built for translation, so we will use it for that. Our whole world is one small task:</p>
<div class="task"><div><span class="cap">English goes in</span><p>I love AI</p></div><div><span class="cap">French comes out</span><p>j'aime IA</p></div></div>
<p>In French, AI is <em>IA</em>, for <em>intelligence artificielle</em>. And <em>j'aime</em> means "I love". So three English words become two French ones, and they do not pair up one to one.</p>
<p>The machine writes its answer <b>one word at a time</b>. For that it needs two extra signs that are not words:</p>
<ul class="plain"><li><span class="tok">&lt;BOS&gt;</span> "beginning of sentence". It has to have something to start from.</li><li><span class="tok">&lt;EOS&gt;</span> "end of sentence". When the machine picks this one, it stops.</li></ul>
<p>So the run looks like this: after &lt;BOS&gt; comes <em>j'aime</em>. After &lt;BOS&gt; <em>j'aime</em> comes <em>IA</em>. After &lt;BOS&gt; <em>j'aime IA</em> comes &lt;EOS&gt;. Three guesses, each seeing all the words before it.</p>
${guessBox('To write "IA", which words does the machine most need to see?', ['Only the French words so far', 'The French so far, and the whole English sentence', 'Only the English word "AI"'], 1, 'The French so far tells it what is already said. The English sentence tells it what is still missing. That is why the 2017 design has two stacks, and a bridge between them.')}` },
    build: { h: 'A tour before you open the boxes', html: R`
<h3>Left: the encoder reads</h3>
<p>Each English word becomes a row of numbers, its <b>embedding</b>. Attention does not see order, so a <b>positional encoding</b> is added. Then two steps follow. In <b>multi-head attention</b> the words look at each other. In <b>feed forward</b>, a small network works on each word separately. One step gathers, the other digests.</p>
<h3>Around every step: Add & Norm</h3>
<p>The input of each step is added to its output. This is the shortcut from ResNet (lesson 22), and it keeps the blame alive on the way back. Then LayerNorm (lesson 21) brings each row back to a steady size.</p>
<h3>Right: the decoder writes</h3>
<p>The decoder has the same parts and two differences. Its first attention is <b>masked</b>, so a word can only look at earlier words. And there is a second attention, <b>cross-attention</b>: the queries come from the French side, the keys and values from the finished English side. That is the bridge.</p>
<h3>At the top: a guess</h3>
<p>One linear layer gives every word of the vocabulary a score, and softmax turns the scores into chances. The highest one is the next word.</p>
<h3>N×</h3>
<p>The grey blocks are repeated, six times in the paper and often 30 to 100 times in today's models. In our toy there is one of each, so you can follow every number.</p>
${note('Our toy has 4 numbers per word and 8 words in total. The paper used 512 and about 37,000. The arithmetic is the same.')}` },
    lab: { h: 'Open the whole machine', html: `<p>Click any box. Its numbers appear on the right, all computed live for "I love AI". Or press Next block and walk through it from the bottom up.</p>
<div class="lab machine"><div class="mach-bar"><div class="modes" role="group" aria-label="Mode">${[['blue', 'The machine'], ['data', 'Its data'], ['train', 'Train it']].map(m => `<button type="button" data-mode="${m[0]}">${m[1]}</button>`).join('')}</div><div class="bar" id="t-w"><span id="t-ws"></span>${btn('treset', 'Reset', 'quiet')}</div></div><p class="live" id="t-flags"></p>
<div class="t-lab" id="t-lab"><div class="t-fig" id="t-fig">${figure1()}<div class="bar">${btn('fprev', 'Previous block', 'small')}${btn('fnext', 'Next block', 'small')}<span class="small" id="t-where"></span></div></div><div class="t-pan" id="t-pan" tabindex="0" role="region" aria-label="The block you opened"></div></div></div>
<p class="small">Redrawn after figure 1 of Vaswani and others, "Attention Is All You Need" (2017).</p>
<div class="notice"><h4>What to notice</h4><ul><li>Open "Masked Multi-Head Attention" and remove the mask. The machine can now peek at the answer.</li><li>Open "Positional Encoding" and switch it off. "I love AI" and "AI love I" become the same thing.</li><li>Switch to random weights. Every box still works, and the guesses are worthless. All the knowledge is in the weights.</li><li>Press "Train it" and follow the blame back through the figure.</li></ul></div>
<h3>From this figure to ChatGPT</h3><p>Take away the left stack and the bridge, and you have the design of nearly every chat model.</p>
${lab('l27g', `<div id="l27-gf">${figure1()}</div>`, `${field('Show', seg('l27go', [[0, 'Encoder and decoder'], [1, 'Decoder only']], 0, 'design'))}<div id="l27-gt"></div>${table(['', '2017 figure', 'Chat model'], [['Attention', 'self, masked, cross', 'masked self only'], ['Trained on', 'sentence pairs', 'any text, next word'], ['Position', 'waves, added', 'mostly rotary (RoPE)'], ['Norm', 'after each step', 'before each step'], ['Bend', 'ReLU', 'often SwiGLU']], 'tight')}`)}
<h3>Two ways to say where a word stands</h3><p>The query of word A and the key of word B, in the simplest case of two numbers. The faint arrows show them without any position.</p>
${lab('l27r', svgBox('l27-rp', 'Query and key arrows with position information', 420, 420), `${field('Method', seg('l27rm', [['rot', 'Turn (RoPE)'], ['add', 'Add a wave (2017)']], 'rot', 'kind of position'))}${slider('l27-pa', 'Position of A', 0, 8, 1, 1, 'position of word A')}${slider('l27-pb', 'Position of B', 0, 8, 1, 3, 'position of word B')}${bar(btn('both', 'Move both one word on', 'go'), btn('reset', 'Reset', 'quiet'))}${statBox('l27-rs')}${say('l27-rt')}`, ['Move both words on. With turning, the score stays exactly the same. With adding, it drifts.', 'So with RoPE, "two words back" means the same at the start of a book and at its end.'])}
<h3>Norm after, or norm before?</h3><p>The 2017 design normalises <em>after</em> each addition (Post-LN). Most models since GPT-2 do it <em>before</em> each step (Pre-LN). Here are stacks of random, untrained blocks with a real pass forward and back.</p>
${lab('l27n', svgBox('l27-nm', 'Size of the blame against depth for three designs', 520, 330) + legend(Object.values(NM).map(([n, c]) => [c, n])), `${slider('l27-nl', 'Blocks', 4, 48, 1, 24, 'number of blocks')}<div id="l27-nt"></div>`, ['Without any norm, both numbers explode with depth.', 'Post-LN holds the output at size 1. In deep stacks the blame gets weaker on its way down: try 48 blocks. Such models need a careful warm-up.', 'In Pre-LN the main road has no norm on it, so the blame passes straight through. The price is an output that slowly grows, so one last norm is added at the top.'])}` },
    hand: { h: 'One word through Add & Norm, and out', html: R`<p>The last row of the decoder is $\b{x}=(${HX.join(',\\,')})$. The attention step answers $(${HF.join(',\\,')})$. Our vocabulary has only three words.</p>${hand('h27', [
      ['Add', `$$(${HX.join(',\\,')})+(${HF.join(',\\,')})=(${HA.join(',\\,')})$$<p>The old information is still there. The step only added something to it.</p>`],
      ['Norm: subtract the average, divide by the spread', al(R`\mu&=\tfrac{${HA.join('+')}}{4}=${num(hm, 0)}`, R`\sigma&=\sqrt{\tfrac{${HA.map(v => `${(v - hm) ** 2}`).join('+')}}{4}}=${num(hs, 0)}`, R`\hat{\b{x}}&=(${HN.map(v => num(v, 0)).join(',\\,')})`)],
      ['Score every word', `<p>Each word has its own column of weights. Take the dot product:</p>${al(...HV.map(([t, c], i) => R`${tx(t)}:\;&(${HN.map(v => num(v, 0)).join(',\\,')})\cdot(${c.join(',\\,')})=${num(HZ[i], 0)}`))}`],
      ['Softmax', R`$$e^{${num(HZ[0], 0)}}+e^{${num(HZ[1], 0)}}+e^{${num(HZ[2], 0)}}=${HE.map(v => num(v)).join('+')}=${num(ht)}$$${al(...HV.map(([t], i) => R`P(${tx(t)})&=\tfrac{${num(HE[i])}}{${num(ht)}}=${i ? num(HP[i], 3) : R`\boxed{${num(HP[i], 3)}}`}`))}`],
      ['Was it right?', R`<p>The correct word was <em>j'aime</em>, so the loss is</p>$$-\ln ${num(HP[0], 3)}=\boxed{${num(-Math.log(HP[0]), 3)}}$$<p>A small loss, because the machine was fairly sure of the right word. Training would push the score of <em>j'aime</em> up a little more and the other two down.</p>`]])}` },
    maths: { intro: `All 18 equations of the figure live inside its boxes, with your current numbers. Jump to one: ${[['attention', 5], ['positions', 2], ['Add & Norm', 9], ['feed forward', 10], ['the mask', 11], ['cross-attention', 12], ['the loss', 15], ['the blame', 17]].map(([t, n]) => `<a href="#transformer/eq-4-${n}">${t}</a>`).join(', ')}. Below are the arguments that do not belong to one box.`, parts: [
      ['Why sines and cosines: a shift is a turn', R`<p>Take one pair of columns with speed $\omega$. Position $p$ has the pair $(\sin\omega p,\cos\omega p)$. Move on by $k$ words and use the addition formulas:</p>$$\begin{pmatrix}\sin\omega(p+k)\\\cos\omega(p+k)\end{pmatrix}=\begin{pmatrix}\cos\omega k&\sin\omega k\\-\sin\omega k&\cos\omega k\end{pmatrix}\begin{pmatrix}\sin\omega p\\\cos\omega p\end{pmatrix}$$<p>The table in the middle depends on $k$ only, not on $p$. So "three words further on" is the same linear map everywhere in the text, and a weight table can learn it. $\square$</p>`],
      ['RoPE: the score only sees the distance', R`<p>Let $\b{R}_p$ turn an arrow by the angle $p\theta$. RoPE uses $\b{R}_a\cQ{\b{q}}$ and $\b{R}_b\cK{\b{k}}$. Turns have two simple rules: $\b{R}_a^\top=\b{R}_{-a}$ and $\b{R}_{-a}\b{R}_b=\b{R}_{b-a}$. So</p>$$(\b{R}_a\cQ{\b{q}})^\top(\b{R}_b\cK{\b{k}})=\cQ{\b{q}}^\top\b{R}_a^\top\b{R}_b\cK{\b{k}}=\cQ{\b{q}}^\top\b{R}_{b-a}\cK{\b{k}}$$<p>Only $b-a$ is left. A long vector is cut into pairs, and each pair turns at its own speed, $\theta_i=10000^{-2i/d}$. Values are not turned, so what a word says does not depend on where it stands. $\square$</p>`],
      ['Pre-LN keeps an open road', R`<p>Write one block with step $F$.</p>$$\text{Post-LN: }\b{x}'=\operatorname{LN}(\b{x}+F(\b{x}))\qquad\text{Pre-LN: }\b{x}'=\b{x}+F(\operatorname{LN}(\b{x}))$$<p>For the slopes, let $\b{J}$ be the table of slopes of the step and $\b{N}$ that of a norm.</p>$$\text{Post-LN: }\b{N}(\b{I}+\b{J})\qquad\text{Pre-LN: }\b{I}+\b{J}\b{N}$$<p>Multiply $L$ blocks. In Pre-LN the product contains a bare $\b{I}$, so part of the blame arrives untouched. In Post-LN every road runs through all $L$ norms, and each divides by the spread of $\b{x}+F(\b{x})$, which is larger than 1 when both parts have size 1.</p>`],
      ['Counting the weights of the original', R`<p>With $d=512$, $d_{\text{ff}}=2048$, a shared vocabulary of about 37,000, and no bias in attention:</p>$$${aligned([R`\text{attention}&=4d^2=${th(pAtt)}`, R`\text{feed forward}&=2d\,d_{\text{ff}}+d_{\text{ff}}+d=${th(pFF)}`, R`\text{encoder block}&=${th(pEnc)}`, R`\text{decoder block}&=${th(pDec)}\quad\text{(two attentions)}`, R`\text{embeddings}&=37000\cdot512=${th(PV * D)}`, R`\text{total}&\approx${num(pAll / 1e6, 0)}\text{ million}`])}$$<p>The paper reports 65 million. The small rest comes from rounding the vocabulary and from counting biases. Note where the weights are: in each block, the feed-forward step has twice as many as an attention.</p>`]] },
    code: { html: '<p>The whole figure in plain PyTorch, block by block, with the shapes in the comments. It trains in seconds.</p>', programs: [{ name: 'From scratch', tabs: [['Data', `vocab = ["<PAD>", "<BOS>", "<EOS>", "I", "love", "AI", "j'aime", "IA"]
pairs = [([3, 4, 5], [1, 6, 7], [6, 7, 2]),           # I love AI -> j'aime IA
         ([3, 4], [1, 6], [6, 2]),                    # I love -> j'aime
         ([5], [1, 7], [7, 2])]                       # AI -> IA`, 'Three sentence pairs. Each has the English input, the French shifted right (the decoder input) and the French to predict.'], ['Train', `import math
import torch

D, H, DK, DFF, V = 4, 2, 2, 8, 8          # d_model, heads, d_k, d_ff, vocabulary

def init_params(seed=0):
    g = torch.Generator().manual_seed(seed)
    def rand(r, c):
        return (torch.randn(r, c, generator=g) * 0.5).requires_grad_()
    p = {"E": rand(V, D), "Wvocab": rand(D, V), "bvocab": rand(1, V)}
    for part in ["enc", "dec", "x"]:                  # three attention blocks
        for h in range(1, H + 1):
            for m in ["Q", "K", "V"]:
                p[f"{part}.W{m}{h}"] = rand(D, DK)
        p[f"{part}.WO"] = rand(D, D)
    for part in ["encff", "decff"]:                   # two feed-forward blocks
        p.update({f"{part}.W1": rand(D, DFF), f"{part}.b1": rand(1, DFF),
                  f"{part}.W2": rand(DFF, D), f"{part}.b2": rand(1, D)})
    return p

def positional_encoding(T):
    pe = torch.zeros(T, D)
    for pos in range(T):
        for i in range(D // 2):
            angle = pos / 10000 ** (2 * i / D)
            pe[pos, 2 * i] = math.sin(angle)
            pe[pos, 2 * i + 1] = math.cos(angle)
    return pe

def embed(p, ids):
    return p["E"][ids] * math.sqrt(D) + positional_encoding(len(ids))

def scaled_dot_product_attention(Q, K, V_, mask=None):
    S = Q @ K.T / math.sqrt(DK)                       # [Tq x 2][2 x Tk] = [Tq x Tk]
    if mask is not None:
        S = S + mask                                  # 0 or -infinity
    A = torch.exp(S) / torch.exp(S).sum(dim=1, keepdim=True)
    return A @ V_                                     # [Tq x Tk][Tk x 2] = [Tq x 2]

def multi_head_attention(p, part, x_q, x_kv, mask=None):
    heads = []
    for h in range(1, H + 1):
        Q = x_q @ p[f"{part}.WQ{h}"]                  # [T x 4][4 x 2] = [T x 2]
        K = x_kv @ p[f"{part}.WK{h}"]
        V_ = x_kv @ p[f"{part}.WV{h}"]
        heads.append(scaled_dot_product_attention(Q, K, V_, mask))
    return torch.cat(heads, dim=1) @ p[f"{part}.WO"]  # [T x 4][4 x 4] = [T x 4]

def layer_norm(x, eps=1e-5):
    mu = x.mean(dim=1, keepdim=True)
    var = ((x - mu) ** 2).mean(dim=1, keepdim=True)
    return (x - mu) / torch.sqrt(var + eps)           # gamma = 1, beta = 0

def feed_forward(p, part, x):
    z = x @ p[f"{part}.W1"] + p[f"{part}.b1"]          # [T x 4][4 x 8] = [T x 8]
    return torch.clamp(z, min=0) @ p[f"{part}.W2"] + p[f"{part}.b2"]

def encoder_block(p, x):
    x = layer_norm(x + multi_head_attention(p, "enc", x, x))
    return layer_norm(x + feed_forward(p, "encff", x))

def decoder_block(p, y, memory):
    T = len(y)
    mask = torch.triu(torch.full((T, T), float("-inf")), diagonal=1)
    y = layer_norm(y + multi_head_attention(p, "dec", y, y, mask))
    y = layer_norm(y + multi_head_attention(p, "x", y, memory))   # Q from y, K and V from memory
    return layer_norm(y + feed_forward(p, "decff", y))

def transformer_forward(p, src, tgt_in):
    memory = encoder_block(p, embed(p, src))
    h_dec = decoder_block(p, embed(p, tgt_in), memory)
    return h_dec @ p["Wvocab"] + p["bvocab"]          # logits, [T x 4][4 x 8] = [T x 8]

def training_step(p, optimiser, pairs):
    loss = 0.0
    for src, tgt_in, labels in pairs:
        logits = transformer_forward(p, src, tgt_in)
        P = torch.softmax(logits, dim=1)
        correct = P[torch.arange(len(labels)), labels]
        loss = loss - torch.log(correct).mean() / len(pairs)      # cross-entropy
    optimiser.zero_grad()
    loss.backward()                                   # the chain rule through the figure
    optimiser.step()                                  # AdamW update of every tensor
    return loss.item()

p = init_params()
optimiser = torch.optim.AdamW(p.values(), lr=0.01, betas=(0.9, 0.98), weight_decay=0.02)
for step in range(300):
    loss = training_step(p, optimiser, pairs)
print("loss", round(loss, 4))`, 'PyTorch is only used for arrays and for the automatic chain rule. The functions have the names of the boxes.'], ['Use', `def generate(p, src, max_len=6):
    out = [1]                                         # <BOS>
    while len(out) < max_len:
        next_token = transformer_forward(p, src, out)[-1].argmax().item()
        if next_token == 2:                           # <EOS>
            break
        out.append(next_token)
    return out[1:]

print([vocab[i] for i in generate(p, [3, 4, 5])])`, 'The weights are frozen now. The decoder runs in a loop and reads its own output.']] },
      { name: 'Hugging Face', tabs: [['Data', `sentences = ["I love AI.", "The house is very old, but the garden is new."]`, 'Any English will do.'], ['Train', `from transformers import AutoModelForSeq2SeqLM, AutoTokenizer

name = "google-t5/t5-small"                    # already trained, small and free
tokenizer = AutoTokenizer.from_pretrained(name)
model = AutoModelForSeq2SeqLM.from_pretrained(name)

print(sum(p.numel() for p in model.parameters()) / 1e6, "million weights")`, 'Nobody trains a translator from zero for a small project. This one has the same encoder-decoder design, 6 blocks on each side. It is a download of about 240 MB and needs <code>pip install transformers</code>.'], ['Use', `tasks = ["translate English to French: " + s for s in sentences]
batch = tokenizer(tasks, return_tensors="pt", padding=True)
output = model.generate(**batch, max_new_tokens=60)
for s in tokenizer.batch_decode(output, skip_special_tokens=True):
    print(s)`, 'When we ran it, the house came out right, and "I love AI" became <em>Je suis en amour d\'Amnesty International</em>. A small model, a short sentence, and a confident mistake. Lesson 36 is about that.']] }] },
    check: [
      { q: 'During training, all French words are predicted in a single pass. Why does that not let the machine cheat?', o: ['The labels are hidden', 'The mask stops each row from seeing later words', 'It does cheat, and nobody minds'], a: 1, why: 'Row 2 has to predict word 2 and may only look at &lt;BOS&gt; and word 1. The mask turns every look ahead into a weight of exactly 0.', go: ['eq-4-11', 'Open the masked attention'] },
      { q: 'In cross-attention, where do the queries, keys and values come from?', o: ['All from the French side', 'Queries from the French, keys and values from the English', 'Queries from the English, keys and values from the French'], a: 1, why: 'The writer asks, the reader\'s notes answer. Each French word looks for the English words it still has to translate.', go: ['eq-4-12', 'Open the cross-attention'] },
      { q: 'You take away the feed-forward steps. What is lost?', o: ['The words can no longer see each other', 'The processing of each word on its own, and most of the weights', 'The order of the words'], a: 1, why: 'Attention mainly mixes rows. The feed-forward step works on what was gathered, with a bend in the middle. It also holds about two thirds of the weights in an encoder block.', go: ['eq-4-10', 'Open the feed-forward step'] },
      { q: 'A chat model has no encoder. How can the answer depend on your question?', o: ['The question is stored in the weights', 'Question and answer are one text, and the answer looks back', 'It cannot, it guesses'], a: 1, why: 'Masked self-attention sees everything earlier in the sequence, and your question is earlier.', go: ['l27g', 'Compare the two designs'] }],
    init(el) {
      machine(el);
      onlyDraw(); onSeg($('#l27g'), 'l27go', v => { S.only = +v; onlyDraw(); }); $$('#l27-gf [data-b]').forEach(g => { g.removeAttribute('tabindex'); g.removeAttribute('role'); });
      const rp = onSlide(['l27-pa', 'l27-pb'], ropeDraw); onSeg($('#l27r'), 'l27rm', v => { S.pos = v; ropeDraw(); });
      onAct($('#l27r'), { both: () => { const a = val('l27-pa'), b = val('l27-pb'), top = Math.max(a, b) >= 8, low = Math.min(a, b); $('#l27-pa').value = top ? a - low : a + 1; $('#l27-pb').value = top ? b - low : b + 1; rp(); }, reset: () => { $('#l27-pa').value = 1; $('#l27-pb').value = 3; rp(); } });
      onSlide(['l27-nl'], normDraw); initHand('h27');
    }
  });
}
