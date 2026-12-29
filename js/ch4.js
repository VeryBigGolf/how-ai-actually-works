{
  /* Attention lens: hand-made feature vectors, real softmax(QK^T / sqrt(d_k)) */
  const w = (t, k, q, v) => ({ t, k, q: q || k, v });
  const LENS = {
    big: { n: 'trophy: too big', f: ['can be too big to fit', 'can be too small to hold', 'action', 'glue word'], s: 'it', vals: ['trophy', 'suitcase'], note: 'The trophy must go in, so only the trophy can be too big.', w: [w('The', [0, 0, 0, 1]), w('trophy', [3, 0, 0, 0], null, [1, 0]), w("didn't", [0, 0, 1, .5]), w('fit', [.4, .4, 2, 0]), w('in', [0, 0, .3, 1]), w('the', [0, 0, 0, 1]), w('suitcase', [0, 3, 0, 0], null, [0, 1]), w('because', [0, 0, 0, 1.4]), w('it', [.3, .3, 0, .5], [3, .2, 0, 0]), w('was', [0, 0, .6, .6]), w('too', [.2, .2, 0, .8]), w('big', [.8, 0, 0, 0], [2, 0, 0, 0])] },
    small: { n: 'trophy: too small', f: ['can be too big to fit', 'can be too small to hold', 'action', 'glue word'], s: 'it', vals: ['trophy', 'suitcase'], note: 'One word changed at the end of the sentence, and "it" now points at the suitcase.', w: [] },
    check: { n: 'bank and a check', f: ['money', 'water', 'action', 'glue word'], s: 'bank', vals: ['money', 'water'], note: 'Deposit and check pull the meaning of "bank" towards money.', w: [w('deposit', [2.6, 0, 1, 0], null, [1, 0]), w('a', [0, 0, 0, 1]), w('check', [2.4, 0, 0, 0], null, [1, 0]), w('at', [0, 0, 0, 1]), w('the', [0, 0, 0, 1]), w('bank', [.7, .7, 0, 0], [2, 2, 0, 0], [.5, .5])] },
    river: { n: 'bank by the river', f: ['money', 'water', 'action', 'glue word'], s: 'bank', vals: ['money', 'water'], note: 'The same word with the same vector. Only its neighbour changed, and it now means land beside water.', w: [w('sit', [0, .3, 1.5, 0], null, [0, .2]), w('by', [0, 0, 0, 1]), w('the', [0, 0, 0, 1]), w('river', [0, 2.8, 0, 0], null, [0, 1]), w('bank', [.7, .7, 0, 0], [2, 2, 0, 0], [.5, .5])] }
  };
  LENS.small.w = LENS.big.w.map(x => ({ ...x })); LENS.small.w[8] = w('it', [.3, .3, 0, .5], [.2, 3, 0, 0]); LENS.small.w[11] = w('small', [0, .8, 0, 0], [0, 2, 0, 0]);
  let lens = 'big', at = 8;
  function lensDraw() {
    const L = LENS[lens], W = L.w, n = W.length, s = W[at].q.map((_, d) => d), sc = W.map(x => s.reduce((a, d) => a + W[at].q[d] * x.k[d], 0)), z = sc.map(x => x / 2), a = Toy.raw.softmax([z])[0];
    const VW = Math.max(700, n * 88), x = i => VW * (i + .5) / n, top = a.indexOf(Math.max(...a));
    const arcsS = a.map((p, i) => { if (i === at) return ''; const h = 40 + Math.abs(i - at) * 14; return `<path d="M${x(at)} 190C${x(at)} ${190 - h} ${x(i)} ${190 - h} ${x(i)} 190" fill="none" stroke="#c93a58" stroke-width="${(p * 14).toFixed(1)}" opacity="${(.15 + p * .85).toFixed(2)}"/>`; }).join('');
    $('#w4-lens').innerHTML = `<div class="scroll"><svg class="lens" viewBox="0 0 ${VW} 252" style="min-width:${n * 58}px" role="group" aria-label="Attention from the word ${esc(W[at].t)}">${arcsS}${W.map((q, i) => `<g data-w="${i}" tabindex="0" role="button" aria-label="Look from ${esc(q.t)}"><rect x="${x(i) - 41}" y="194" width="82" height="34" rx="8" fill="${i === at ? '#15171c' : `color-mix(in srgb,#c93a58 ${(a[i] * 45).toFixed(0)}%,#fff)`}" stroke="#c6cad1"/><text x="${x(i)}" y="217" font-size="18" fill="${i === at ? '#fff' : '#15171c'}">${esc(q.t)}</text><text x="${x(i)}" y="246" font-size="15" fill="#5d626d">${a[i].toFixed(2)}</text></g>`).join('')}</svg></div>`;
    const v = L.vals.map((_, d) => W.reduce((t, q, i) => t + a[i] * (q.v ? q.v[d] : 0), 0)), tt = v[0] + v[1] || 1;
    $('#w4-lensm').innerHTML = `<p>${M(L.note)}</p>${at === W.findIndex(q => q.t === L.s) ? `<p>What "${L.s}" has absorbed:</p>${barsHtml(L.vals, v.map(q => q / tt), i => v[i] === Math.max(...v))}` : ''}${full(`Show the arithmetic for the strongest link, "${esc(W[at].t)}" to "${esc(W[top].t)}"`, `<p class="small">Features: ${L.f.join(', ')}. So $d_k = 4$ and $\\sqrt{d_k} = 2$.</p>` + MathTex({ block: true, tex: aligned([R`\cQ{\b{q}}\cdot\cK{\b{k}} &= ${W[at].q.map((q, d) => par(q, 1) + par(W[top].k[d], 1)).join(' + ')} = ${num(sc[top])}`, R`\frac{\cQ{\b{q}}\cdot\cK{\b{k}}}{\sqrt{4}} &= ${num(z[top])}, \qquad \alpha = \frac{e^{${num(z[top])}}}{\sum_k e^{s_k}} = \frac{${num(Math.exp(z[top]))}}{${num(z.reduce((t, q) => t + Math.exp(q), 0))}} = \boxed{${num(a[top])}}`]) }))}`;
  }
  const fade = () => { const n = +$('#w4-n').value; setOut('w4-n', n); const p = 0.8 ** n; $('#w4-fade').innerHTML = `<div class="bars"><span>Read in order</span><i class="hi" style="width:${p * 100}%"></i><span>${p.toFixed(3)}</span><span>Attention</span><i class="hi" style="width:100%"></i><span>1 step</span></div>` + MathTex({ block: true, tex: R`\underbrace{0.8 \times 0.8 \times \cdots \times 0.8}_{${n}\text{ steps}} = 0.8^{${n}} = \boxed{${num(p, 4)}}` }); };

  CHAPTERS.push({
    n: 4, id: 'transformer', nav: 'Transformers',
    html: () => `
<div class="wrap">
${step(4, 1, 'By the end of a sentence, the start has faded')}
<div class="duo"><div><p>Before 2017, networks read one word at a time and kept a memory. Each new word pushed the old ones out a little. Move the slider to see how much is left.</p><p>A Transformer skips the queue. Every word looks at every other word directly, whatever the distance. This is the design inside ChatGPT and Claude.</p></div>
<div class="lab" style="margin-top:0">${slider('w4-n', 'Words in between', 1, 40, 1, 12, 'words in between')}<div id="w4-fade"></div><p class="small">Assumes each step keeps 80%.</p></div></div>

${step(4, 2, 'Click a word and see where it looks')}
<p>What does "it" mean here? Switch from "too big" to "too small" and watch the attention jump.</p>
<div class="lab" id="w4-ll"><div class="bar">${seg('w4lens', Object.entries(LENS).map(([k, l]) => [k, l.n]), 'big', 'sentence')}${btn('lreset', 'Reset', 'quiet')}</div><div id="w4-lens"></div><div id="w4-lensm"></div>${full('Is this real?', `<p class="small">The arithmetic is real attention. The word vectors are hand-made with four readable features, so that you can see why it works. In a trained model they are learned and have hundreds of dimensions, and "it" picks up "big" or "small" in an earlier layer.</p>`)}</div>

${step(4, 3, 'Every word asks, every word answers')}
<p>Each word asked a question, and every word offered a label. Where question and label matched, attention was strong, and the asking word absorbed the content behind that label. After one round, "bank" is no longer just "bank". It is "bank, the one near a river".</p>
<p>The rest of the machine supports this one idea.</p>
${remember('Attention lets each word choose which other words to listen to, and the choice is computed from the words themselves.')}

${step(4, 4, 'Open the whole machine')}
<p>Click any box to see what it does to the sentence "I love AI".</p>
<div class="modes" role="group" aria-label="Mode">${[['blue', 'The machine'], ['data', 'Its data'], ['train', 'Train it']].map(m => `<button type="button" data-mode="${m[0]}">${m[1]}</button>`).join('')}</div>
<p class="small" id="t-flags"></p>
<div class="t-lab" id="t-lab"><div class="t-fig" id="t-fig">${figure1()}<div class="bar">${btn('fprev', 'Previous block', 'quiet small')}${btn('fnext', 'Next block', 'small')}</div></div><div class="t-pan" id="t-pan"></div></div>
${full('Settings and sizes of this toy model', `<div class="bar" id="t-w"><span id="t-ws"></span>${btn('treset', 'Reset the machine', 'quiet')}</div><div class="hyper"><span>${tex(R`d_{\text{model}} = 4`)}</span><span>${tex('h = 2')}</span><span>${tex('d_k = d_v = 4/2 = 2')}</span><span>${tex(R`d_{\text{ff}} = 8`)}</span><span>${tex('N = 1')}</span><span>${tex('V = 8')}</span><span class="small" style="flex-basis:100%">Task: translate "I love AI" to "j'aime IA". An illustrative toy with tiny sizes, so you can check every number with a calculator. The matrix math is identical in models with billions of parameters. The original paper uses ${tex(R`N = 6,\; d_{\text{model}} = 512,\; h = 8,\; d_k = 64,\; d_{\text{ff}} = 2048`)}.</span></div>`)}
<p class="small">Figure redrawn after Vaswani et al. (2017), "Attention Is All You Need".</p>

${step(4, 5, 'Data, training and use')}
<div class="cols three"><div><h3>(a) Building the data</h3><p>Collect text, clean it, cut it into tokens, and shift the target by one so that every position has a next token to predict.</p>${btn('m-data', 'See its data')}</div>
<div><h3>(b) Training</h3><p>Forward through the figure with the correct sentence as decoder input, all positions at once. Then loss, gradients from top to bottom, and a small nudge to every weight.</p>${btn('m-train', 'Train it')}</div>
<div><h3>(c) Inference</h3><p>The weights are frozen. The decoder runs in a loop, one new token per run, and feeds its own output back in until &lt;EOS&gt;.</p>${btn('m-gen', 'Generate a translation')}</div></div>
<h2 class="plain" id="w4-gpt">From this figure to ChatGPT</h2>
<div class="cols"><div><p>The machine you opened has two stacks because translation has two texts: one to read, one to write. GPT-style models are <b>decoder-only</b>. They keep the right stack, remove the cross-attention block and its Add & Norm, and treat everything as one long text to continue.</p><p>Your question and the model's answer sit in the same sequence. Masked self-attention lets the answer look back at the question, so a separate encoder is not needed. Training on next-token prediction, followed by further training on instructions and human feedback, turns a text continuer into an assistant.</p></div>
<div class="scroll"><table class="t"><thead><tr><th></th><th>This figure</th><th>Decoder-only LLM</th></tr></thead><tbody>${[['Stacks', 'Encoder and decoder', 'Decoder only'], ['Attention', 'Self, masked, cross', 'Masked self only'], ['Trained on', 'Sentence pairs', 'Any text, next token'], ['Good at', 'Translation, summarising', 'Open-ended writing, chat, code'], ['Position', 'Sine and cosine, added', 'Often learned or rotary'], ['Norm', 'After each block', 'Usually before each block']].map(r => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</tbody></table></div></div>

${step(4, 6, 'The machine as code')}
${codeFrame('w4-code', '<p>PyTorch is used only for arrays and for the automatic chain rule. Every block of the figure is written out. Hover over a function and its block lights up in the small figure.</p>')}
</div>`,
    init(el) {
      const fig = TF.fig = $('#t-fig .fig1'), pan = $('#t-pan'); TF.cur = 'blue'; let box = 'e-emb';
      const flags = () => {
        $('#t-ws').innerHTML = seg('t-weights', [['trained', 'Trained'], ['raw', 'Untrained (random)'], ...(TF.own ? [['own', 'From your training']] : [])], TF.weights, 'weights');
        $('#t-flags').innerHTML = [TF.zeroPE && 'Positional encoding is zeroed.', TF.cheat && 'The causal mask is removed.'].filter(Boolean).join(' ');
      };
      const draw = top => {
        $$('.modes button', el).forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === TF.cur));
        $('#t-w').hidden = TF.cur !== 'blue'; $$('[data-act=fprev],[data-act=fnext]', el).forEach(b => { b.hidden = TF.cur !== 'blue'; });
        const fresh = pan.cloneNode(false); $('#t-pan').replaceWith(fresh);
        if (TF.cur === 'blue') { shade({}); figSelect(fig, box); PANELS[box](fresh); }
        else if (TF.cur === 'data') { shade({}); figSelect(fig, DATA.i === 3 ? 'd-in' : 'e-in'); dataMode(fresh); }
        else { figSelect(fig, ''); trainMode(fresh); }
        if (top) { const y = fresh.getBoundingClientRect().top; if (fresh.offsetParent && (y < 90 || y > innerHeight * .7)) scrollTo({ top: scrollY + y - 130, behavior: 'auto' }); }
      };
      TF.redraw = draw; TF.refresh = () => { tfRun(); flags(); draw(); };
      TF.mode = (m, b) => { TR4.run = false; TF.cur = m; if (b) box = b; draw(true); };
      TF.setWeights = v => { TF.weights = v; tfRun(); flags(); };
      TF.move = d => { const i = ORDER.indexOf(box); box = ORDER[clamp(i + d, 0, ORDER.length - 1)]; draw(true); };
      TF.openEq = n => { const [b, s] = EQ_HOME[n].split('/'); if (b === 'train') { TF.cur = 'train'; TR4.i = +s; } else { TF.cur = 'blue'; box = b; if (s) TF.sub[{ 'e-mha': 'enc', 'd-mmha': 'dec', 'd-xmha': 'x' }[b]] = s; } draw(); };
      const pick = e => { const g = e.target.closest('[data-b]'); if (!g) return; TF.cur = 'blue'; TR4.run = false; box = g.dataset.b; draw(true); };
      fig.addEventListener('click', pick); fig.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(e); } });
      $('.modes', el).addEventListener('click', e => { const b = e.target.closest('[data-mode]'); if (b) TF.mode(b.dataset.mode); });
      onSeg($('#t-w'), 't-weights', v => { TF.weights = v; TF.refresh(); });
      onAct($('#t-w'), { treset: () => { Object.assign(TF, { weights: 'trained', zeroPE: false, cheat: false, tau: 1, topk: 8, head: 1, pos: 0, g: 1, b: 0, noScale: false }); TF.refresh(); } });
      onAct($('#t-fig'), { fprev: () => TF.move(-1), fnext: () => TF.move(1) });
      const jump = (m, b) => { TF.mode(m, b); reveal($('.modes', el)); scrollTo(0, 0); };
      onAct(el, { 'm-data': () => jump('data'), 'm-train': () => jump('train'), 'm-gen': () => jump('blue', 'probs') });
      onSeg(el, 'w4lens', v => { lens = v; at = LENS[v].w.findIndex(q => q.t === LENS[v].s); lensDraw(); });
      const lp = e => { const g = e.target.closest('[data-w]'); if (g) { at = +g.dataset.w; lensDraw(); } };
      $('#w4-lens').addEventListener('click', lp); $('#w4-lens').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); lp(e); } });
      onAct($('#w4-ll'), { lreset: () => { lens = 'big'; at = 8; setSeg(el, 'w4lens', 'big'); lensDraw(); } });
      $('#w4-n').addEventListener('input', fade); fade(); lensDraw(); tfRun(); flags(); draw();
      const K = (label, t, box_, e, note) => ({ label, tex: t, note, box: box_, go: [['eq-4-' + e, `Show Eq. (4.${e})`]] });
      const mini = figure1();
      codePanel($('#w4-code'), { blocks: window.CODE4, side: mini, onKey: k => { const f = $('#w4-code .fig1'), b = window.MAP4[k] && window.MAP4[k].box; if (!f) return; $$('[data-b]', f).forEach(g => g.classList.toggle('sel', !!b && b.includes(g.dataset.b))); }, map: window.MAP4 = {
        emb: K('Embedding', R`\b{X}_{\text{emb}} = \sqrt{d_{\text{model}}}\,\b{E}[\text{ids}]`, ['e-emb', 'd-emb'], 1), pe: K('Positional encoding', R`\begin{gathered}\sin(pos/10000^{2i/d})\\ \cos(pos/10000^{2i/d})\end{gathered}`, ['e-pe', 'd-pe'], 2),
        att: K('Scaled dot-product attention', R`\operatorname{softmax}\!\left(\tfrac{\cQ{\b{Q}}\cK{\b{K}^{\top}}}{\sqrt{d_k}} + \cM{\b{M}}\right)\cV{\b{V}}`, ['e-mha', 'd-mmha', 'd-xmha'], 5), mha: K('Multi-head attention', R`\operatorname{Concat}(\operatorname{head}_1, \operatorname{head}_2)\,\b{W}^O`, ['e-mha', 'd-mmha', 'd-xmha'], 7),
        ln: K('Layer normalisation', R`\hat x_j = \frac{x_j - \mu}{\sqrt{\sigma^2 + \epsilon}}`, ['e-an1', 'e-an2', 'd-an1', 'd-an2', 'd-an3'], 9), ff: K('Feed forward', R`\max(0, \b{x}\b{W}_1 + \b{b}_1)\b{W}_2 + \b{b}_2`, ['e-ff', 'd-ff'], 10),
        enc: K('Encoder block', R`\b{X} \leftarrow \operatorname{LayerNorm}(\b{X} + \operatorname{Sublayer}(\b{X}))`, ['e-mha', 'e-an1', 'e-ff', 'e-an2'], 8, 'Two sublayers, each wrapped in Add & Norm.'), dec: K('Decoder block', R`\cQ{\b{Q}} \text{ from } \b{Y}, \quad \cK{\b{K}},\, \cV{\b{V}} \text{ from } \b{X}_{\text{enc}}`, ['d-mmha', 'd-an1', 'd-xmha', 'd-an2', 'd-ff', 'd-an3'], 12, 'Masked attention, cross-attention, feed forward.'),
        fwd: K('The whole figure', R`\b{Z} = \b{H}_{\text{dec}}\b{W}_{\text{vocab}} + \b{b}_{\text{vocab}}`, ['linear', 'softmax'], 13), init: K('Random starting weights', R`\b{W}_i^Q \in \mathbb{R}^{4 \times 2},\; \b{W}^O \in \mathbb{R}^{4 \times 4}, \dots`, ['stack'], 4),
        train: K('One training step', R`\mathcal{L} = \frac{1}{T}\sum_t -\ln \hat p_{t,\text{true}}, \quad \theta \leftarrow \theta - \alpha \operatorname{AdamW}(\nabla_\theta\mathcal{L})`, ['softmax', 'probs'], 18), gen: { label: 'Inference', tex: R`\text{append } \arg\max_k \hat p_{T,k} \text{ and repeat}`, box: ['probs', 'd-in'], go: [['ch4-step5', 'Show training and inference side by side']] } } });
    }
  });
  window.CODE4 = [
    ['', 'import math\nimport torch\n\nD, H, DK, DFF, V = 4, 2, 2, 8, 8          # d_model, heads, d_k, d_ff, vocabulary\n'],
    ['init', 'def init_params(seed=0):\n    g = torch.Generator().manual_seed(seed)\n    def rand(r, c):\n        return (torch.randn(r, c, generator=g) * 0.5).requires_grad_()\n    p = {"E": rand(V, D), "Wvocab": rand(D, V), "bvocab": rand(1, V)}\n    for part in ["enc", "dec", "x"]:                  # three attention blocks\n        for h in range(1, H + 1):\n            for m in ["Q", "K", "V"]:\n                p[f"{part}.W{m}{h}"] = rand(D, DK)\n        p[f"{part}.WO"] = rand(D, D)\n    for part in ["encff", "decff"]:                   # two feed-forward blocks\n        p.update({f"{part}.W1": rand(D, DFF), f"{part}.b1": rand(1, DFF),\n                  f"{part}.W2": rand(DFF, D), f"{part}.b2": rand(1, D)})\n    return p\n'],
    ['pe', 'def positional_encoding(T):\n    pe = torch.zeros(T, D)\n    for pos in range(T):\n        for i in range(D // 2):\n            angle = pos / 10000 ** (2 * i / D)\n            pe[pos, 2 * i] = math.sin(angle)\n            pe[pos, 2 * i + 1] = math.cos(angle)\n    return pe\n'],
    ['emb', 'def embed(p, ids):\n    return p["E"][ids] * math.sqrt(D) + positional_encoding(len(ids))\n'],
    ['att', 'def scaled_dot_product_attention(Q, K, V_, mask=None):\n    S = Q @ K.T / math.sqrt(DK)                       # [Tq x 2][2 x Tk] = [Tq x Tk]\n    if mask is not None:\n        S = S + mask                                  # 0 or -infinity\n    A = torch.exp(S) / torch.exp(S).sum(dim=1, keepdim=True)\n    return A @ V_                                     # [Tq x Tk][Tk x 2] = [Tq x 2]\n'],
    ['mha', 'def multi_head_attention(p, part, x_q, x_kv, mask=None):\n    heads = []\n    for h in range(1, H + 1):\n        Q = x_q @ p[f"{part}.WQ{h}"]                  # [T x 4][4 x 2] = [T x 2]\n        K = x_kv @ p[f"{part}.WK{h}"]\n        V_ = x_kv @ p[f"{part}.WV{h}"]\n        heads.append(scaled_dot_product_attention(Q, K, V_, mask))\n    return torch.cat(heads, dim=1) @ p[f"{part}.WO"]  # [T x 4][4 x 4] = [T x 4]\n'],
    ['ln', 'def layer_norm(x, eps=1e-5):\n    mu = x.mean(dim=1, keepdim=True)\n    var = ((x - mu) ** 2).mean(dim=1, keepdim=True)\n    return (x - mu) / torch.sqrt(var + eps)           # gamma = 1, beta = 0\n'],
    ['ff', 'def feed_forward(p, part, x):\n    z = x @ p[f"{part}.W1"] + p[f"{part}.b1"]          # [T x 4][4 x 8] = [T x 8]\n    return torch.clamp(z, min=0) @ p[f"{part}.W2"] + p[f"{part}.b2"]\n'],
    ['enc', 'def encoder_block(p, x):\n    x = layer_norm(x + multi_head_attention(p, "enc", x, x))\n    return layer_norm(x + feed_forward(p, "encff", x))\n'],
    ['dec', 'def decoder_block(p, y, memory):\n    T = len(y)\n    mask = torch.triu(torch.full((T, T), float("-inf")), diagonal=1)\n    y = layer_norm(y + multi_head_attention(p, "dec", y, y, mask))\n    y = layer_norm(y + multi_head_attention(p, "x", y, memory))   # Q from y, K and V from memory\n    return layer_norm(y + feed_forward(p, "decff", y))\n'],
    ['fwd', 'def transformer_forward(p, src, tgt_in):\n    memory = encoder_block(p, embed(p, src))\n    h_dec = decoder_block(p, embed(p, tgt_in), memory)\n    return h_dec @ p["Wvocab"] + p["bvocab"]          # logits, [T x 4][4 x 8] = [T x 8]\n'],
    ['train', 'def training_step(p, optimiser, pairs):\n    loss = 0.0\n    for src, tgt_in, labels in pairs:\n        logits = transformer_forward(p, src, tgt_in)\n        P = torch.softmax(logits, dim=1)\n        correct = P[torch.arange(len(labels)), labels]\n        loss = loss - torch.log(correct).mean() / len(pairs)      # cross-entropy\n    optimiser.zero_grad()\n    loss.backward()                                   # the chain rule through the figure\n    optimiser.step()                                  # AdamW update of every tensor\n    return loss.item()\n'],
    ['gen', 'def generate(p, src, max_len=6):\n    out = [1]                                         # <BOS>\n    while len(out) < max_len:\n        next_token = transformer_forward(p, src, out)[-1].argmax().item()\n        if next_token == 2:                           # <EOS>\n            break\n        out.append(next_token)\n    return out[1:]\n'],
    ['', 'vocab = ["<PAD>", "<BOS>", "<EOS>", "I", "love", "AI", "j\'aime", "IA"]\npairs = [([3, 4, 5], [1, 6, 7], [6, 7, 2]),           # I love AI -> j\'aime IA\n         ([3, 4], [1, 6], [6, 2]),                    # I love -> j\'aime\n         ([5], [1, 7], [7, 2])]                       # AI -> IA'],
    ['train', 'p = init_params()\noptimiser = torch.optim.AdamW(p.values(), lr=0.01, betas=(0.9, 0.98), weight_decay=0.02)\nfor step in range(300):\n    loss = training_step(p, optimiser, pairs)\nprint("loss", round(loss, 4))'],
    ['gen', 'print([vocab[i] for i in generate(p, [3, 4, 5])])']
  ];
}
