{
  const T = { data: 'arrows', a: [3, 1], b: [2, 3] };
  const P = Plot({ w: 520, h: 420, x: [-5, 5], y: [-4, 4], L: 34, B: 34, nx: 10, ny: 8 });
  const deg = (a, b) => Math.acos(clamp(ML.dot(a, b) / (ML.norm(a) * ML.norm(b) || 1), -1, 1)) * 180 / Math.PI;
  const arrow = (v, c, i, t) => { const x = P.X(v[0]), y = P.Y(v[1]), k = Math.atan2(y - P.Y(0), x - P.X(0)), h = s => `${(x - 13 * Math.cos(k + s)).toFixed(1)} ${(y - 13 * Math.sin(k + s)).toFixed(1)}`; return `<path d="M${P.X(0)} ${P.Y(0)}L${x} ${y}M${h(.45)}L${x} ${y}L${h(-.45)}" fill="none" stroke="${c}" stroke-width="3"/>${i === null ? '' : `<circle cx="${x}" cy="${y}" r="20" fill="transparent" data-p="${i}"/><circle cx="${x}" cy="${y}" r="7" fill="${COL.paper}" stroke="${c}" stroke-width="2.5" data-p="${i}"/>`}<text class="b" x="${x + (x > 440 ? -14 : 12)}" y="${y - 12}" style="fill:${COL.ink}">${t}</text>`; };
  const V = (a, b) => `(${num(a, 1)})(${num(b, 1)})`;
  const RED = COL.loss, HA = [4, 7], HB = [1.5, -.5];
  lesson('data-maths', {
    lede: 'Two ideas carry the whole course: a thing can be written as a list of numbers, and two lists can be compared by multiplying and adding.',
    needs: ['what-is-ai'],
    why: { h: 'A computer cannot look at a student, a song or a cat', html: `
<p>It can only do arithmetic. So the first step of every AI system is to turn the world into numbers, and everything after that depends on how well this was done.</p>
<p>A student might become <span class="badge">(4, 7)</span>: four hours studied, seven hours slept. A song becomes its tempo, loudness and length. A small grey photo becomes one brightness per dot, so 28 by 28 dots become a list of 784 numbers. A list like this is called a <b>vector</b>. One number in it is a <b>feature</b>.</p>
${note('Rows are things, columns are features. That stays true in every lesson here.')}
<p>Put many students under each other and you have a table: one row for each student, one column for each feature. Mathematicians call the table a <b>matrix</b>, but you have been reading them since your first timetable.</p>
${guessBox('Two songs have the lists (3, 1) and (6, 2). Judged by the direction they point in, how similar are they?', ['Not similar: every number is different', 'Exactly the same direction', 'It cannot be known'], 1, 'The second is twice the first, so it points the same way, only further. For many jobs that is what “similar” should mean: the same mix, in a different amount.')}` },
    build: { h: 'One operation does nearly all the work', html: R`
<p>Suppose a teacher scores students like this: each hour of study is worth 1.5 points, and each hour of sleep costs 0.5 (perhaps they oversleep). For a student with 4 hours of study and 7 of sleep, you multiply each number by its worth, then add:</p>
$$4\times1.5+7\times(-0.5)=6-3.5=2.5$$
<p>That is a <b>dot product</b>. Multiply matching pairs, then add up. The student is one list, the teacher's opinion is another list, and the result is a single number saying how well they agree.</p>
<p>The second list deserves its own name, because you will meet it in every lesson: these are the <b>weights</b>. A weight says how much one feature matters, and in which direction. Training a model means finding good weights. Nearly everything else is detail.</p>
<h3>The same thing, seen as arrows</h3>
<p>Two numbers can be drawn as an arrow from the centre of a page: the first number says how far across, the second how far up. Now the dot product has a meaning you can see. Arrows pointing the same way give a big positive number. Arrows at a right angle give zero. Arrows pointing apart give a negative number.</p>
<p>A list of 784 numbers is also an arrow. You cannot picture 784 directions, and neither can anybody else. The arithmetic does not mind.</p>` },
    lab: { h: 'Drag the arrows', html: `${lab('l3-dot', svgBox('l3-svg', 'Two arrows from the centre. Drag their tips.', 520, 420), `${bar(btn('same', 'Same direction', 'small'), btn('right', 'Right angle', 'small'), btn('opp', 'Opposite', 'small'), btn('reset', 'Reset', 'small quiet'))}${statBox('l3-st')}<div id="l3-eq"></div>`, ['The dot product changes sign exactly when the angle passes 90°.', 'Make one arrow twice as long. The dot product doubles, but the <b>cosine</b> stays put. Cosine measures direction only.', 'Can you find a position where the dot product is zero and neither arrow is short?'])}
<h3>Many dot products at once</h3>
<p>Three students and two ways of scoring them need six dot products. Writing them one by one would be tedious, so we put them in a grid. That grid is all “matrix multiplication” is: <b>every row on the left meets every column on the right.</b> Click any result to see its row, its column and its sum.</p>
<div class="lab" id="w0-mul"><div class="bar">${btn('rand', 'New numbers')}${btn('reset', 'Reset', 'quiet')}</div><div id="w0-ex"></div></div>
<p>Look at the sizes. Three rows of <b>2</b> meet <b>2</b> rows of two. The inner sizes have to match, because each pair needs a partner, and then they disappear: ${badge('[3 × 2] · [2 × 2] = [3 × 2]')}. If you can check sizes, you can read any equation in this course.</p>` },
    hand: { h: 'Compare two students with a pencil', html: hand('h3', [
      ['Write them as lists', R`<p>Ana studied 3 hours and slept 4: $\mathbf a=(3,4)$. Ben studied 4 and slept 3: $\mathbf b=(4,3)$.</p>`],
      ['Multiply matching pairs, then add', R`$$\mathbf a\cdot\mathbf b=3\times4+4\times3=12+12=24$$`],
      ['How long is each arrow?', R`<p>Pythagoras: an arrow that goes 3 across and 4 up has length $\sqrt{3^2+4^2}=\sqrt{25}=5$. Ben's is also $\sqrt{16+9}=5$.</p>`],
      ['Divide the lengths out', R`$$\cos\theta=\frac{\mathbf a\cdot\mathbf b}{\|\mathbf a\|\,\|\mathbf b\|}=\frac{24}{5\times5}=\boxed{0.96}$$<p>1 would be exactly the same direction and 0 a right angle. Ana and Ben live very similar lives. The angle between them is about ${deg([3, 4], [4, 3]).toFixed(0)}°.</p>`]]) },
    maths: { intro: 'These four short proofs and the primers under them cover nearly all the maths in the course. Come back when a lesson needs one.', parts: [
      ['Why the dot product knows about angles', R`<p>Work out the squared distance between the two arrow tips in two ways. By Pythagoras, then by the law of cosines:</p>$$${aligned([R`\|\mathbf a-\mathbf b\|^2&=\sum_k(a_k-b_k)^2=\|\mathbf a\|^2+\|\mathbf b\|^2-2\,\mathbf a\cdot\mathbf b`, R`\|\mathbf a-\mathbf b\|^2&=\|\mathbf a\|^2+\|\mathbf b\|^2-2\|\mathbf a\|\|\mathbf b\|\cos\theta`])}$$<p>The left sides are the same, so the right sides are too, and what remains is $\mathbf a\cdot\mathbf b=\|\mathbf a\|\|\mathbf b\|\cos\theta$. $\square$</p>${needs('cosine-law', 'the law of cosines')}`],
      ['Matrix multiplication as a formula', R`$$c_{i,j}=\sum_{k=1}^{m}a_{i,k}\,w_{k,j}$$<p>The sign $\sum$ means “add these up while $k$ goes from 1 to $m$”. So: take row $i$ of the left table and column $j$ of the right one, multiply matching pairs, add. That is the click you made in the lab.</p>${badge('[n × m] · [m × p] = [n × p]')}`],
      ['Why the order of a matrix product matters', R`<p>With numbers, $3\times5=5\times3$. With tables, usually not:</p>$$\begin{bmatrix}1&1\\0&1\end{bmatrix}\begin{bmatrix}1&0\\1&1\end{bmatrix}=\begin{bmatrix}2&1\\1&1\end{bmatrix}\qquad\begin{bmatrix}1&0\\1&1\end{bmatrix}\begin{bmatrix}1&1\\0&1\end{bmatrix}=\begin{bmatrix}1&1\\1&2\end{bmatrix}$$<p>What does survive is grouping: $(\mathbf{AB})\mathbf C=\mathbf A(\mathbf{BC})$. Lesson 18 uses that to show why a neural network without bends is only a line.</p>`],
      ['A slope tells you which way to go', R`<p>Nudge a number a little and see how much the result moves. The ratio is the <b>slope</b>, or derivative. If the slope is positive, going right makes the result bigger, so go left to make it smaller. All training in this course is that sentence, repeated.</p>$$\frac{\text{change in result}}{\text{change in input}}\qquad\text{for }x^2\text{ at }3:\;\frac{3.001^2-3^2}{0.001}=${num((3.001 ** 2 - 9) / .001, 3)}$$${needs('chain-rule', 'slopes and the chain rule')}`]],
      html: `<h3>Maths primers</h3><p>Short pages, each with one small example. Lessons link to them at the moment you need them.</p><ul>${[['logs', 'Logarithms: turning multiplying into adding'], ['probability', 'Probability: shares, “given”, and independence'], ['variance', 'Variance: how spread out something is'], ['chain-rule', 'Slopes and the chain rule'], ['softmax', 'Softmax: scores into chances'], ['cosine-law', 'The law of cosines'], ['choose', 'Counting choices']].map(([i, t]) => `<li><a href="#primer/${i}">${t}</a></li>`).join('')}</ul>` },
    code: { programs: [{ name: 'NumPy', tabs: [
      ['Data', `import numpy as np

# one row per student: hours studied, hours slept
students = np.array([[4, 7],
                     [6, 5],
                     [2, 9]])
print(students.shape)        # (3, 2): 3 students, 2 features`, 'NumPy is the library everybody uses for tables of numbers. When something breaks, print the shape first.'],
      ['Calculate', `weights = np.array([1.5, -0.5])

print(students[0] @ weights)   # one dot product: 2.5
print(students @ weights)      # all three students at once

two_ways = np.array([[1.5, 0.5],
                     [-0.5, 2.0]])
print(students @ two_ways)     # [3 x 2] @ [2 x 2] = [3 x 2]`, 'The @ sign is the dot product. With tables, it does every row against every column.'],
      ['Use', `def cosine(a, b):
    return a @ b / (np.linalg.norm(a) * np.linalg.norm(b))

ana, ben = np.array([3, 4]), np.array([4, 3])
print(round(cosine(ana, ben), 2))   # 0.96`, 'You will use this exact function again to search documents in lesson 31.']] }] },
    check: [
      { q: 'The dot product of two arrows is 0, and neither has length 0. What do you know?', o: ['They point in opposite directions', 'They are the same arrow', 'They are at a right angle'], a: 2, why: 'Neither agrees nor disagrees with the other. Opposite arrows give the most negative value, not zero.', go: ['l3-dot', 'Press “Right angle”'] },
      { q: 'You have 100 photos of 784 numbers each, and want 10 scores for each photo. What size must the table of weights be?', o: ['[784 × 10]', '[100 × 10]', '[10 × 784]'], a: 0, why: '$[100\\times784]\\cdot[784\\times10]=[100\\times10]$. The inner sizes match and disappear. That little table is a complete, if weak, digit reader.', go: ['w0-mul', 'Check with the small grid'] },
      { q: 'A model gives the feature “hours slept” a weight of −0.5. What does that say?', o: ['Sleep is unimportant', 'More sleep pushes the score down', 'The model made an error, because weights must be positive'], a: 1, why: 'The sign is the direction, and the size is how strongly it pushes. A weight near 0 would mean unimportant.' }],
    init(el) {
      const svg = $('#l3-svg'), draw = () => {
        const d = ML.dot(T.a, T.b), an = deg(T.a, T.b), c = ML.norm(T.a) * ML.norm(T.b), sh = d / (ML.norm(T.a) ** 2 || 1), q = [T.a[0] * sh, T.a[1] * sh];
        svg.innerHTML = P.draw(`<path d="M${P.X(T.b[0])} ${P.Y(T.b[1])}L${P.X(q[0])} ${P.Y(q[1])}" stroke="${COL.soft}" stroke-dasharray="4 4"/><path d="M${P.X(0)} ${P.Y(0)}L${P.X(q[0])} ${P.Y(q[1])}" stroke="${d < 0 ? RED : COL.one}" stroke-width="8" opacity=".3"/>${arrow(T.a, COL.one, 0, 'a')}${arrow(T.b, COL.zero, 1, 'b')}`);
        $('#l3-st').innerHTML = stats([[plain(d, 1), 'dot product', d < -.05 ? 'hot' : d > .05 ? 'ok' : ''], [an.toFixed(0) + '°', 'angle'], [plain(c ? d / c : 0, 2), 'cosine']]);
        $('#l3-eq').innerHTML = al(R`\mathbf a\cdot\mathbf b&=${V(T.a[0], T.b[0])}+${V(T.a[1], T.b[1])}`, R`&=\boxed{${num(d, 1)}}`);
      };
      const set = (a, b) => { T.a = a; T.b = b; draw(); };
      draggable(svg, P, { move(i, x, y) { const r = v => Math.round(v * 5) / 5; T[i ? 'b' : 'a'] = [r(x), r(y)]; draw(); } });
      onAct($('#l3-dot'), { same: () => set([2, 1], [4, 2]), right: () => set([3, 1], [-1, 3]), opp: () => set([3, 1], [-3, -1]), reset: () => set([3, 1], [2, 3]) }); draw(); initHand('h3');
      const A0 = [HA, [6, 5], [2, 9]], W0 = [[1.5, .5], [-.5, 2]], mul = (A, W) => mulExplorer($('#w0-ex'), { L: A, Rm: W, C: Toy.raw.matmul(A, W), nL: R`\b{A}`, nR: R`\b{W}`, nC: R`\b{C}`, rows: ['Ana', 'Ben', 'Chai'], outCols: ['focus', 'rest'], rRows: ['studied', 'slept'], sym: ['a', 'w', 'c', 'b'] }); mul(A0, W0);
      const ri = (a, b, s) => Math.round((a + Math.random() * (b - a)) / s) * s;
      onAct($('#w0-mul'), { reset: () => mul(A0, W0), rand: () => mul(A0.map(r => r.map(() => ri(0, 10, 1))), W0.map(r => r.map(() => ri(-2, 2, .5)))) });
    }
  });
}
