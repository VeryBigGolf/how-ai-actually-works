{
  const u = ML.rng(41), g = () => ML.gauss(u), cl = (n, x, y, s) => Array.from({ length: n }, () => [clamp(x + s * g(), .2, 9.8), clamp(y + s * g(), .2, 9.8)]);
  const SETS = { blobs: [...cl(18, 2.4, 7.2, .7), ...cl(18, 7.4, 7.6, .75), ...cl(18, 5.2, 2.6, .8)], moons: Array.from({ length: 60 }, (_, i) => { const t = Math.PI * (i % 30) / 29; return i < 30 ? [3.9 + 2.7 * Math.cos(t) + .16 * g(), 4.6 + 3 * Math.sin(t) + .16 * g()] : [6.4 - 2.7 * Math.cos(t) + .16 * g(), 5.8 - 3 * Math.sin(t) + .16 * g()]; }), odd: [...cl(22, 3, 3.4, .55), ...cl(22, 7, 6.6, .55), [1, 9], [9.2, 1.2], [5, 9.3], [9.4, 9.2], [.7, 6]] };
  const PAL = ['var(--one)', 'var(--zero)', 'var(--ink)', 'var(--P)', 'var(--one-m)', 'var(--zero-m)', 'var(--mute)', 'var(--P-m)'], SH = (x, y, k, r = 5.5) => { const c = PAL[k % 8], q = k % 4; x = +x.toFixed(1); y = +y.toFixed(1); return k < 0 ? `<path d="M${x - 5} ${y - 5}l10 10M${x + 5} ${y - 5}l-10 10" stroke="${COL.ink}" stroke-width="2"/>` : q === 0 ? `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>` : q === 1 ? `<rect x="${x - r + .5}" y="${y - r + .5}" width="${2 * r - 1}" height="${2 * r - 1}" fill="${c}"/>` : q === 2 ? `<path d="M${x} ${y - r - 1}l${r + 1} ${2 * r}h${-2 * r - 2}z" fill="${c}"/>` : `<path d="M${x} ${y - r - 1.5}l${r + 1.5} ${r + 1.5}l${-r - 1.5} ${r + 1.5}l${-r - 1.5} ${-r - 1.5}z" fill="${c}"/>`; };
  const P = Plot({ x: [0, 10], y: [0, 10], w: 480, h: 430, xl: 'Visits per month', yl: 'Money spent per visit' }), S = { set: 'blobs', C: null, a: null, phase: 0, it: 0 };
  let set2 = 'moons', alg = 'dbscan'; const HX = [[1], [2], [6], [8], [9]];
  lesson('clustering', {
    lede: 'Nobody told the computer what the groups are, or even that there are any. It has to find them from closeness alone.', needs: ['knn'],
    why: { h: 'What kinds of customers do we have?', html: `
<p>So far every example came with the right answer: a price, a label, a pass or fail. That is <b>supervised</b> learning. A shop owner has nothing like that. They have a list of customers and a feeling that there are “types”.</p>
<p>Finding structure without answers is <b>unsupervised</b> learning. Putting similar things into groups is <b>clustering</b>. It is used to sort customers, group news stories, compress colours in a picture, and spot strange behaviour.</p>
<p>There is a catch. With no answers there is no accuracy either. A method will give you groups even when there are none, so you must judge them yourself.</p>
${guessBox('You ask for 3 groups, but the data is one even cloud. What does k-means return?', ['An error', 'One group and two empty ones', 'Three groups that look perfectly reasonable'], 2, 'It cuts the cloud into three slices and never complains. The number of groups was your claim, not its discovery.')}` },
    build: { h: 'Three ideas of what a group is', html: R`
<h3>K-means: a group has a centre</h3>
<p>Decide on a number of groups $k$ and drop $k$ centres anywhere. Then repeat two steps until nothing changes:</p>
<ol><li>Every point joins its nearest centre.</li><li>Every centre moves to the average of its points.</li></ol>
<p>Each step makes the total squared distance to the centres smaller, so it always settles. It may settle in a poor place, though, if the starting centres were unlucky. The remedy is to start several times and keep the best, with starts that are spread out (<b>k-means++</b>). It is fast, and it likes round groups of similar size.</p>
<h3>Hierarchical: a group is a family</h3>
<p>Start with every point on its own. Join the two closest, then the next two closest, and so on, until everything is one family. The result is a family tree, called a dendrogram. Cut it at any height to get as many groups as you like. What “closest” means for two groups is your choice: their nearest members (single link) or their farthest (complete link).</p>
<h3>DBSCAN: a group is a crowd</h3>
<p>Stand on a point and draw a circle of radius $\varepsilon$. If there are at least a few points inside, you are in a crowd. Crowds that touch are the same crowd. Whoever is in no crowd is <b>noise</b>. You never say how many groups there are, they may have any shape, and odd points stay out. The price is that one radius must suit all crowds.</p>` },
    lab: { h: 'Step through k-means', html: `<p>Large outlined shapes are the centres. Drag them to choose your own start.</p>${lab('l15', svgBox('l15-svg', 'Customers, centres and their groups', 480, 430), `${bar(btn('step', 'Next step', 'go'), btn('run', 'Run to the end'), btn('again', 'New random start'))}${field('Data', seg('l15s', [['blobs', 'Three groups'], ['moons', 'Two moons'], ['odd', 'With odd points']], 'blobs', 'data'))}${slider('l15-k', 'Groups $k$', 1, 8, 1, 3, 'number of groups')}${statBox('l15-st')}${say('l15-t')}`, ['Some starts end badly, with two centres in one group. Try a few.', 'On the moons it cuts straight across both. A centre is the wrong idea for that shape.', 'One faraway point can pull a centre off its group.'])}
<h3>How many groups?</h3><p>Two ways to ask, both computed for the data chosen above. The <b>elbow</b>: the total distance always falls as $k$ grows, so look for the bend. The <b>silhouette</b>: is each point closer to its own group than to the next one? Higher is better, 1 is perfect.</p>${lab('l15e', svgBox('l15-el', 'Total distance and silhouette for each k', 520, 260), `<div id="l15-es"></div>`)}
<h3>Other ideas of a group</h3>${lab('l15b', svgBox('l15-svg2', 'The same data, grouped another way', 480, 430), `${field('Data', seg('l15t', [['blobs', 'Three groups'], ['moons', 'Two moons'], ['odd', 'With odd points']], 'moons', 'data'))}${field('Method', seg('l15m', [['dbscan', 'DBSCAN'], ['single', 'Single link'], ['complete', 'Complete link']], 'dbscan', 'method'))}<div id="l15-db">${slider('l15-e', 'Radius $\\varepsilon$', .2, 3, .05, .9, 'radius')}${slider('l15-n', 'Crowd size', 2, 10, 1, 4, 'points needed for a crowd')}</div><div id="l15-hi">${slider('l15-h', 'Groups', 1, 8, 1, 2, 'number of groups')}</div>${statBox('l15-s2')}`, ['A cross marks noise: a point that belongs to no crowd.', 'Too small a radius makes everything noise. Too large, and everything is one crowd.', 'Single link follows the moons. Complete link prefers compact groups and cuts them.'])}` },
    hand: { h: 'K-means on five numbers', html: R`<p>Points at $1,2,6,8,9$. Two centres start at $1$ and $2$, a poor choice.</p>${hand('h15', [
      ['Join the nearest', R`<p>Centre 1 gets $\{1\}$. Centre 2 gets $\{2,6,8,9\}$.</p>`], ['Move to the average', R`<p>New centres: $1$ and $\frac{2+6+8+9}{4}=6.25$.</p>`],
      ['Join again', R`<p>The 2 is 1 away from the first centre and 4.25 from the second, so it changes sides: $\{1,2\}$ and $\{6,8,9\}$.</p>`], ['Move again', R`<p>Centres: $1.5$ and $\frac{23}{3}=7.67$. Nobody changes sides any more. Done.</p>`],
      ['The score', R`$$\underbrace{0.5^2+0.5^2}_{0.5}+\underbrace{1.67^2+0.33^2+1.33^2}_{4.67}=\boxed{${num(ML.kmeans(HX, [[1], [2]]).inertia, 2)}}$$<p>It started at $0+0+16+36+49=101$.</p>`]])}` },
    maths: { parts: [
      ['Why k-means always stops', R`<p>Both steps work on the same number, the sum of squared distances to the own centre:</p>$$J=\sum_{i}\|\mathbf x_i-\mathbf c_{a(i)}\|^2$$<p><b>Joining</b> picks, for each point, the smallest term available, so $J$ cannot rise. <b>Moving</b> picks the best centre for a fixed group: the slope $-2\sum(\mathbf x_i-\mathbf c)$ is zero exactly at the average, so $J$ cannot rise either.</p><p>There are only finitely many ways to divide the points, and $J$ never returns to a higher value, so it must stop. It stops at a valley, not necessarily the deepest one. Finding the best division is NP-hard. $\square$</p>`],
      ['The silhouette', () => { const X = SETS[S.set], k = Math.max(2, S.C.length), m = ML.kbest(X, k); return proof(R`<p>For a point $i$, let $a$ be its average distance to its own group and $b$ the average distance to the nearest other group.</p>$$s_i=\frac{b-a}{\max(a,b)}$$<p>If $a\ll b$ it is near 1. At the border between two groups $a=b$, so it is 0. Below 0 the point would fit better next door. The score is the average over all points.</p>`, R`<p>The current data with $k=${k}$, best of 12 starts:</p>$$J=${num(m.inertia, 1)}\qquad\bar s=\boxed{${num(ML.silhouette(X, m.a), 3)}}$$`); }],
      ['K-means is a special case of something softer', R`<p>Suppose each group is a round bell-shaped cloud, all of the same width $\sigma$. The chance that point $\mathbf x$ came from group $k$ is, by Bayes, proportional to $e^{-\|\mathbf x-\mathbf c_k\|^2/2\sigma^2}$. This is a softmax over negative squared distances. Let $\sigma\to0$ and all the chance goes to the nearest centre: k-means. Keep $\sigma$ and let the clouds differ in size and shape, and you have a <b>Gaussian mixture</b>, which can say “70% this group, 30% that one”.</p>${needs('softmax', 'softmax')}`]] },
    code: { programs: [{ name: 'scikit-learn', tabs: [
      ['Data', `from sklearn.datasets import load_wine
from sklearn.preprocessing import StandardScaler

wine = load_wine()
X = StandardScaler().fit_transform(wine.data)     # scale first: it is all distances`, '178 wines with 13 measurements. We pretend not to know that they came from three growers.'],
      ['Train', `from sklearn.cluster import DBSCAN, KMeans
from sklearn.metrics import silhouette_score

for k in range(2, 7):
    groups = KMeans(n_clusters=k, n_init=10, random_state=0).fit_predict(X)
    print(k, round(silhouette_score(X, groups), 3))`, 'No labels anywhere. n_init=10 means ten starts, and the best is kept.'],
      ['Use', `import pandas as pd

groups = KMeans(n_clusters=3, n_init=10, random_state=0).fit_predict(X)
print(pd.crosstab(groups, wine.target))           # now peek at the truth

crowds = DBSCAN(eps=2.2, min_samples=5).fit_predict(X)
print("DBSCAN noise points:", (crowds == -1).sum())`, 'The table shows how well the groups match the three growers. In real work you rarely have that column.']] }] },
    check: [
      { q: 'You raise k and the total distance falls. Is the grouping better?', o: ['Yes, smaller is better', 'Not necessarily. It always falls, down to 0 when every point is its own group'], a: 1, why: 'That is why you look for the bend, or use the silhouette, which can get worse.', go: ['l15e', 'Compare the two curves'] },
      { q: 'You want groups of taxi pick-ups in a city, with any shape, ignoring lone ones. What fits?', o: ['K-means', 'DBSCAN', 'Linear regression'], a: 1, why: 'Crowds along streets are not round, you do not know how many there are, and lone pick-ups should stay out.', go: ['l15b', 'Try it on the moons'] },
      { q: 'K-means gives a different answer when you run it again. Why?', o: ['The starting centres were different', 'It has a bug', 'The data changed'], a: 0, why: 'It walks to the nearest valley from wherever it starts. Several starts and the best score solve it.', go: ['l15', 'Try new starts'] }],
    init() {
      const host = $('#l15'), svg = $('#l15-svg'), X = () => SETS[S.set]; let seed = 5; const rs = () => { const r = ML.rng(seed++), p = [...X()]; S.C = Array.from({ length: val('l15-k') }, () => [...p.splice(Math.floor(r() * p.length), 1)[0]]); S.a = null; S.phase = 0; S.it = 0; S.done = false; };
      const draw = () => {
        svg.innerHTML = P.draw((S.a ? X().map((p, i) => `<path d="M${P.X(p[0])} ${P.Y(p[1])}L${P.X(S.C[S.a[i]][0])} ${P.Y(S.C[S.a[i]][1])}" stroke="${PAL[S.a[i]]}" stroke-opacity=".28"/>`).join('') : '') + X().map((p, i) => (S.a ? SH(P.X(p[0]), P.Y(p[1]), S.a[i]) : `<circle cx="${P.X(p[0])}" cy="${P.Y(p[1])}" r="5" fill="var(--axis)"/>`)).join('') + S.C.map((c, k) => `<g data-p="${k}"><circle cx="${P.X(c[0])}" cy="${P.Y(c[1])}" r="16" fill="${COL.paper}" stroke="${COL.ink}" stroke-width="2"/>${SH(P.X(c[0]), P.Y(c[1]), k, 8)}</g>`).join(''));
        const J = S.a ? ML.inertia(X(), S.a, S.C) : null; $('#l15-st').innerHTML = stats([[S.it, 'rounds'], [J === null ? '?' : J.toFixed(1), 'total squared distance', 'hot']]);
        $('#l15-t').innerHTML = S.done ? '<b>Settled.</b> Nobody changes sides any more.' : S.phase ? 'Everyone has joined the nearest centre. Next, the centres move to the average.' : S.it ? 'The centres moved. Next, everyone looks again for the nearest one.' : 'Centres are placed. Next, every customer joins the nearest one.';
        $('[data-act=step]', host).disabled = S.done;
      };
      const step = () => { if (S.done) return; if (!S.phase) { const n = ML.assign(X(), S.C); if (S.a && n.every((v, i) => v === S.a[i])) S.done = true; S.a = n; S.phase = 1; } else { S.C = ML.centres(X(), S.a, S.C); S.phase = 0; S.it++; } };
      const elbow = () => {
        const ks = [1, 2, 3, 4, 5, 6, 7, 8], r = ks.map(k => { const m = ML.kbest(X(), k); return [k, m.inertia, k > 1 ? ML.silhouette(X(), m.a) : null]; }), J1 = r[0][1], E = Plot({ w: 520, h: 260, x: [1, 8], y: [0, 1], xl: 'Groups k', yl: '', nx: 7, L: 40 }), b = r.slice(1).reduce((a, q) => (q[2] > a[2] ? q : a));
        $('#l15-el').innerHTML = E.draw(`<path d="${linePath(r.map(q => [E.X(q[0]), E.Y(q[1] / J1)]))}" fill="none" stroke="${COL.loss}" stroke-width="2.25"/><path d="${linePath(r.slice(1).map(q => [E.X(q[0]), E.Y(q[2])]))}" fill="none" stroke="${COL.one}" stroke-width="2.25"/>` + r.map(q => `<circle cx="${E.X(q[0])}" cy="${E.Y(q[1] / J1)}" r="4" fill="${COL.loss}"/>${q[2] === null ? '' : `<circle cx="${E.X(q[0])}" cy="${E.Y(q[2])}" r="4" fill="${COL.one}"/>`}`).join(''));
        $('#l15-es').innerHTML = `${legend([[COL.loss, 'total distance, as a share of k = 1'], [COL.one, 'silhouette']])}<div class="stat">${stats([[b[0], 'groups have the best silhouette', 'ok'], [b[2].toFixed(2), 'its value']])}</div><p class="small">${S.set === 'moons' ? 'On the moons both curves mislead you, because both believe in round groups. A picture would have told you.' : 'Each k is the best of 12 starts.'}</p>`;
      };
      rs(); draw(); elbow();
      onSlide(['l15-k'], () => { rs(); draw(); }); onSeg(host, 'l15s', v => { S.set = v; rs(); draw(); elbow(); });
      onAct(host, { step() { step(); draw(); }, run() { for (let i = 0; i < 200 && !S.done; i++) step(); draw(); }, again() { rs(); draw(); } });
      draggable(svg, P, { move(k, x, y) { S.C[k] = [x, y]; S.a = null; S.phase = 0; S.it = 0; S.done = false; draw(); } });
      const two = () => { const D = SETS[set2], db = alg === 'dbscan', r = db ? ML.dbscan(D, val('l15-e'), val('l15-n')) : ML.hier(D, val('l15-h'), alg), n = new Set(r.a.filter(v => v >= 0)).size, z = r.a.filter(v => v < 0).length; $('#l15-db').hidden = !db; $('#l15-hi').hidden = db; $('#l15-svg2').innerHTML = P.draw((db ? D.map((p, i) => (r.core[i] ? `<circle cx="${P.X(p[0])}" cy="${P.Y(p[1])}" r="${P.X(val('l15-e')) - P.X(0)}" fill="${PAL[r.a[i] % 8]}" fill-opacity=".05"/>` : '')).join('') : '') + D.map((p, i) => SH(P.X(p[0]), P.Y(p[1]), r.a[i])).join('')); $('#l15-s2').innerHTML = stats([[n, n === 1 ? 'group' : 'groups', 'ok'], ...(db ? [[z, 'noise points']] : [])]); };
      onSeg($('#l15b'), 'l15t', v => { set2 = v; two(); }); onSeg($('#l15b'), 'l15m', v => { alg = v; two(); }); onSlide(['l15-e', 'l15-n', 'l15-h'], two); initHand('h15');
    }
  });
}
