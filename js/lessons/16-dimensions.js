{
  const u = ML.rng(77), D = Array.from({ length: 40 }, () => { const t = 1.9 * ML.gauss(u), s = .65 * ML.gauss(u); return [5 + t * .83 - s * .56, 5 + t * .56 + s * .83]; }).map(p => p.map(v => clamp(v, .2, 9.8))), PC = ML.pca2(D), deg = r => r * 180 / Math.PI;
  const P = Plot({ x: [0, 10], y: [0, 10], w: 450, h: 430, xl: 'Height (scaled)', yl: 'Arm span (scaled)', L: 46 }), proj = th => { const v = [Math.cos(th), Math.sin(th)]; return D.map(p => (p[0] - PC.m[0]) * v[0] + (p[1] - PC.m[1]) * v[1]); }, vr = a => ML.sum(a.map(x => x * x)) / (a.length - 1);
  const A = (() => { const r = ML.rng(9), a = Array.from({ length: 70 }, (_, i) => (i < 40 ? [3.4 + .75 * ML.gauss(r), 3.6 + .75 * ML.gauss(r)] : [7 + .7 * ML.gauss(r), 6.6 + .7 * ML.gauss(r)])); return [...a, [1.2, 8.6], [8.8, 1.6], [5.2, 9.2]]; })();
  const I = Plot({ x: [0, 10], y: [0, 10], w: 480, h: 430, xl: 'Amount', yl: 'Hour' }), S = { q: 70, cut: [], box: [0, 10, 0, 10], seed: 1 };
  lesson('dimensionality', {
    lede: 'Real data has hundreds of columns, and we can look at two. Here is how to flatten it honestly, and how to find the points that do not belong.', needs: ['clustering', 'data-maths'],
    why: { h: 'You cannot look at 500 columns', html: `
<p>A tailor records twenty measurements for every customer. Many say nearly the same thing: tall people have long arms, long legs and long backs. Twenty numbers, but perhaps only three real facts: tall, wide, and long in the leg.</p>
<p>If you find those facts you can draw the data, train faster, and escape some of the curse of dimensionality. The question is what you lose, because flattening always loses something. A shadow of your hand can look like a dog.</p>
${guessBox('You must describe each customer with a single number. Which one keeps the most information?', ['The column with the largest values', 'The direction in which customers differ most', 'The average of all columns'], 1, 'A number that is the same for everyone tells you nothing. The most useful one spreads people out as far as possible, and spread is variance.')}` },
    build: { h: 'Turn until you see the widest shadow', html: R`
<h3>PCA: the widest shadow</h3>
<p>Shine a lamp on the cloud of points, so each point drops its shadow on a line. Turn the line. At some angles the shadows bunch together, and at one angle they spread the most. That direction is the <b>first principal component</b>. It keeps as much variance as one number can.</p>
<p>The second component is the best remaining direction at a right angle to the first, and so on. Keep the first few and drop the rest. Each comes with a number, its <b>eigenvalue</b>, which is exactly the variance it keeps. So you can say: “these 2 columns hold 85% of the spread”.</p>
<p>What is an eigenvector? Most directions get turned when a matrix acts on them. A few only get longer or shorter. For the covariance matrix, which describes the shape of the cloud, those special directions are the axes of the cloud.</p>
${note('Scale first. In millimetres instead of metres, height would win simply by having bigger numbers.')}
<h3>t-SNE and UMAP: keep the neighbours</h3>
<p>PCA can only turn and flatten. If the data is rolled up like a carpet, no angle shows it flat. t-SNE and UMAP give up on true distances. They only try to keep <em>who is next to whom</em>, and move the points on the page until neighbours sit together. The pictures are beautiful, and easy to misread.</p>
<h3>Isolation Forest: who stands alone?</h3>
<p>Take a map of points and make random cuts, always keeping the piece with your point in it. How many cuts until it is alone? In a crowd it takes many. For a loner in the corner, two or three are enough. Do this with many random trees and average. Few cuts means <b>anomaly</b>. Nobody needs to say what “normal” looks like.</p>` },
    lab: { h: 'Turn the line, catch the odd one', html: `${lab('l16', svgBox('l16-svg', 'A cloud of points and their shadows on a line', 450, 430), `${slider('l16-a', 'Angle', 0, 180, 1, 100, 'angle of the line')}${bar(btn('best', 'Turn to the best angle', 'go'), btn('reset', 'Reset', 'quiet'))}${statBox('l16-st')}${svgBox('l16-1d', 'What one number per person looks like', 520, 90)}`, ['The shadows spread most along the long axis of the cloud.', 'The variance kept and the squared distance lost always add up to the same total. So “widest shadow” and “smallest loss” are the same thing.', 'At a right angle to the best line you get the worst one.'])}
<h3>Isolate a payment</h3><p>Pick a point, then cut at random until it is alone.</p>${lab('l16b', svgBox('l16-iso', 'Payments and random cuts', 480, 430), `${bar(btn('cut', 'Cut once', 'go'), btn('alone', 'Cut until alone'), btn('again', 'Start over', 'quiet'))}${statBox('l16-s2')}${say('l16-t')}${slider('l16-c', 'Raise an alarm above', .4, .8, .01, .6, 'alarm threshold')}`, ['Compare a lonely point with one in a crowd. Try each several times.', 'The score averages 200 random trees. Black rings mark points above the alarm level.', 'A lower alarm level catches more, and accuses more innocent points.'])}
<h3>Which tool for the picture?</h3>${table(['', 'PCA', 't-SNE', 'UMAP'], [['Keeps', 'the largest spread', 'close neighbours', 'close neighbours, and a bit more of the overall layout'], ['Distances between groups', 'meaningful', 'not meaningful', 'mostly not meaningful'], ['Size of a group', 'meaningful', 'not meaningful', 'not meaningful'], ['Can place a new point', 'yes', 'no', 'yes'], ['Speed', 'very fast', 'slow on large data', 'fast'], ['Same picture every time', 'yes', 'depends on the random start', 'depends on the random start'], ['Good for', 'cleaning, compressing, a first look', 'looking at groups', 'looking at groups in large data']])}` },
    hand: { h: 'PCA on a small matrix', html: R`<p>Say the covariance matrix of two scaled columns is $\begin{bmatrix}1&0.8\\0.8&1\end{bmatrix}$. Both vary by 1, and they go together.</p>${hand('h16', [
      ['Try a direction', R`<p>Multiply the matrix by $(1,1)$:</p>$$\begin{bmatrix}1&0.8\\0.8&1\end{bmatrix}\begin{bmatrix}1\\1\end{bmatrix}=\begin{bmatrix}1.8\\1.8\end{bmatrix}=1.8\begin{bmatrix}1\\1\end{bmatrix}$$<p>The direction did not turn, it only grew. So $(1,1)$ is an eigenvector with eigenvalue $1.8$.</p>`],
      ['The other one', R`$$\begin{bmatrix}1&0.8\\0.8&1\end{bmatrix}\begin{bmatrix}1\\-1\end{bmatrix}=0.2\begin{bmatrix}1\\-1\end{bmatrix}$$`],
      ['How much does one number keep?', R`$$\frac{1.8}{1.8+0.2}=\boxed{90\%}$$<p>Along $(1,1)$, “both large or both small”, one number holds 90% of the spread.</p>`],
      ['Compress a person', R`<p>Someone at $(1.2,\,0.8)$. Divide $(1,1)$ by its length $\sqrt2$ and take the dot product: $\frac{1.2+0.8}{\sqrt2}=\boxed{${num(2 / Math.SQRT2, 2)}}$. Going back gives $(1,1)$. The small difference is what was lost.</p>`]])}` },
    maths: { parts: [
      ['The widest direction is an eigenvector', () => proof(R`<p>For centred data, the variance of the shadows on a direction $\mathbf v$ of length 1 is $\mathbf v^\top\mathbf C\mathbf v$, where $\mathbf C$ is the covariance matrix. Maximise it while keeping $\mathbf v^\top\mathbf v=1$. With a multiplier $\lambda$:</p>$$${aligned([R`\nabla\bigl[\mathbf v^\top\mathbf C\mathbf v-\lambda(\mathbf v^\top\mathbf v-1)\bigr]&=2\mathbf C\mathbf v-2\lambda\mathbf v=\mathbf 0`, R`\mathbf C\mathbf v&=\lambda\mathbf v`])}$$<p>So $\mathbf v$ must be an eigenvector, and the variance it keeps is $\mathbf v^\top\mathbf C\mathbf v=\lambda$. The best choice is the largest $\lambda$. $\square$</p>`, R`<p>The cloud in the lab:</p>$$${aligned([R`\mathbf C&=\begin{bmatrix}${num(PC.cov[0][0], 2)}&${num(PC.cov[0][1], 2)}\\${num(PC.cov[1][0], 2)}&${num(PC.cov[1][1], 2)}\end{bmatrix}`, R`\lambda_1&=${num(PC.l1, 3)},\;\lambda_2=${num(PC.l2, 3)}`, R`\text{kept}&=\boxed{${num(100 * PC.l1 / (PC.l1 + PC.l2), 1)}\%}`])}$$`, 'With the lab’s numbers')],
      ['Most variance kept means least error made', R`<p>Take one centred point at distance $r$ from the middle, its shadow at distance $s$, and its distance $e$ to the line. That is a right triangle:</p>$$r^2=s^2+e^2$$<p>Add up over all points. The left side does not depend on the angle, so making $\sum s^2$ as large as possible makes $\sum e^2$ as small as possible. $\square$</p>`],
      ['The isolation score', () => { const F = ML.isoForest(A, 200, 7); return proof(R`<p>A random tree on $n$ points needs on average</p>$$c(n)=2H_{n-1}-\frac{2(n-1)}{n},\quad H_m\approx\ln m+0.5772$$<p>cuts, the same count as an unsuccessful search in a random search tree. Compare a point's average depth $\bar h$ with it:</p>$$s=2^{-\bar h/c(n)}$$<p>If $\bar h=c(n)$, the score is $\frac12$: ordinary. If $\bar h\to0$, it goes to 1: an anomaly.</p>`, R`<p>The point you picked:</p>$$${aligned([R`c(64)&=${num(F.c, 2)}`, R`\bar h&=${num(F.depth(A[S.q]), 2)}`, R`s&=\boxed{${num(F.score(A[S.q]), 3)}}`])}$$`); }],
      ['What t-SNE minimises', R`<p>For each pair, turn the distance in the full data into a chance $p_{ij}$ of being neighbours, with a bell curve. On the page, do the same with a curve that has longer tails: $q_{ij}\propto(1+\|\mathbf y_i-\mathbf y_j\|^2)^{-1}$. Then move the page points by gradient descent to shrink</p>$$\mathrm{KL}(P\,\|\,Q)=\sum_{i\ne j}p_{ij}\ln\frac{p_{ij}}{q_{ij}}$$<p>A true neighbour placed far apart (large $p$, small $q$) is very expensive. Two strangers placed close together (small $p$) cost almost nothing. That one-sided price is why you may trust “these are neighbours” but not “these groups are far apart”.</p>`]] },
    code: { programs: [{ name: 'PCA and t-SNE', tabs: [
      ['Data', `from sklearn.datasets import load_digits
from sklearn.preprocessing import StandardScaler

X, y = load_digits(return_X_y=True)       # 1,797 handwritten digits, 64 pixels each
Z = StandardScaler().fit_transform(X)`, 'Each picture is a row of 64 numbers.'],
      ['Train', `from sklearn.decomposition import PCA
from sklearn.manifold import TSNE

pca = PCA().fit(Z)
kept = pca.explained_variance_ratio_.cumsum()
print("2 columns keep", round(kept[1], 2), " 20 keep", round(kept[19], 2))

flat = PCA(n_components=2).fit_transform(Z)
neighbours = TSNE(n_components=2, perplexity=30, random_state=0).fit_transform(Z)`, 'Perplexity is roughly how many neighbours each point cares about. Always try several values before you believe a t-SNE picture.'],
      ['Use', `from sklearn.model_selection import cross_val_score
from sklearn.neighbors import KNeighborsClassifier

for name, data in [("64 pixels", Z), ("PCA, 2 columns", flat), ("t-SNE, 2 columns", neighbours)]:
    print(f"{name:18s}{cross_val_score(KNeighborsClassifier(5), data, y, cv=5).mean():.3f}")`, 'How well do neighbours still agree on the digit? PCA to 2 loses a lot, t-SNE hardly anything. For UMAP: pip install umap-learn, then umap.UMAP().fit_transform(Z).']] },
    { name: 'Isolation Forest', tabs: [
      ['Data', `import numpy as np

rng = np.random.default_rng(0)
normal = rng.normal([50, 14], [15, 3], size=(500, 2))       # amount, hour of the day
strange = np.array([[900, 3], [60, 4], [400, 13]])
X = np.vstack([normal, strange])`, '500 usual card payments and three odd ones.'],
      ['Train', `from sklearn.ensemble import IsolationForest

model = IsolationForest(n_estimators=200, contamination=0.01, random_state=0)
model.fit(X)`, 'contamination is your guess of how many are odd. It only sets the alarm level.'],
      ['Use', `flag = model.predict(X)                       # -1 means odd
print(X[flag == -1].round(1))`, 'It should catch the large payments easily. 60 at 4 in the morning is harder, because each value alone is not extreme.']] }] },
    check: [
      { q: 'In a t-SNE picture, group A is far from B and close to C. May you say that A is more like C?', o: ['Yes, that is what distance means', 'No, distances between groups are not reliable there'], a: 1, why: 'Its loss charges almost nothing for placing strangers close together. Check with PCA or the original distances.', go: ['maths', 'See what it minimises'] },
      { q: 'The first two components keep 34% of the variance. What does a PCA plot show?', o: ['The whole truth', 'About a third of the spread, so be careful', 'Nothing useful'], a: 1, why: 'Points that overlap in the plot may be far apart in the other directions.' },
      { q: 'Why do outliers need fewer random cuts?', o: ['There is a lot of empty space around them, so most cuts land there', 'The algorithm cuts them first on purpose', 'They have larger numbers'], a: 0, why: 'A random cut is likely to land in a wide gap, and an outlier has wide gaps on its side.', go: ['l16b', 'Compare two points'] }],
    init() {
      const d1 = Plot({ w: 520, h: 90, x: [-5, 5], y: [0, 1], B: 24, T: 4, L: 10, Rr: 10, ny: 1, ty: () => '' });
      const draw = () => { const th = val('l16-a') * Math.PI / 180, s = proj(th), v = [Math.cos(th), Math.sin(th)], at = t => [P.X(PC.m[0] + t * v[0]), P.Y(PC.m[1] + t * v[1])], a = at(-8), b = at(8), tot = PC.l1 + PC.l2, k = vr(s); $('#l16-svg').innerHTML = P.draw(`<path d="M${a}L${b}" stroke="${COL.accent}" stroke-width="2.5"/>` + D.map((p, i) => { const q = at(s[i]); return `<path d="M${P.X(p[0])} ${P.Y(p[1])}L${q}" stroke="${COL.loss}" stroke-opacity=".5"/><circle cx="${P.X(p[0])}" cy="${P.Y(p[1])}" r="4.5" fill="${COL.soft}"/><circle cx="${q[0]}" cy="${q[1]}" r="4" fill="${COL.accent}"/>`; }).join('')); $('#l16-1d').innerHTML = d1.draw(s.map(t => `<circle cx="${d1.X(t)}" cy="${d1.Y(.5)}" r="5" fill="${COL.accent}" fill-opacity=".55"/>`).join('')); $('#l16-st').innerHTML = stats([[`${(100 * k / tot).toFixed(1)}%`, 'of the spread kept', 'ok'], [`${(100 - 100 * k / tot).toFixed(1)}%`, 'lost', 'hot']]); };
      const g = onSlide(['l16-a'], draw, { 'l16-a': v => `${v}°` }); onAct($('#l16'), { best() { $('#l16-a').value = Math.round((deg(PC.th) + 180) % 180); g(); }, reset() { $('#l16-a').value = 100; g(); } });
      const F = ML.isoForest(A, 200, 7), sc = A.map(F.score), inb = p => p[0] >= S.box[0] && p[0] <= S.box[1] && p[1] >= S.box[2] && p[1] <= S.box[3];
      const iso = () => { const c = val('l16-c'), left = A.filter(inb).length; $('#l16-iso').innerHTML = I.draw(S.cut.map(q => (q.f ? `<path d="M${I.X(q.b[0])} ${I.Y(q.t)}H${I.X(q.b[1])}"` : `<path d="M${I.X(q.t)} ${I.Y(q.b[2])}V${I.Y(q.b[3])}"`) + ` stroke="${COL.accent}" stroke-width="1.75"/>`).join('') + A.map((p, i) => `<g data-i="${i}" style="cursor:pointer"><circle cx="${I.X(p[0])}" cy="${I.Y(p[1])}" r="11" fill="transparent"/>${sc[i] > c ? ring(I.X(p[0]), I.Y(p[1]), 10) : ''}<circle cx="${I.X(p[0])}" cy="${I.Y(p[1])}" r="${i === S.q ? 7 : 4.5}" fill="${i === S.q ? COL.ink : COL.soft}"/></g>`).join(''), '', `<rect x="${I.X(S.box[0])}" y="${I.Y(S.box[3])}" width="${I.X(S.box[1]) - I.X(S.box[0])}" height="${I.Y(S.box[2]) - I.Y(S.box[3])}" fill="${COL.oneBg}" fill-opacity=".7"/>`); $('#l16-s2').innerHTML = stats([[S.cut.length, S.cut.length === 1 ? 'cut' : 'cuts'], [left - 1, 'still with it'], [sc[S.q].toFixed(2), 'score, 200 trees', sc[S.q] > c ? 'hot' : ''], [sc.filter(v => v > c).length, 'alarms']]); $('#l16-t').innerHTML = left === 1 ? `<b>Alone after ${S.cut.length} cuts.</b> On average this point needs ${F.depth(A[S.q]).toFixed(1)}.` : 'Click any point to pick it.'; $('[data-act=cut]', $('#l16b')).disabled = $('[data-act=alone]', $('#l16b')).disabled = left === 1; };
      let rn = ML.rng(5); const clear = () => { S.cut = []; S.box = [0, 10, 0, 10]; iso(); }, cut = () => { const m = A.filter(inb); if (m.length < 2) return false; const f = rn() < .5 ? 0 : 1, v = m.map(p => p[f]), a = Math.min(...v), b = Math.max(...v), t = a + rn() * (b - a); S.cut.push({ f, t, b: [...S.box] }); S.box[2 * f + (A[S.q][f] < t ? 1 : 0)] = t; return true; };
      onAct($('#l16b'), { cut() { cut(); iso(); }, alone() { while (cut()); iso(); }, again: clear }); $('#l16-iso').addEventListener('click', e => { const q = e.target.closest('[data-i]'); if (q) { S.q = +q.dataset.i; clear(); } }); onSlide(['l16-c'], iso); initHand('h16');
    }
  });
}
