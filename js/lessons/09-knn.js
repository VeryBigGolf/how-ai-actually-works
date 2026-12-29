{
  const u0 = ML.rng(17), blob = (n, cx, cy, s, c) => Array.from({ length: n }, () => [clamp(cx + s * ML.gauss(u0), .3, 9.7), clamp(cy + s * ML.gauss(u0), .3, 9.7), c]);
  const D = [...blob(14, 3.1, 6.8, 1, 1), ...blob(8, 7.4, 2.6, .8, 1), ...blob(15, 7, 7.2, 1.05, 0), ...blob(8, 2.8, 2.4, .85, 0), [3.2, 6.2, 0], [7.2, 6.6, 1]];
  const S = { q: [5, 5], k: 5, d: 'euclidean' }, P = Plot({ x: [0, 10], y: [0, 10], xl: 'Songs with guitars', yl: 'Songs with fast beats', w: 480, h: 440 });
  const X = D.map(r => [r[0], r[1]]), Y = D.map(r => r[2]), loo = (k, d) => X.filter((x, i) => { const Xo = X.filter((_, j) => j !== i), Yo = Y.filter((_, j) => j !== i); return (ML.knn(Xo, Yo, x, k, d) > .5) === !!Y[i]; }).length / X.length;
  const TR = [['Ann', 1, 2, 0], ['Ben', 2, 5, 1], ['Cat', 4, 4, 1], ['Dan', 6, 1, 0], ['Eve', 3, 1, 0]], HQ = [3, 3], HD = TR.map(t => [t[0], Math.hypot(t[1] - 3, t[2] - 3), Math.abs(t[1] - 3) + Math.abs(t[2] - 3), t[3]]).sort((a, b) => a[1] - b[1]);
  lesson('knn', {
    lede: 'Tell me who your neighbours are, and I will guess who you are. No training, no weights, just a good memory and a ruler.', needs: ['data-maths', 'evaluation'],
    why: { h: 'Recommending music to a stranger', html: `
<p>A new listener joins your music app. Will they like jazz? You could try to work out the laws of taste. Or you could look for the five existing listeners who are most similar to this one and see what <em>they</em> like.</p>
<p>That is the whole method. Everything we have built so far boiled the data down to a few weights and then threw the data away. This one keeps every example and thinks only when asked. It can follow any shape, because it never assumed one.</p>
${guessBox('You ask only the single closest neighbour (k = 1). How well does it do on the examples it already knows?', ['Perfectly, and that should worry you', 'About as well as on new ones', 'Badly, one neighbour is not enough'], 0, 'The closest known example to a known example is itself, so the score is 100% and means nothing. Judge on examples that were left out, as the lab does.')}` },
    build: { h: 'Three decisions, and that is the model', html: R`
<p>To label a new point: measure the distance to every known point, take the <b>k</b> closest, and let them vote. The share of votes is also a rough chance.</p>
<h3>1. How many neighbours?</h3>
<p>With $k=1$ every odd point rules a small island around itself, and the map is ragged: high variance. With a very large $k$ the vote covers half the town, and local detail is lost: high bias. If $k$ is everyone, the answer is always the bigger group. Odd values avoid ties between two classes.</p>
<h3>2. What does “close” mean?</h3>
<ul class="plain"><li><b>Euclidean</b> distance is the straight line, as a bird flies. The default.</li><li><b>Manhattan</b> distance adds the steps along each axis, like walking around city blocks. One wild column hurts it less, because nothing is squared.</li><li><b>Cosine</b> distance ignores length and compares only direction. A listener with 10 songs and one with 1,000 count as twins if their mix is the same. It is the usual choice for text (lesson 31).</li></ul>
<h3>3. Are the columns comparable?</h3>
<p>If one column runs from 0 to 1 and another from 0 to 100,000, the second decides everything. So scale first, as in lesson 8.</p>
${note('“Training” takes no time, but every question means searching all the data. Vector databases exist to make this search fast.')}` },
    lab: { h: 'Ask the neighbours', html: `<p>Drag the square, the new listener. The colours show what the model would say anywhere on the map.</p>${lab('l9', svgBox('l9-svg', 'Listeners who like jazz or not, and a new listener', 480, 440) + classLegend('likes jazz', 'does not'), `${slider('l9-k', 'Neighbours $k$', 1, 45, 2, 5, 'number of neighbours')}${field('Distance', seg('l9d', [['euclidean', 'Euclidean'], ['manhattan', 'Manhattan'], ['cosine', 'Cosine']], 'euclidean', 'distance'))}${statBox('l9-st')}${say('l9-t')}${bar(btn('reset', 'Reset', 'quiet'))}`, ['At k = 1 there are islands around single odd dots. They fade as k grows.', 'At k = 45, everyone votes and the map has one colour.', 'Cosine cuts the map into slices like a cake, because only the direction from the corner counts.'])}
<h3>Why distance fails in many dimensions</h3>
<p>Here are 200 random points in a box with as many columns as you like, and one random question. How much closer is the nearest point than the farthest? This is measured on the spot, not quoted.</p>
${lab('l9b', svgBox('l9-h', 'Histogram of distances', 520, 230), `${slider('l9-n', 'Columns', 0, 10, 1, 1, 'number of columns')}${statBox('l9-s2')}`, ['In 2 columns, “near” and “far” are very different.', 'In 1,000 columns, everybody is about equally far away, so “nearest” hardly means anything.'])}` },
    hand: { h: 'Five listeners and one question', html: R`<p>A new listener sits at $(3,3)$. Known listeners: Ann $(1,2)$ no, Ben $(2,5)$ yes, Cat $(4,4)$ yes, Dan $(6,1)$ no, Eve $(3,1)$ no.</p>${hand('h9', [
      ['Measure', R`<p>To Cat: $\sqrt{(4-3)^2+(4-3)^2}=\sqrt2=1.41$. The same for everybody:</p>${table(['Listener', 'Euclidean', 'Manhattan', 'Likes jazz'], HD.map(r => [r[0], num(r[1], 2), num(r[2], 0), r[3] ? 'yes' : 'no']))}`],
      ['k = 1', R`<p>Only ${HD[0][0]} votes: <b>${HD[0][3] ? 'yes' : 'no'}</b>.</p>`], ['k = 3', R`<p>${HD.slice(0, 3).map(r => `${r[0]} (${r[3] ? 'yes' : 'no'})`).join(', ')}. That is ${HD.slice(0, 3).filter(r => r[3]).length} of 3 for yes, so the answer flips to <b>${HD.slice(0, 3).filter(r => r[3]).length > 1 ? 'yes' : 'no'}</b>.</p>`],
      ['Which is right?', R`<p>Nobody can tell from this one case. That is why $k$ is chosen on held-out examples and not by feeling.</p>`]])}` },
    maths: { parts: [
      ['The three distances', R`$$${aligned([R`d_{\text{Euclid}}(\mathbf a,\mathbf b)&=\sqrt{\textstyle\sum_j(a_j-b_j)^2}`, R`d_{\text{Manhattan}}(\mathbf a,\mathbf b)&=\textstyle\sum_j|a_j-b_j|`, R`d_{\cos}(\mathbf a,\mathbf b)&=1-\frac{\mathbf a\cdot\mathbf b}{\|\mathbf a\|\,\|\mathbf b\|}`])}$$${needs('cosine-law', 'why the dot product measures an angle')}`],
      ['Cosine and Euclidean agree when all lengths are 1', R`<p>Expand the square for two vectors of length 1:</p>$$${aligned([R`\|\mathbf a-\mathbf b\|^2&=\|\mathbf a\|^2+\|\mathbf b\|^2-2\,\mathbf a\cdot\mathbf b`, R`&=2-2\cos\theta=2\,d_{\cos}`])}$$<p>So on vectors of length 1 both give the same order of neighbours. This is why many search systems normalise first. $\square$</p>`],
      ['The curse of dimensionality', R`<p>Take one column. The squared gap between two random numbers from 0 to 1 averages $\mu=\frac16$ with some variance $s^2=\frac{7}{180}$. With $d$ independent columns the squared distance is a sum of $d$ such gaps:</p>$$\text{average}=d\mu,\qquad\text{spread}=\sqrt{d}\,s$$<p>The spread relative to the average is $\frac{\sqrt d\,s}{d\mu}=\frac{s}{\mu\sqrt d}$, and that goes to 0. All distances crowd around the same value. $\square$</p><p>Real data is kinder than this, because its columns are related and it fills only a thin part of the box. That is why neighbours still work on embeddings with hundreds of columns.</p>${needs('variance', 'variance of a sum')}`],
      ['With endless data, one neighbour is at most twice as bad as perfect', R`<p>Suppose at some point the true chance of class 1 is $p$. The best possible guesser picks the likelier class and is wrong with chance $e=\min(p,1-p)$. With endless data the nearest neighbour sits at practically the same point, and its label is a fresh draw. You and the neighbour differ with chance</p>$$2p(1-p)=2e(1-e)\le 2e$$<p>Averaged over the map, the error is at most twice the best possible (Cover and Hart, 1967). $\square$</p>`]] },
    code: { programs: [{ name: 'scikit-learn', tabs: [
      ['Data', `from sklearn.datasets import load_wine
from sklearn.model_selection import train_test_split

X, y = load_wine(return_X_y=True)          # 178 wines, 13 measurements
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.3, random_state=0, stratify=y)`, 'Real chemistry from three wine growers. The columns have very different sizes: proline is in the hundreds, hue is about 1.'],
      ['Train', `from sklearn.model_selection import GridSearchCV
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

pipe = Pipeline([("scale", StandardScaler()), ("knn", KNeighborsClassifier())])
search = GridSearchCV(pipe, {
    "knn__n_neighbors": [1, 3, 5, 7, 11, 15, 21],
    "knn__metric": ["euclidean", "manhattan", "cosine"]}, cv=5)
search.fit(X_train, y_train)
print(search.best_params_)`, 'Cross-validation makes two of the three decisions for you.'],
      ['Use', `raw = KNeighborsClassifier(5).fit(X_train, y_train)
print("without scaling:", round(raw.score(X_test, y_test), 3))
print("scaled, tuned:  ", round(search.score(X_test, y_test), 3))`, 'Compare the two lines. The only big difference is the ruler.']] }] },
    check: [
      { q: 'The map has tiny islands around single dots. What do you change?', o: ['Make k larger', 'Make k smaller', 'Add more columns'], a: 0, why: 'An island means one odd example overrules its surroundings. A larger vote drowns it out.', go: ['l9', 'Move the k slider'] },
      { q: 'You add 300 random, meaningless columns to good data. What happens to KNN?', o: ['Nothing, it ignores them', 'It gets worse, because they drown the useful distances', 'It gets better with more information'], a: 1, why: 'KNN has no weights, so it cannot learn to ignore a column. Every useless one adds noise to every distance.', go: ['l9b', 'Raise the number of columns'] },
      { q: 'What does KNN do while “training”?', o: ['It finds the best weights', 'It stores the examples', 'It removes outliers'], a: 1, why: 'All the work happens when you ask. Fast to train and slow to use, the opposite of most models here.' }],
    init() {
      const svg = $('#l9-svg'), draw = full => {
        const f = (a, b) => ML.knn(X, Y, [a, b], S.k, S.d) - .5, n = ML.nearest(X, S.q, S.k, S.d), yes = n.filter(v => Y[v[1]]).length;
        if (full) S.back = region(P, f, 8);
        const [qx, qy] = [P.X(S.q[0]), P.Y(S.q[1])];
        svg.innerHTML = P.draw(n.map(v => `<path d="M${qx} ${qy}L${P.X(X[v[1]][0])} ${P.Y(X[v[1]][1])}" stroke="${Y[v[1]] ? COL.one : COL.zero}" stroke-width="1.5"/>`).join('') + D.map(r => mark(P.X(r[0]), P.Y(r[1]), r[2], 6)).join('') + `<rect x="${qx - 10}" y="${qy - 10}" width="20" height="20" rx="3" fill="${COL.ink}" stroke="${COL.paper}" stroke-width="2" data-p="0"/>`, '', S.back);
        $('#l9-t').innerHTML = `${yes} of ${S.k} neighbours like jazz, so the guess is <b>${yes > S.k / 2 ? 'likes jazz' : 'does not'}</b>.`; if (full) $('#l9-st').innerHTML = stats([[`${Math.round(100 * loo(S.k, S.d))}%`, 'right on dots left out', 'ok'], [`${Math.round(100 * X.filter((x, i) => (ML.knn(X, Y, x, S.k, S.d) > .5) === !!Y[i]).length / X.length)}%`, 'right on known dots']]);
      };
      draggable(svg, P, { move(_, x, y) { S.q = [x, y]; draw(); }, add(x, y) { S.q = [x, y]; draw(); } });
      onSlide(['l9-k'], () => { S.k = val('l9-k'); draw(true); }); onSeg($('#l9'), 'l9d', v => { S.d = v; draw(true); }); onAct($('#l9'), { reset() { Object.assign(S, { q: [5, 5], k: 5, d: 'euclidean' }); setSeg($('#l9'), 'l9d', 'euclidean'); $('#l9-k').value = 5; setOut('l9-k', '5'); draw(true); } });
      const N = [1, 2, 3, 5, 10, 20, 50, 100, 200, 500, 1000];
      onSlide(['l9-n'], () => {
        const d = N[val('l9-n')], u = ML.rng(31), q = Array.from({ length: d }, u), r = Array.from({ length: 200 }, () => { let s = 0; for (let j = 0; j < d; j++) s += (u() - q[j]) ** 2; return Math.sqrt(s); }), hi = Math.max(...r), lo = Math.min(...r), B = 25, h = new Array(B).fill(0); r.forEach(v => h[Math.min(B - 1, Math.floor(v / hi * B))]++);
        const H = Plot({ w: 520, h: 230, x: [0, 100], y: [0, Math.max(20, ...h) * 1.08], xl: 'Distance, as a share of the farthest point', yl: 'Points', tx: v => `${v}%`, ny: 4, B: 44 }); $('#l9-h').innerHTML = H.draw(h.map((c, i) => `<rect x="${H.X(i * 4) + 1}" width="${H.X(4) - H.X(0) - 2}" y="${H.Y(c)}" height="${H.Y(0) - H.Y(c)}" fill="${COL.one}"/>`).join(''));
        $('#l9-s2').innerHTML = stats([[d.toLocaleString('en-US'), d === 1 ? 'column' : 'columns'], [`${Math.round(100 * lo / hi)}%`, 'nearest, as a share of the farthest', 'hot']]);
      }, { 'l9-n': v => N[v].toLocaleString('en-US') }); initHand('h9');
    }
  });
}
