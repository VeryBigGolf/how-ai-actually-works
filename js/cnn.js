/* Lesson: CNN. The network is in cnn-model.js, the frame in lesson.js. */
{
  const N = CNN.N, SHOW = 2, C = '77,79,192', pct = x => `${(x * 100).toFixed(0)}%`, name = r => CNN.NAMES[r.best];
  const st0 = st => { if (!st.X) st.X = moved(); /* start from the drawing that fooled the ordinary network */ return st.X; };
  const moved = () => CNN.shift(CNN.START(), 1, 0);
  const ink = X => X.flat().reduce((a, v) => a + v, 0);
  /* a small printed grid. o.on(i, j) gives a class, o.num shows the numbers */
  const grid = (A, cls, label, o = {}) => `<div class="g ${cls}" style="--n:${A[0].length}" role="img" aria-label="${label}">${A.map((r, i) => r.map((v, j) => `<i class="${o.on ? o.on(i, j) : ''}" style="background:${v === null ? '#fff' : o.tone ? o.tone(v) : v ? '#15171c' : '#fff'}">${o.num && v !== null ? plain(v, o.dp || 0) : ''}</i>`).join('')).join('')}</div>`;
  const tone = v => (v > 0 ? `rgba(${C},${Math.min(.1 + v / 9, .85).toFixed(2)})` : '#fff');

  const problem = {
    html() {
      const A = CNN.START(), B = CNN.shift(A, 1, 0), a = CNN.dense(A), b = CNN.dense(B), diff = A.flat().filter((v, i) => v !== B.flat()[i]).length;
      const one = (X, t, r) => `<div><p class="cap"><b>${t}</b></p>${grid(X, 'draw', t)}<p class="says">It says <b class="${name(r) === 'plus' ? '' : 'no'}">${name(r)}</b>, ${pct(r.p[r.best])} sure</p></div>`;
      return split(`<div class="pair cn">${one(A, 'A plus', a)}${one(B, `One square to the right: ${diff} of ${N * N} inputs change`, b)}</div>`,
        guess('This ordinary network trained on centred drawings, with separate weights for every square. Move the drawing and other weights take over.', [['big', 'A bigger network'], ['slide', 'One small filter that slides']]));
    }
  };

  const tryIt = {
    html: () => split(`<div class="cnn"><div><p class="cap"><b>Your drawing.</b> Click squares to change it.</p><div class="g draw pad" style="--n:${N}" role="group" aria-label="Drawing, 8 by 8 squares. Arrow keys move, space paints.">${Array.from({ length: N * N }, (_, k) => `<button type="button" data-k="${k}" tabindex="${k ? -1 : 0}"></button>`).join('')}<span class="win" hidden></span></div></div><div><p class="cap"><b>What the filter finds</b></p><div class="map"></div><p class="cap k">The filter, one of four</p>${grid(CNN.W.K[SHOW], 'ker', 'Filter weights', { num: 1, dp: 1, tone })}</div></div>`,
      `<p class="say">The same nine weights slide over every place, and dark squares are strong matches. This CNN knows only plus, cross and box, so it always picks one.</p><div class="act"><button type="button" class="btn go" data-act="main">Slide the filter</button><button type="button" class="btn quiet" data-act="move">Move the drawing</button>${resetLink}</div><div class="ans" role="status"></div>`),
    init(host, st, used) {
      st0(st); let at = st.done ? 36 : 0, timer = 0;
      const px = $$('.pad button', host), win = $('.win', host), b = $('[data-act="main"]', host);
      const draw = () => {
        px.forEach((e, k) => { const i = Math.floor(k / N), j = k % N, v = st.X[i][j]; e.style.background = v ? '#15171c' : '#fff'; e.setAttribute('aria-pressed', String(!!v)); e.setAttribute('aria-label', `row ${i + 1}, column ${j + 1}`); });
        const r = CNN.run(st.X), M = r.maps[SHOW], q = r.peak[SHOW], done = at >= 36;
        $('.map', host).innerHTML = grid(M.map((s, i) => s.map((v, j) => (i * 6 + j < at ? v : null))), 'fm', done ? 'Feature map, 6 by 6' : 'Feature map, not filled yet', { num: 1, tone, on: (i, j) => (done && i === q.i && j === q.j && ink(st.X) ? 'peak' : '') });
        win.hidden = !(at > 0 && at < 36) && !(done && ink(st.X)); const [wi, wj] = done ? [q.i, q.j] : [Math.floor((at - 1) / 6), (at - 1) % 6]; win.style.setProperty('--i', wi); win.style.setProperty('--j', wj);
        const d = CNN.dense(st.X);
        $('.ans', host).innerHTML = !done ? '' : !ink(st.X) ? '<p>Nothing is drawn, so there is nothing to recognise.</p>' : `<div class="big"><div class="hot"><b>${name(r)}</b>this CNN, ${pct(r.p[r.best])} sure</div><div><b>${name(d)}</b>ordinary network, ${pct(d.p[d.best])} sure</div></div><p class="after">${CNN.isShape(st.X) ? guessed(st, 'slide') : 'This drawing is none of its three shapes, so do not trust the percentage.'}</p>`;
      };
      const stop = () => { clearInterval(timer); timer = 0; b.removeAttribute('aria-disabled'); };
      const clear = () => { stop(); at = 0; draw(); };
      const finish = () => { stop(); at = 36; st.done = true; b.textContent = 'Slide it again'; draw(); used(); };
      onAct(host, {
        main() { if (timer) return; if (REDUCED) return finish(); at = 0; b.setAttribute('aria-disabled', 'true'); timer = setInterval(() => { at++; if (at >= 36) finish(); else draw(); }, 40); },
        /* one square to the right; at the edge it starts again from the left, so no ink is lost */
        move() { const n = ink(st.X); let Y = CNN.shift(st.X, 1, 0); if (ink(Y) < n) { Y = st.X; while (n && ink(CNN.shift(Y, -1, 0)) === n) Y = CNN.shift(Y, -1, 0); } st.X = Y; if (timer) return clear(); draw(); },
        reset() { st.X = moved(); st.done = false; b.textContent = 'Slide the filter'; clear(); }
      });
      const set = (e, v) => { const k = +e.dataset.k; st.X[Math.floor(k / N)][k % N] = v; st.done = false; clear(); };
      const pad = $('.pad', host); let brush = null;
      pad.addEventListener('pointerdown', e => { const t = e.target.closest('button'); if (!t || e.button) return; e.preventDefault(); t.focus(); brush = t.getAttribute('aria-pressed') === 'true' ? 0 : 1; set(t, brush); });
      pad.addEventListener('pointermove', e => { if (brush === null) return; const t = document.elementFromPoint(e.clientX, e.clientY); if (t && t.dataset.k && pad.contains(t) && t.getAttribute('aria-pressed') !== String(!!brush)) set(t, brush); });
      ['pointerup', 'pointercancel'].forEach(t => addEventListener(t, () => { brush = null; }));
      pad.addEventListener('keydown', e => {
        const k = +e.target.dataset.k, i = Math.floor(k / N), j = k % N, to = { ArrowLeft: [i, j - 1], ArrowRight: [i, j + 1], ArrowUp: [i - 1, j], ArrowDown: [i + 1, j] }[e.key];
        if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); return set(e.target, st.X[i][j] ? 0 : 1); }
        if (!to) return; e.preventDefault();
        const n = px[clamp(to[0], 0, N - 1) * N + clamp(to[1], 0, N - 1)]; px.forEach(q => { q.tabIndex = -1; }); n.tabIndex = 0; n.focus();
      });
      st.redraw = draw; draw();
    },
    enter: (host, st) => st.redraw()
  };

  const byHand = (() => {
    const { X, K } = CNN.HAND, S = CNN.conv(X, K, 0), prod = K.map((r, m) => r.map((k, n) => k * X[m][n])), top = Math.max(...S.flat());
    const seen = [[1, 0, 0, 0], [1, 0, 0, 0], [1, 1, 0, 0], [1, 1, 1, 1], [1, 1, 1, 1]];
    const terms = (i, j) => K.flatMap((r, m) => r.map((k, n) => [X[i + m][j + n], k])).filter(t => t[0]).map(([x, k]) => `${x}(${k})`).join('+');
    return {
      html: () => split('<div class="hand"></div>', `<p class="say">The filter looks for a diagonal: 1 where ink should be, −1 where it should not.</p><div class="act"><button type="button" class="btn go" data-act="main">Next step</button>${resetLink}</div><div class="steps">
<p class="stp"><b>Multiply</b> squares by weights: 9 products.</p>
<p class="stp"><b>Add them up:</b> $${terms(0, 0)}=${S[0][0]}$, a match</p>
<p class="stp"><b>Slide one to the right:</b> $${terms(0, 1)}=${S[0][1]}$, no match</p>
<p class="stp"><b>Two more places:</b> ${badge('[4 × 4], [3 × 3] → [2 × 2]')}</p>
<p class="stp"><b>Keep the largest of the four:</b> $${top}$. There is a diagonal.</p></div>`),
      init: (host, st, used) => stepper(host, st, 'step', used, k => {
        const [wi, wj] = k === 3 ? [0, 1] : k > 3 ? [1, 1] : [0, 0], h = seen[k - 1];
        $('.hand', host).innerHTML = `<div><p class="cap">Drawing</p><div class="over">${grid(X, 'h4', 'Drawing, 4 by 4', { num: 1, tone: v => (v ? '#d5d6f0' : '#fff') })}<span class="win" style="--i:${wi};--j:${wj}"></span></div></div><div><p class="cap">Filter</p>${grid(K, 'h3', 'Filter, 3 by 3', { num: 1, tone: v => (v > 0 ? `rgba(${C},.3)` : '#fff') })}</div><div><p class="cap">${k < 3 ? 'Products' : '&nbsp;'}</p>${k < 3 ? grid(prod, 'h3', 'Products', { num: 1, tone: v => (v ? `rgba(${C},.3)` : '#fff') }) : ''}</div><div><p class="cap">Map</p>${grid(S.map((r, i) => r.map((v, j) => (k > 1 && h[i * 2 + j] ? v : null))), 'h2', 'Feature map', { num: 1, tone, on: (i, j) => (k === 5 && S[i][j] === top ? 'peak' : '') })}</div>`;
      })
    };
  })();

  const code = codeScreen([{ name: 'PyTorch', parts: [
    ['Data', `import torch
from torch import nn
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split

digits = load_digits()   # 1797 handwritten digits, 8 x 8 squares
X = torch.tensor(digits.images / 16).float().unsqueeze(1)
y = torch.tensor(digits.target)
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.25, random_state=0)`, 'Real handwriting on the same 8 × 8 grid. Ink is scaled to run from 0 to 1.'],
    ['Train', `torch.manual_seed(0)
model = nn.Sequential(
    nn.Conv2d(1, 32, 3), nn.ReLU(),   # 32 filters slide: 32 maps, 6 x 6
    nn.MaxPool2d(2),                  # largest of every four: 3 x 3
    nn.Flatten(), nn.Linear(32 * 3 * 3, 10))

optimiser = torch.optim.Adam(model.parameters(), lr=0.01)
for step in range(200):
    loss = nn.functional.cross_entropy(model(X_train), y_train)
    optimiser.zero_grad()
    loss.backward()
    optimiser.step()`, 'Nobody writes the filters. Training starts with random ones and improves them 200 times.'],
    ['Use', `model.eval()
with torch.no_grad():
    guess = model(X_test).argmax(dim=1)

print("Right on new digits:", (guess == y_test).float().mean().item())
print("First new digit:", guess[0].item(), "- truth:", y_test[0].item())`, 'argmax picks the digit with the highest score.']
  ] }]);

  /* ---------- the proofs ---------- */
  const drawn = st => (ink(st0(st)) ? { X: st.X, note: 'From your drawing in “Try it”.' } : { X: CNN.START(), note: 'Your drawing is empty, so this uses a plus.' });
  const proofs = [
    { t: 'A filter is an ordinary neuron with two rules added', html(st) {
      const { X, note } = drawn(st), r = CNN.run(X), q = r.peak[SHOW], K = CNN.W.K[SHOW], on = K.flatMap((k, m) => k.map((w, n) => [X[q.i + m][q.j + n], w])).filter(t => t[0]);
      const rows = []; on.forEach((t, i) => { if (i % 4 === 0) rows.push([]); rows[rows.length - 1].push(t[1]); });
      return proof(M(R`<p>An ordinary neuron adds up every square times its own weight, plus $b$. Rule 1: look at only $3\times3$ squares. Rule 2: use the same nine weights $K$ in every place.</p>$$${aligned([R`s&=b+\sum_{\text{all squares}}x\,w`, R`S_{i,j}&=b+\sum_{m=0}^{2}\sum_{n=0}^{2}X_{i+m,\,j+n}\,K_{m,n} \why{rules 1 and 2}`])}$$<p>Then $\operatorname{ReLU}(s)=\max(0,s)$ drops the misses, and the largest value of each map goes on. Some maths books flip the filter first. Networks learn it either way.</p>`),
        M(R`<p>${note} Best place: row ${q.i + 1}, column ${q.j + 1}. Only inked squares count.</p>$$${aligned([...rows.map((g, i) => (i ? R`&\quad${g.map(w => signed(w, 2)).join('')}` : R`S&=${num(CNN.W.b[SHOW], 2)}${g.map(w => signed(w, 2)).join('')}`)), R`&=\boxed{${num(q.v, 2)}}`])}$$<p>${badge('[8 × 8], [3 × 3] → [6 × 6]')}</p>`));
    } },
    { t: 'The size of the map is the number of places the filter fits', html: () => proof(M(R`<p>The picture is $N$ wide and the filter $F$. Count where its left edge can stand: $0,1,\dots,N-F$. That is $N-F+1$ places.</p><p>Adding $P$ empty squares on both sides makes the picture $N+2P$ wide. Moving $S$ squares at a time keeps only places $0,S,2S,\dots$ up to $N+2P-F$.</p>$$\text{size}=\left\lfloor\frac{N+2P-F}{S}\right\rfloor+1$$<p>The brackets $\lfloor\ \rfloor$ mean round down: a place that does not fit is skipped.</p>`),
      M(R`$$${aligned([R`\text{here}&:\;\tfrac{8+0-3}{1}+1=\boxed{6}`, R`P=1&:\;\tfrac{8+2-3}{1}+1=8`, R`S=2&:\;\lfloor2.5\rfloor+1=3`])}$$<p>One empty square around the picture keeps the size at 8.</p>`), 'With 8 squares and a filter of 3') },
    { t: 'Move the drawing, and the map moves with it', html(st) {
      const { X, note } = drawn(st); let Y = CNN.shift(X, 1, 0), way = 'right'; if (ink(Y) < ink(X)) { Y = CNN.shift(X, -1, 0); way = 'left'; }
      const a = CNN.run(X), b = CNN.run(Y), all = CNN.everywhere(), v = r => r.h.map(x => num(x, 2)).join(R`&`);
      return proof(M(R`<p>Move the drawing one square right: $X'_{i,j}=X_{i,j-1}$. Put that into the filter sum.</p>$$${aligned([R`S'_{i,j}&=b+\sum_{m,n}X'_{i+m,\,j+n}K_{m,n}`, R`&=b+\sum_{m,n}X_{i+m,\,(j-1)+n}K_{m,n}`, R`&=S_{i,j-1}`])}$$<p>The map holds the same numbers, one place along. Its largest value is the same too, as long as the drawing stays away from the edges.</p>`),
        M(R`<p>${note} The largest value of the four maps, before and after a step ${way}:</p>$$\begin{array}{cccc}${v(a)}\\[4pt]${v(b)}\end{array}$$<p>Every shape in every place it fits: this CNN gets ${all.cnn} of ${all.n}. The ordinary network gets ${all.dense}, because it only trained on centred drawings. So did the CNN.</p>`));
    } },
    { t: 'Sharing nine weights saves thousands', html: () => { const W = CNN.W, d = 64 * 16 + 16 + 16 * 3 + 3, c = 4 * 10 + 4 * 3 + 3; return proof(M(R`<p>A map has $M^2$ squares, with $M=N-F+1$. An ordinary layer links every map square to all $N^2$ picture squares, and gives each its own $b$. A filter reuses one set.</p>$$${aligned([R`\text{ordinary}&=M^2\,(N^2+1)`, R`\text{filter}&=F^2+1`, R`\text{saving}&=\frac{M^2\,(N^2+1)}{F^2+1}\ \text{times}`])}$$<p>The filter's count has no $N$ in it, so a bigger photo needs no more weights. Fewer weights also need fewer examples.</p>`),
      M(R`$$${aligned([R`\text{ordinary}&=36\cdot65=2340`, R`\text{filter}&=9+1=10`, R`\text{saving}&=\boxed{234}\ \text{times}`])}$$<p>In this lesson, the whole CNN has ${c} weights. The ordinary network has ${d}.</p>`), 'For one 6 × 6 map'); } },
    { t: 'To improve a filter, add up what every place asks for', html(st) {
      const { X, note } = drawn(st), r = CNN.run(X), y = r.p.map((p, i) => [p, i]).sort((a, b) => b[0] - a[0])[1][1], g = CNN.grad(X, y), f = SHOW, d = g.delta[f].flat().reduce((a, v) => a + v, 0), q = r.peak[f];
      return proof(M(R`<p>Let $\delta_{i,j}$ be the slope of the loss for map square $S_{i,j}$. The weight $K_{m,n}$ feeds every map square, so by the chain rule its slope adds over all of them.</p>$$${aligned([R`\frac{\partial\mathcal L}{\partial K_{m,n}}&=\sum_{i,j}\frac{\partial\mathcal L}{\partial S_{i,j}}\cdot\frac{\partial S_{i,j}}{\partial K_{m,n}}`, R`&=\sum_{i,j}\delta_{i,j}\,X_{i+m,\,j+n} \why{K is multiplied by this square}`])}$$<p>Only the largest square of each map was used, so every other $\delta$ is 0. Training moves $K$ a little against this slope.</p>`) + needs('chain-rule', 'the chain rule') + needs('softmax', 'softmax and the loss'),
        M(R`<p>${note} Suppose the right answer was “${CNN.NAMES[y]}”. The filter's best patch times $\delta=${num(d, 2)}$:</p>$$${aligned([R`\frac{\partial\mathcal L}{\partial\mathbf K}&=${num(d, 2)}${bmat(X.slice(q.i, q.i + 3).map(s => s.slice(q.j, q.j + 3)), 0)}`, R`&=${bmat(g.dK[f], 2)}`])}$$<p>${badge('[3 × 3], one slope per weight')}</p>`));
    } }
  ];

  lesson({ id: 'cnn', name: 'CNN', ch: 3, line: 'One small filter reads a picture',
    points: ['Move a drawing one square, and an ordinary network is lost.', 'One small filter slides everywhere, so a moved shape is still found.', 'A filter multiplies, adds, slides, and keeps the best match.', 'In PyTorch, the sliding filter is one line.'],
    screens: [problem, tryIt, byHand, code], proofs });
}
