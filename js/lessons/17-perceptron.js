{
  const SETS = {
    and: { n: 'AND', p: [[0, 0, 0], [0, 1, 0], [1, 0, 0], [1, 1, 1]], a: 'The first input', b: 'The second input', r: [-.6, 1.6] },
    or: { n: 'OR', p: [[0, 0, 0], [0, 1, 1], [1, 0, 1], [1, 1, 1]], a: 'The first input', b: 'The second input', r: [-.6, 1.6] },
    xor: { n: 'XOR', p: [[0, 0, 0], [0, 1, 1], [1, 0, 1], [1, 1, 0]], a: 'The first input', b: 'The second input', r: [-.6, 1.6] },
    pets: { n: 'Cats and dogs', p: (() => { const u = ML.rng(6), a = []; for (let i = 0; i < 20; i++) { const c = i % 2; a.push([(c ? 1.2 : -1.2) + .62 * ML.gauss(u), (c ? .9 : -.9) + .75 * ML.gauss(u), c]); } return a; })(), a: 'Weight (scaled)', b: 'Snout length (scaled)', r: [-3.2, 3.2] }
  };
  const S = { set: 'and', w: [0, 0, 0], i: 0, last: null, hist: [], bad: 0, round: 0, clean: 0, tot: 0 }, data = () => SETS[S.set].p, pred = (w, r) => (w[0] * r[0] + w[1] * r[1] + w[2] >= 0 ? 1 : 0);
  const IN = [['The band is good', 3], ['A friend comes along', 2], ['It rains', -2]];
  /* AND by hand, computed by the same function as the lab */
  const HAND = (() => { let w = [0, 0, 0]; const out = []; for (let e = 0; e < 20; e++) { let m = 0; for (const r of SETS.and.p) { const s = ML.percStep(w, r, 1); if (s.e) m++; out.push({ r, ...s, w, nw: s.w, round: e + 1 }); w = s.w; } if (!m) break; } return { out, w }; })();
  const vec = w => `(${w.map(v => plain(v, Number.isInteger(v) ? 0 : 1)).join(', ')})`, tv = w => `(${w.map(v => num(v, Number.isInteger(v) ? 0 : 1)).join(R`,\,`)})`;
  lesson('perceptron', {
    lede: 'One neuron. It adds up some evidence, compares it with a bar, and says yes or no. Everything after this lesson is built from copies of it.', needs: ['data-maths', 'gradient-descent'],
    why: { h: 'Shall we go to the concert?', html: `
<p>You are deciding about tonight. The band is good: that speaks for going. A friend is coming: that too, though a bit less. It is raining: that speaks against. Without noticing, you give each reason a weight, add them up, and go if the total is high enough.</p>
<p>In 1958 the psychologist Frank Rosenblatt built a machine that did exactly this, and called it the <b>perceptron</b>. The clever part was not the adding. It was that the machine could find the weights by itself: show it an example, let it guess, and correct it when it is wrong.</p>
<p>In lesson 2 a person wrote the rules. Here nobody does. We only say “right” or “wrong”.</p>
${guessBox('The machine guesses, and the guess is <b>right</b>. What should happen to the weights?', ['They should grow, as a reward', 'Nothing', 'They should shrink a little'], 1, 'The perceptron learns only from mistakes. When all guesses are right it stops changing. You will see “no change” in the lab.')}` },
    build: { h: 'Inputs, weights, a bias, and a yes or no', html: R`
<h3>1. Weigh the evidence</h3>
<p>Each input is a number: 1 for “it rains”, 0 for “it does not”, or a measurement. Each has a <b>weight</b>. Positive means “speaks for yes”, negative means “speaks for no”, and the size says how strongly. Multiply and add. This is the dot product from lesson 3:</p>
$$z=w_1x_1+w_2x_2+\dots+b$$
<h3>2. The bias: how easily convinced?</h3>
<p>The lone $b$ is the <b>bias</b>. It is there before any evidence arrives. Someone who hates going out has a bias of −4 and needs strong reasons. A party person has +2 and goes unless something speaks against it.</p>
<h3>3. Decide</h3>
<p>If $z$ is zero or more, answer 1, otherwise 0. This is the <b>step function</b>.</p>
<h3>What it looks like on paper</h3>
<p>With two inputs, every case is a point on a map. The places where $z=0$ form a straight line. On one side of it the answer is always yes, on the other always no. So a neuron <em>is</em> a line with a preferred side. The weights $(w_1,w_2)$ are an arrow standing at a right angle to the line and pointing to the yes side. The bias slides the line without turning it.</p>
<h3>How it learns</h3>
<p>Take one example and let the neuron guess. Compare:</p>
<ul class="plain"><li><b>Right:</b> do nothing.</li><li><b>It said no, but should have said yes:</b> the total was too low. Add the example to the weights, so that next time this example scores higher.</li><li><b>It said yes, but should have said no:</b> subtract the example from the weights.</li></ul>
<p>All three cases fit in one line, because (truth − guess) is 0, +1 or −1:</p>
$$\mathbf w\leftarrow\mathbf w+\alpha\,(\cM{y-\hat y})\,\mathbf x,\qquad b\leftarrow b+\alpha\,(\cM{y-\hat y})$$
<p>Then take the next example. When you reach the end of the list, start again. One pass through all examples is an <b>epoch</b>.</p>
${note('The name neuron comes from a rough likeness: a nerve cell also collects signals and fires above a threshold. The likeness ends about there.')}` },
    lab: { h: 'Be the neuron, then teach it', html: `<p>First, one decision. Switch the reasons on and off, and change how much each one matters to you.</p>${lab('l17a', svgBox('l17-n', 'A neuron with three inputs', 520, 330), `${IN.map((q, i) => `<div class="inrow"><label class="ck"><input type="checkbox" id="l17-x${i}"${i < 1 || i === 2 ? ' checked' : ''}> ${q[0]}</label></div>${slider(`l17-w${i}`, 'Weight', -5, 5, .5, q[1], `weight of: ${q[0]}`)}`).join('')}${slider('l17-w3', 'Bias', -6, 6, .5, -2, 'bias')}${say('l17-t')}`)}
<h3>Now let it learn</h3><p>Press <b>Next example</b> and watch the line move only when the guess is wrong. The arrow shows the weights.</p>${lab('l17', svgBox('l17-svg', 'Examples and the line of the neuron', 480, 430) + classLegend('should say 1', 'should say 0'), `${bar(btn('step', 'Next example', 'go'), btn('run', 'Train'), btn('reset', 'Reset', 'quiet'))}${field('Teach it', seg('l17s', Object.entries(SETS).map(([k, v]) => [k, v.n]), 'and', 'task'))}${slider('l17-a', 'Rate $\\alpha$', .1, 1, .1, 1, 'learning rate')}<div class="calc" id="l17-calc" role="status"></div>${statBox('l17-st')}<div id="l17-h"></div>`, ['AND and OR settle after a few rounds, and then nothing changes any more.', 'XOR never settles. The line jumps around for as long as you let it.', 'On cats and dogs the first line without mistakes is good enough. It may pass very close to a dot, because the neuron does not care about margins. Lesson 11 does.'])}
<h3>The XOR wall</h3><p>Exclusive or: yes if exactly one of the two is on, as with two light switches for one lamp. Turn and move the line yourself, and try to get all four right.</p>${lab('l17x', svgBox('l17-xs', 'The four XOR cases and a line you control', 400, 360), `${slider('l17-an', 'Turn', 0, 355, 5, 45, 'angle of the line')}${slider('l17-of', 'Slide', -1.5, 1.5, .05, 0, 'position of the line')}${statBox('l17-s3')}<p>Three is the most anyone will ever get, and the proof is below. In 1969 Marvin Minsky and Seymour Papert published this limit, and much of the interest in neural networks faded for years. The way out is a second layer, in <a href="#mlp">lesson 19</a>.</p>`)}` },
    hand: { h: 'Teach a neuron AND, by hand', html: R`<p>AND says 1 only if both inputs are 1. Start with all weights at 0 and $\alpha=1$. Remember that $z=0$ counts as yes.</p>${hand('h17', [
      ...HAND.out.slice(0, 4).map((s, i) => [`Round 1, example (${s.r[0]}, ${s.r[1]})`, R`<p>Weights and bias are $${tv(s.w)}$, so $z=${num(s.z, 0)}$ and it says ${s.p}. It should say ${s.r[2]}. ${s.e ? R`<b>Wrong</b>, so ${s.e > 0 ? 'add' : 'subtract'} the example and 1 for the bias:</p>$$(w_1,w_2,b)=${tv(s.nw)}$$` : 'Right, so nothing changes.</p>'}`]),
      ['And so on', R`<p>It repeats until a full round passes without a mistake. That takes ${HAND.out.at(-1).round} rounds and ${HAND.out.filter(s => s.e).length} corrections, and it ends at</p>$$(w_1,w_2,b)=\boxed{${tv(HAND.w)}}$$`],
      ['Check it', R`<p>${SETS.and.p.map(r => R`$(${r[0]},${r[1]})$ gives $z=${num(HAND.w[0] * r[0] + HAND.w[1] * r[1] + HAND.w[2], 0)}$, so ${pred(HAND.w, r)}`).join('. ')}. All four are right. In the lab, choose AND with rate 1 and you get the same path.</p>`]])}` },
    maths: { parts: [
      ['The weights stand at a right angle to the line', R`<p>Take two points $\mathbf p$ and $\mathbf q$ on the line, so $\mathbf w\cdot\mathbf p+b=0$ and $\mathbf w\cdot\mathbf q+b=0$. Subtract:</p>$$\mathbf w\cdot(\mathbf p-\mathbf q)=0$$<p>A dot product of zero means a right angle, and $\mathbf p-\mathbf q$ runs along the line. And if you walk from the line a distance $t$ in the direction of $\mathbf w$, then $z$ rises to $t\|\mathbf w\|>0$. So $\mathbf w$ points to the yes side, and the distance of any point from the line is $z/\|\mathbf w\|$. $\square$</p>${needs('cosine-law', 'why the dot product measures an angle')}`],
      ['A correction always helps with the example it came from', R`<p>Say the neuron said 0 but should have said 1, so $z<0$. After adding the example:</p>$$z'=(\mathbf w+\alpha\mathbf x)\cdot\mathbf x+(b+\alpha)=z+\alpha\,(\|\mathbf x\|^2+1)$$<p>The new total is higher by a positive amount. In the other case it is lower by the same amount. One correction may not be enough, and it can break an earlier example. The next proof shows that this cannot go on for ever.</p>`],
      ['If some line works, the perceptron will find one', R`<p>To shorten the writing, attach a 1 to every example, so the bias is just another weight. Flip the sign of all examples that should say 0. Now “correct” always means $\mathbf w\cdot\mathbf x>0$, and every correction is $\mathbf w\leftarrow\mathbf w+\mathbf x$. Suppose there is a perfect direction $\mathbf u$ of length 1 with $\mathbf u\cdot\mathbf x\ge\gamma>0$ for all examples, and all examples have length at most $R$. Start at $\mathbf w=\mathbf 0$.</p>
<p><b>The weights keep moving towards the solution.</b> Each correction adds at least $\gamma$ to $\mathbf u\cdot\mathbf w$. After $k$ corrections:</p>$$\mathbf u\cdot\mathbf w\ge k\gamma$$
<p><b>But they cannot grow fast.</b> A correction only happens when $\mathbf w\cdot\mathbf x\le0$:</p>$$\|\mathbf w+\mathbf x\|^2=\|\mathbf w\|^2+2\,\underbrace{\mathbf w\cdot\mathbf x}_{\le0}+\|\mathbf x\|^2\le\|\mathbf w\|^2+R^2\;\Rightarrow\;\|\mathbf w\|\le\sqrt k\,R$$
<p><b>Put them together.</b> Since $\mathbf u$ has length 1, $\mathbf u\cdot\mathbf w\le\|\mathbf w\|$:</p>$$k\gamma\le\sqrt k\,R\;\Rightarrow\;k\le\frac{R^2}{\gamma^2}$$<p>So there is a fixed limit on the number of mistakes. A wide gap between the groups (large $\gamma$) means few. This is Novikoff's theorem from 1962. $\square$</p>`],
      ['No line can do XOR', R`<p>Suppose weights existed. The four cases demand:</p>$$${aligned([R`(0,0)\to0:&\quad b<0`, R`(1,0)\to1:&\quad w_1+b\ge0`, R`(0,1)\to1:&\quad w_2+b\ge0`, R`(1,1)\to0:&\quad w_1+w_2+b<0`])}$$<p>Add the two in the middle: $w_1+w_2+2b\ge0$. Subtract $b$, which is negative, so this makes the left side larger: $w_1+w_2+b\ge-b>0$. That contradicts the last line. So no such weights exist. $\square$</p>`],
      ['How this relates to gradient descent', R`<p>The step function is flat everywhere, so its slope is 0 and gradient descent has nothing to follow. The perceptron rule is a clever way around that. Replace the step by a sigmoid and use cross-entropy, and the gradient step from lesson 7 is</p>$$\mathbf w\leftarrow\mathbf w+\alpha\,(y-\hat p)\,\mathbf x$$<p>It is the same rule, except that the miss can now be any number between −1 and 1. That small change is what allows many layers to learn together (lesson 20).</p>`]] },
    code: { programs: [{ name: 'From scratch', tabs: [
      ['Data', `import numpy as np

X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]])    # one row per example
y = np.array([0, 0, 0, 1])                        # AND`, 'Try [0, 1, 1, 0] afterwards. That is XOR.'],
      ['Train', `w, b, rate = np.zeros(2), 0.0, 1.0

for epoch in range(20):
    mistakes = 0
    for x, target in zip(X, y):
        guess = 1 if w @ x + b >= 0 else 0
        error = target - guess             # 0, +1 or -1
        w += rate * error * x
        b += rate * error
        mistakes += error != 0
    print(epoch + 1, w, b, "mistakes:", mistakes)
    if mistakes == 0:
        break`, 'The two update lines are the whole learning rule. The path is the same as in the worked example.'],
      ['Use', `for x in X:
    print(x, "->", int(w @ x + b >= 0))`, 'One dot product and one comparison.']] },
    { name: 'scikit-learn', tabs: [
      ['Data', `from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split

X, y = load_breast_cancer(return_X_y=True)
X_train, X_test, y_train, y_test = train_test_split(X, y, random_state=0)`, 'Thirty inputs instead of two. The “line” is now a flat sheet in 30 dimensions, but the arithmetic is the same.'],
      ['Train', `from sklearn.linear_model import Perceptron
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

model = make_pipeline(StandardScaler(), Perceptron(random_state=0))
model.fit(X_train, y_train)`, 'The class is still in the library, more than 65 years after Rosenblatt.'],
      ['Use', `print("right on new samples:", round(model.score(X_test, y_test), 3))`, 'A single neuron does surprisingly well here, because the two groups are nearly separable.']] }] },
    check: [
      { q: 'You raise the bias from −2 to +3 and leave the weights alone. What happens to the line?', o: ['It turns', 'It slides, and the yes side gets bigger', 'Nothing'], a: 1, why: 'The direction of the line depends only on the weights. A higher bias means less evidence is needed for a yes.', go: ['l17a', 'Move the bias'] },
      { q: 'The neuron says 1 but should say 0. The input was (2, −1) and the rate is 1. What happens to the weights?', o: ['Add (2, −1)', 'Subtract (2, −1)', 'Set them to 0'], a: 1, why: 'Truth minus guess is $0-1=-1$. So $\\mathbf w$ changes by $-1\\cdot(2,-1)=(-2,+1)$, and this input scores lower next time.', go: ['l17', 'Step through some mistakes'] },
      { q: 'After 1,000 rounds on some data the perceptron still makes mistakes. What is the most likely reason?', o: ['No straight line separates the groups', 'The learning rate is too small', 'It needs a million rounds'], a: 0, why: 'If a line exists, the number of corrections has a limit. A smaller rate only scales everything when you start from zero, and changes no decision.', go: ['l17x', 'Try the XOR wall yourself'] },
      { q: 'How is the perceptron different from logistic regression?', o: ['It uses a line, the other a curve', 'Its answer is a hard yes or no, so it cannot say how sure it is', 'It needs no weights'], a: 1, why: 'Both have a straight boundary. But the smooth sigmoid gives a chance, and a slope that gradient descent can follow.' }],
    init() {
      const N = () => {
        const x = [0, 1, 2].map(i => ($('#l17-x' + i).checked ? 1 : 0)), w = [0, 1, 2, 3].map(i => val('l17-w' + i)), z = ML.dot(x, w.slice(0, 3)) + w[3], y = z >= 0, Y = [50, 130, 210];
        $('#l17-n').innerHTML = x.map((v, i) => { const c = !v ? COL.edge : w[i] > 0 ? COL.one : w[i] < 0 ? COL.zero : COL.edge; return `<path d="M150 ${Y[i]}L268 150" stroke="${c}" stroke-width="${1 + Math.abs(w[i]) * (v ? 1.5 : .4)}"/><circle cx="128" cy="${Y[i]}" r="22" fill="${v ? COL.oneBg : COL.paper}" stroke="${v ? COL.one : COL.edge}" stroke-width="2"/><text x="128" y="${Y[i] + 6}" text-anchor="middle" font-size="17">${v}</text><text x="98" y="${Y[i] + 5}" text-anchor="end" font-size="14">${['band', 'friend', 'rain'][i]}</text><text x="${[212, 196, 212][i]}" y="${[78, 134, 236][i]}" text-anchor="${i === 1 ? 'middle' : 'start'}" font-size="14">× ${plain(w[i], 1)}</text>`; }).join('') + `<path d="M298 240V184" stroke="${COL.edge}" stroke-width="2"/><text x="298" y="260" text-anchor="middle" font-size="14">bias ${plain(w[3], 1)}</text><path d="M330 150H398" stroke="${COL.ink}" stroke-width="2"/><circle cx="298" cy="150" r="33" fill="${COL.paper}" stroke="${COL.ink}" stroke-width="2"/><text x="298" y="156" text-anchor="middle" font-size="18" font-weight="600">${plain(z, 1)}</text><circle cx="430" cy="150" r="32" fill="${y ? COL.one : COL.paper}" stroke="${y ? COL.one : COL.zero}" stroke-width="2.5"/><text x="430" y="156" text-anchor="middle" font-size="17" style="fill:${y ? COL.paper : COL.ink}">${y ? 'Go' : 'Stay'}</text><text x="298" y="100" text-anchor="middle" font-size="14">sum</text><text x="430" y="100" text-anchor="middle" font-size="14">0 or more?</text>`;
        $('#l17-t').innerHTML = `${[...x.map((v, i) => (v ? plain(w[i], 1) : null)).filter(v => v !== null), plain(w[3], 1)].join(' + ').replace(/\+ −/g, '− ')} = <b>${plain(z, 1)}</b>, so ${y ? 'go' : 'stay at home'}.`;
      };
      onSlide(['l17-w0', 'l17-w1', 'l17-w2', 'l17-w3'], N); [0, 1, 2].forEach(i => $('#l17-x' + i).addEventListener('change', N));

      const host = $('#l17'); let P;
      const lineOf = (P_, w, c, o = '') => { const [a, b, d] = w, L = 40; if (Math.hypot(a, b) < 1e-9) return ''; const n = a * a + b * b, x0 = -a * d / n, y0 = -b * d / n, u = [-b / Math.sqrt(n), a / Math.sqrt(n)]; return `<path d="M${P_.X(x0 - L * u[0])} ${P_.Y(y0 - L * u[1])}L${P_.X(x0 + L * u[0])} ${P_.Y(y0 + L * u[1])}" stroke="${c}" stroke-width="3" ${o}/>`; };
      const arrow = (P_, w) => { const [a, b, d] = w, n = Math.hypot(a, b); if (n < 1e-9) return ''; const x0 = -a * d / (n * n), y0 = -b * d / (n * n), s = (P_.x[1] - P_.x[0]) * .13, x1 = x0 + a / n * s, y1 = y0 + b / n * s, A = [P_.X(x0), P_.Y(y0)], B = [P_.X(x1), P_.Y(y1)], t = Math.atan2(B[1] - A[1], B[0] - A[0]); return `<path d="M${A}L${B}M${B[0] - 10 * Math.cos(t - .5)} ${B[1] - 10 * Math.sin(t - .5)}L${B}L${B[0] - 10 * Math.cos(t + .5)} ${B[1] - 10 * Math.sin(t + .5)}" fill="none" stroke="${COL.accent}" stroke-width="2.5"/>`; };
      const draw = () => {
        const T = SETS[S.set], w = S.w, cur = S.last ? S.last.k : -1, bad = data().filter(r => pred(w, r) !== r[2]).length; P = Plot({ x: T.r, y: T.r, w: 480, h: 430, xl: T.a, yl: T.b, nx: 5, ny: 5 });
        $('#l17-svg').innerHTML = P.draw((S.last && S.last.e ? lineOf(P, S.last.w0, COL.soft, 'stroke-dasharray="4 6" stroke-opacity=".6"') : '') + lineOf(P, w, COL.accent) + arrow(P, w) + data().map((r, k) => (k === cur ? ring(P.X(r[0]), P.Y(r[1]), 17, COL.ink) : '') + mark(P.X(r[0]), P.Y(r[1]), r[2], T.n === 'Cats and dogs' ? 6.5 : 9)).join(''), '', region(P, (x, y) => (w[0] * x + w[1] * y + w[2] >= 0 ? 1 : -1)));
        const l = S.last; $('#l17-calc').innerHTML = !l ? '<p>All weights are 0, so the sum is 0 everywhere and it says 1 to everything.</p>' : `<p>Example (${plain(l.r[0], 1)}, ${plain(l.r[1], 1)}): sum = <b>${plain(l.z, 2)}</b>, so it says <b>${l.p}</b>. It should say <b>${l.r[2]}</b>.</p><p>${l.e ? `<b class="bad">Wrong.</b> ${l.e > 0 ? 'Add' : 'Subtract'} the example, times ${plain(val('l17-a'), 1)}.` : '<b class="ok">Right.</b> No change.'}</p>`;
        $('#l17-st').innerHTML = stats([[vec(w.slice(0, 2)), 'weights'], [plain(w[2], Number.isInteger(w[2]) ? 0 : 1), 'bias'], [`${bad} of ${data().length}`, 'wrong now', bad ? 'hot' : 'ok'], [S.round, S.round === 1 ? 'full round' : 'full rounds']]);
        $('#l17-h').innerHTML = S.hist.length > 1 ? `<p class="cap">Mistakes in each round${S.clean ? '. The last round had none, so it is done.' : S.set === 'xor' && S.round > 12 ? '. It keeps going, because no line works.' : ''}</p>${spark(S.hist.slice(-60), { h: 80, color: COL.loss, label: 'Mistakes per round', x: 'round' })}` : '';
      };
      const step = () => { const r = data()[S.i], w0 = S.w, s = ML.percStep(S.w, r, val('l17-a')); S.last = { ...s, r, k: S.i, w0 }; S.w = s.w.map(v => +v.toFixed(10)); if (s.e) { S.bad++; S.tot++; } S.i++; if (S.i === data().length) { S.i = 0; S.round++; S.hist.push(S.bad); S.clean = S.bad === 0; S.bad = 0; } };
      let tick = 0; const run = runner($('[data-act=run]', host), () => { if (++tick % (S.set === 'pets' ? 4 : 9)) return true; step(); draw(); return !S.clean && S.round < 60; });
      const reset = () => { run.stop(); Object.assign(S, { w: [0, 0, 0], i: 0, last: null, hist: [], bad: 0, round: 0, clean: false, tot: 0 }); draw(); };
      onAct(host, { step() { run.stop(); step(); draw(); }, run() { if (S.clean || S.round >= 60) reset(); run.toggle(); }, reset }); onSeg(host, 'l17s', v => { S.set = v; reset(); }); onSlide(['l17-a'], reset);

      const XP = Plot({ x: [-.6, 1.6], y: [-.6, 1.6], w: 400, h: 360, L: 40, xl: 'Switch 1', yl: 'Switch 2', nx: 4, ny: 4 });
      onSlide(['l17-an', 'l17-of'], () => { const t = val('l17-an') * Math.PI / 180, a = Math.cos(t), b = Math.sin(t), w = [a, b, -(a + b) / 2 - val('l17-of')], ok = SETS.xor.p.filter(r => pred(w, r) === r[2]).length; $('#l17-xs').innerHTML = XP.draw(lineOf(XP, w, COL.accent) + arrow(XP, w) + SETS.xor.p.map(r => (pred(w, r) !== r[2] ? ring(XP.X(r[0]), XP.Y(r[1]), 16) : '') + mark(XP.X(r[0]), XP.Y(r[1]), r[2], 9)).join(''), '', region(XP, (x, y) => w[0] * x + w[1] * y + w[2])); $('#l17-s3').innerHTML = stats([[`${ok} of 4`, 'right', ok === 3 ? 'ok' : 'hot']]); }, { 'l17-an': v => `${v}°` }); initHand('h17');
    }
  });
}
