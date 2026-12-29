{
  /* a valley with a shallow dip on the left and the deepest point on the right */
  const f = x => .03 * x ** 4 - .35 * x * x - .25 * x + 2.2, d = x => .12 * x ** 3 - .7 * x - .25, S = { x: -3.4, h: [-3.4], start: -3.4 };
  const bowl = x => .5 * x * x / 2, bd = x => .5 * x; let kind = 'bowl';
  const F = x => (kind === 'bowl' ? bowl(x) : f(x)), D = x => (kind === 'bowl' ? bd(x) : d(x));
  const P = Plot({ x: [-5, 5], y: [-1, 7], xl: 'The weight w', yl: 'Loss', nx: 10 });
  const Q = Plot({ w: 520, h: 330, x: [-10, 10], y: [-4, 4], xl: 'Weight 1', yl: 'Weight 2', nx: 10, ny: 4 }), G = ([a, b]) => [a / 10, 2 * b], g2 = ([a, b]) => a * a / 20 + b * b; let two = null;
  const levels = [.05, .3, 1, 2.2, 4, 7, 11, 16].map(c => `<ellipse cx="${Q.X(0)}" cy="${Q.Y(0)}" rx="${(Q.X(Math.sqrt(20 * c)) - Q.X(0)).toFixed(1)}" ry="${(Q.Y(0) - Q.Y(Math.sqrt(c))).toFixed(1)}" fill="${COL.one}" fill-opacity=".045" stroke="${COL.one}" stroke-opacity=".4"/>`).reverse().join('');
  lesson('gradient-descent', {
    lede: 'You are on a hillside in thick fog and want to reach the valley. Feel the slope under your feet, take a step down, repeat.', needs: ['linear-regression'],
    why: { h: 'What do you do when there is no formula?', html: `
<p>For a straight line, algebra handed us the best answer. Put one curve into the model and the algebra stops working: you can still write down the equations, but nobody can solve them. A language model has billions of weights. There is no page of algebra at the end of that road.</p>
<p>We can still do something humbler. For any setting of the weights we can compute the loss. We can also compute its <b>slope</b>: if I nudge this weight up a little, does the loss go up or down, and how fast?</p>
<p>That is enough. If up makes it worse, go down. If up makes it better, go up. Then look again.</p>
${guessBox('Walking takes too long, so you make every step ten times longer. What could go wrong?', ['Nothing. You arrive ten times sooner', 'You can jump right over the valley and land higher than you started', 'The slope gets steeper'], 1, 'The step is based on the slope where you stand. Take a long one, and by the time you land the ground is different. Set the rate above 4 on the plain bowl in the lab and watch it fly apart.')}` },
    build: { h: 'One line of arithmetic, repeated', html: R`
<p>The whole method fits in one line. The new weight is the old weight, minus the slope, times a small number:</p>
$$w\leftarrow w-\alpha\cdot\cM{\frac{\partial\mathcal L}{\partial w}}$$
<p><b>Why minus?</b> A positive slope means the loss rises to the right. You want lower, so go left. A negative slope means it falls to the right, and subtracting a negative number moves you right. The minus sign gets both cases right.</p>
<p><b>Why does it slow down by itself?</b> The step is proportional to the slope, and near the bottom of a valley the slope fades to nothing. So the steps shrink as you arrive.</p>
<p>The small number $\alpha$ is the <b>learning rate</b>. It is the one knob you have to choose yourself, and it matters more than almost anything else. Too small, and you creep. Too large, and you leap from one side of the valley to the other, each time a little higher.</p>
<h3>With many weights</h3>
<p>Every weight has its own slope. Put them in a list and you have the <b>gradient</b>, an arrow that points straight uphill. Step the opposite way, all weights at once. This is the same rule in more directions.</p>
<p>Real losses are not round bowls. They look more like long, narrow ravines, steep across and nearly flat along. Plain descent then zigzags between the walls and hardly moves along the floor. <b>Momentum</b> helps: remember your previous steps and keep some of their speed, like a heavy ball. The zigzags cancel each other out, and the slow drift along the floor adds up.</p>
${note('Stochastic gradient descent, or SGD, uses a handful of examples for each step instead of all of them. The slope is noisier, but you get thousands of steps for the price of one.')}` },
    lab: { h: 'Walk into the valley', html: `${lab('l6', svgBox('l6-svg', 'Loss as a curve over one weight, with the steps taken so far'), `${bar(btn('step', 'Step once', 'go'), btn('ten', 'Ten steps'), btn('reset', 'Start over', 'quiet'))}${field('Landscape', seg('l6k', [['bowl', 'A plain bowl'], ['two', 'Two valleys']], 'bowl', 'landscape'))}${slider('l6-a', 'Rate $\\alpha$', .05, 4.5, .05, .4, 'learning rate')}${slider('l6-x', 'Start at', -4.5, 4.5, .1, -3.4, 'starting weight')}${statBox('l6-st')}${say('l6-t')}`, ['On the plain bowl, compare 0.1, 1.5, 3.5 and 4.2. The same rule creeps, arrives, bounces and explodes.', 'On two valleys, start left and then right. You always end in the valley you started in, even if the other is deeper.'])}
<h3>A narrow ravine, seen from above</h3>
<p>The rings join points with the same loss. The lowest point is in the middle. Both walkers start at the same place and use the same rate.</p>
${lab('l6b', svgBox('l6-map', 'Two walkers in a narrow ravine', 520, 330), `${bar(btn('go', 'Walk 60 steps', 'go'), btn('clear', 'Clear', 'quiet'))}${slider('l6-r', 'Rate $\\alpha$', .02, 1.05, .01, .3, 'learning rate for both')}${slider('l6-m', 'Momentum', .5, .97, .01, .85, 'share of the old speed that is kept')}${statBox('l6-s2')}${legend([[COL.zero, 'plain'], [COL.one, 'with momentum']])}`, ['Near 0.95, plain descent bounces between the walls.', 'With momentum, the same rate runs along the floor. Too much of it overshoots and circles back.'])}` },
    hand: { h: 'Three steps on paper', html: R`<p>Take the simplest valley there is, $\mathcal L=w^2$. Its slope is $2w$ and its lowest point is at 0. Start at $w=4$ with $\alpha=0.25$.</p>${hand('h6', [
      ['Step 1', R`<p>The slope at 4 is $2\times4=8$.</p>$$w=4-0.25\times8=2$$`], ['Step 2', R`<p>The slope at 2 is 4.</p>$$w=2-0.25\times4=1$$<p>Half the slope, half the step.</p>`], ['Step 3', R`$$w=1-0.25\times2=0.5$$<p>Each step halves the distance. After ten steps we are at $4/2^{10}=${num(4 / 1024, 3)}$.</p>`],
      ['Now with α = 1.1', R`$$w=4-1.1\times8=${num(4 - 8.8, 1)}\qquad w=-4.8-1.1\times(-9.6)=${num(-4.8 + 10.56, 2)}$$<p>It jumps across zero and lands further away each time. This is what “the loss exploded” means.</p>`]])}` },
    maths: { parts: [
      ['Why going against the gradient is the fastest way down', R`<p>For a tiny step $\mathbf s$, the loss changes by about $\nabla\mathcal L\cdot\mathbf s$, which is a dot product: $\|\nabla\mathcal L\|\,\|\mathbf s\|\cos\theta$. For a fixed step length it is smallest when $\cos\theta=-1$, that is, when the step points exactly against the gradient. $\square$</p><p>“Tiny” is doing real work in that sentence. The rule is only honest close to where you stand, which is why the rate cannot be large.</p>`],
      ['Exactly how large may the rate be?', () => { const a = $('#l6-a') ? val('l6-a') : .4; return proof(R`<p>On a bowl $\mathcal L=\frac c2w^2$ the slope is $cw$. So each step multiplies the weight by a fixed factor:</p>$$${aligned([R`w_{t+1}&=w_t-\alpha c\,w_t=(1-\alpha c)\,w_t`, R`w_t&=(1-\alpha c)^t\,w_0`])}$$<p>This shrinks to zero only when $|1-\alpha c|<1$, that is</p>$$0<\alpha<\frac2c$$<p>At $\alpha=1/c$ it arrives in one step. Between $1/c$ and $2/c$ it bounces but still arrives. In a ravine, the steepest direction sets the limit and the flattest one sets the speed. That mismatch is why ravines are slow. $\square$</p>`, R`<p>The bowl in the lab has $c=0.5$, so the limit is $2/0.5=4$. Your rate is ${num(a, 2)}.</p>$$1-\alpha c=1-${num(a, 2)}\cdot0.5=\boxed{${num(1 - a * .5, 3)}}$$<p>${Math.abs(1 - a * .5) < 1 ? `After 10 steps, ${num(Math.abs(1 - a * .5) ** 10 * 100, 1)}% of the distance is left.` : 'Its size is 1 or more, so it never arrives.'}</p>`); }],
      ['Momentum, written out', R`$$${aligned([R`\mathbf v&\leftarrow\beta\,\mathbf v+\nabla\mathcal L`, R`\mathbf w&\leftarrow\mathbf w-\alpha\,\mathbf v`])}$$<p>If the slope stays the same, the speed builds up to $\nabla\mathcal L\,(1+\beta+\beta^2+\cdots)=\frac{\nabla\mathcal L}{1-\beta}$. With $\beta=0.9$ that is ten times the plain step. If the slope flips sign at every step, the terms $1-\beta+\beta^2-\cdots=\frac1{1+\beta}$ nearly halve it. So momentum speeds up steady directions and calms jittery ones.</p>`]] },
    code: { programs: [{ name: 'PyTorch', tabs: [
      ['Data', `import torch

x = torch.tensor([1, 2, 3.5, 5, 6.5, 8])
y = torch.tensor([32., 41, 48, 60, 69, 83])

w = torch.zeros(1, requires_grad=True)   # PyTorch will track slopes for these
b = torch.zeros(1, requires_grad=True)`, 'The exam scores from lesson 5 again, so you can compare the answers.'],
      ['Train', `optimiser = torch.optim.SGD([w, b], lr=0.01, momentum=0.9)

for step in range(500):
    loss = ((w * x + b - y) ** 2).mean()
    optimiser.zero_grad()     # forget the old slopes
    loss.backward()           # work out the new ones
    optimiser.step()          # take one step downhill
    if step % 100 == 0:
        print(step, round(loss.item(), 2))`, 'These four lines (loss, zero, backward, step) are the heart of every training program, including the ones for language models.'],
      ['Use', `print(round(w.item(), 2), round(b.item(), 2))
print("5 hours:", round((w * 5 + b).item(), 1))`, 'The same line as scikit-learn found.']] }] },
    check: [
      { q: 'The slope of the loss at your weight is −3. Which way should the weight move?', o: ['Down (to the left)', 'Up (to the right)', 'It should stay'], a: 1, why: 'A negative slope means the loss falls as the weight grows. The rule agrees: $w-\\alpha\\cdot(-3)=w+3\\alpha$.', go: ['l6', 'Start on the left and step'] },
      { q: 'The loss goes 10, 14, 25, 60, 300. What should you try first?', o: ['More steps', 'A smaller learning rate', 'A larger learning rate'], a: 1, why: 'Growing like that means every step overshoots by more than the one before. Dividing the rate by 10 is the usual first move.', go: ['l6', 'Make it happen on purpose'] },
      { q: 'Why do the steps get shorter near the bottom, although the learning rate never changes?', o: ['The computer gets tired of moving', 'The slope itself gets smaller', 'Momentum brakes'], a: 1, why: 'The step is rate times slope, and the ground flattens out near the lowest point.' }],
    init(el) {
      const svg = $('#l6-svg'), a = () => val('l6-a'), ok = v => Number.isFinite(v) && Math.abs(v) < 1e6;
      const draw = () => {
        const L = F(S.x), s = D(S.x), out = Math.abs(S.x) > 5, h = S.h.slice(-40);
        svg.innerHTML = P.draw(P.line(F, COL.ink) + h.map((x, i) => (i ? `<path d="M${P.X(h[i - 1])} ${P.Y(F(h[i - 1]))}L${P.X(x)} ${P.Y(F(x))}" stroke="${COL.zero}" stroke-width="1.5" opacity=".6"/>` : '') + `<circle cx="${P.X(x)}" cy="${P.Y(F(x))}" r="4" fill="${COL.zero}" opacity=".55"/>`).join('') + `<path d="M${P.X(S.x - 1)} ${P.Y(L - s)}L${P.X(S.x + 1)} ${P.Y(L + s)}" stroke="${COL.loss}" stroke-width="2"/>` + `<circle cx="${P.X(S.x)}" cy="${P.Y(L)}" r="9" fill="${COL.accent}" stroke="${COL.paper}" stroke-width="2"/>`);
        $('#l6-st').innerHTML = stats([[S.h.length - 1, 'steps'], [ok(S.x) ? plain(S.x, 2) : '∞', 'weight'], [ok(L) ? plain(L, 2) : '∞', 'loss', 'hot'], [ok(s) ? plain(s, 2) : '∞', 'slope']]);
        const st = a() * Math.abs(s); $('#l6-t').innerHTML = out ? '<b>It has left the page.</b> Each jump lands on steeper ground, so the next jump is longer still. Lower the rate.' : Math.abs(s) < .02 ? `<b>Arrived.</b> The ground is flat here${kind === 'two' && S.x < 0 ? ', but there is a deeper valley on the right that this walker will never see' : ''}.` : `Next step: ${plain(a(), 2)} × ${plain(Math.abs(s), 2)} = ${plain(st, 2)} to the ${s > 0 ? 'left' : 'right'}.`;
      };
      const back = () => { S.x = val('l6-x'); S.h = [S.x]; draw(); }, step = n => { for (let i = 0; i < n && Math.abs(S.x) < 1e5; i++) { S.x -= a() * D(S.x); S.h.push(S.x); } draw(); };
      onAct($('#l6'), { step: () => step(1), ten: () => step(10), reset: back }); onSeg($('#l6'), 'l6k', v => { kind = v; $('#l6-a').max = v === 'bowl' ? 4.5 : 1.2; $('#l6-a').value = .4; setOut('l6-a', '0.40'); back(); });
      onSlide(['l6-a'], draw); onSlide(['l6-x'], back);
      const map = k => {
        const w = t => `<path d="${linePath(t.map(p => [Q.X(p[0]), Q.Y(clamp(p[1], -9, 9))]))}" fill="none" stroke-width="2"`;
        $('#l6-map').innerHTML = Q.draw(levels + (two ? w(two[0].slice(0, k)) + ` stroke="${COL.zero}"/>` + w(two[1].slice(0, k)) + ` stroke="${COL.one}"/>` + two.map((t, i) => { const p = t[Math.min(k, t.length) - 1]; return `<circle cx="${Q.X(p[0])}" cy="${Q.Y(p[1])}" r="7" fill="${i ? COL.one : COL.zero}" stroke="${COL.paper}" stroke-width="1.5"/>`; }).join('') : `<circle cx="${Q.X(-9)}" cy="${Q.Y(2.6)}" r="7" fill="${COL.ink}"/>`));
        if (two) $('#l6-s2').innerHTML = stats(two.map((t, i) => { const v = g2(t[Math.min(k, t.length) - 1]); return [v > 999 ? 'huge' : v.toFixed(2), i ? 'loss with momentum' : 'loss, plain', i ? '' : 'hot']; }));
      };
      let shown = 61; const r2 = runner(null, () => { shown++; map(shown); return shown < 61; });
      const walk = anim => { two = [ML.OPT.sgd(val('l6-r')), ML.OPT.momentum(val('l6-r'), val('l6-m'))].map(o => { let p = [-9, 2.6]; const t = [p]; for (let i = 0; i < 60; i++) { p = o(p, G(p)); t.push(p); } return t; }); r2.stop(); if (anim && !REDUCED) { shown = 1; r2.toggle(); } else map(61); };
      onAct($('#l6b'), { go: () => walk(true), clear() { two = null; r2.stop(); $('#l6-s2').innerHTML = ''; map(1); } }); onSlide(['l6-r', 'l6-m'], () => (two ? walk(false) : map(1))); initHand('h6');
    }
  });
}
