/* The main page: what the course is, one live picture, then every lesson in order. */
const HOME = (() => {
  const W = 480, H = 336, K = 136; let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, T = Math.tanh, sig = z => 1 / (1 + Math.exp(-z));
  const dots = [];
  for (let i = 0; i < 17; i++) { const a = Math.PI * i / 16, j = () => (rnd() - .5) * .22; dots.push([Math.cos(a) - .5 + j(), Math.sin(a) - .25 + j(), 0], [.5 - Math.cos(a) + j(), .25 - Math.sin(a) + j(), 1]); }
  const X = x => W / 2 + x * K, Y = y => H / 2 - y * K, ux = p => (p - W / 2) / K, uy = p => (H / 2 - p) / K;
  const rule = (x, y) => (x > .4 && y < .5 ? 1 : -1);
  const line = () => { let a = 0, b = 0, c = 0; return { f: (x, y) => a * x + b * y + c, end: 260, step() { let A = 0, B = 0, C = 0; for (const [x, y, l] of dots) { const e = sig(a * x + b * y + c) - l; A += e * x; B += e * y; C += e; } a -= .1 * A; b -= .1 * B; c -= .1 * C; }, w: 3 }; };
  const net = () => {
    const h = Array.from({ length: 8 }, () => [rnd() * 4 - 2, rnd() * 4 - 2, rnd() * 2 - 1, rnd() - .5]); let o = 0;
    const f = (x, y) => h.reduce((t, q) => t + q[3] * T(q[0] * x + q[1] * y + q[2]), o);
    return { f, end: 1500, w: 33, step() { const g = h.map(() => [0, 0, 0, 0]); let G = 0; for (const [x, y, l] of dots) { const e = sig(f(x, y)) - l; G += e; h.forEach((q, i) => { const a = T(q[0] * x + q[1] * y + q[2]), d = e * q[3] * (1 - a * a); g[i][0] += d * x; g[i][1] += d * y; g[i][2] += d; g[i][3] += e * a; }); } h.forEach((q, i) => q.forEach((_, k) => { q[k] -= .06 * g[i][k]; })); o -= .06 * G; } };
  };
  function pic(f) {
    let d = '', wrong = 0; const q = 3;
    for (let y = 0; y < H; y += q) { let from = null; for (let x = 0; x <= W; x += q) { const on = x < W && f(ux(x + q / 2), uy(y + q / 2)) > 0; if (on && from === null) from = x; if (!on && from !== null) { d += `M${from} ${y}H${x}v${q + .3}H${from}z`; from = null; } } }
    const pts = dots.map(([x, y, l]) => { const bad = (f(x, y) > 0 ? 1 : 0) !== l; wrong += bad; return mark(X(x), Y(y), l, 7) + (bad ? ring(X(x), Y(y), 12) : ''); }).join('');
    return { wrong, svg: `<rect width="${W}" height="${H}" fill="${COL.zeroBg}"/><path d="${d}" fill="${COL.oneBg}"/>${pts}` };
  }
  const SAY = {
    rule: n => `<b>A person wrote this rule:</b> “right side and low means blue”. It gets ${n} of ${dots.length} dots wrong, and it will never improve.`,
    line: n => `<b>A line that learned.</b> Nobody told it where to stand. It still gets ${n} wrong, because one straight cut cannot follow the curve.`,
    net: n => `<b>A small neural network.</b> Eight cuts, bent and added. ${n ? `${n} wrong so far` : 'No mistakes'}, and you will build one yourself in Track 2.`
  };
  let raf = 0;
  function run(host, k) {
    cancelAnimationFrame(raf); const svg = $('#hero-svg', host), out = $('#hero-say', host), cnt = $('#hero-n', host);
    const put = (f, end) => { const p = pic(f); svg.innerHTML = p.svg; cnt.innerHTML = `<b>${p.wrong}</b> mistake${p.wrong === 1 ? '' : 's'}`; if (end) out.innerHTML = SAY[k](p.wrong); return p.wrong; };
    if (k === 'rule') return put(rule, true);
    const m = k === 'line' ? line() : net(); let n = 0; out.textContent = 'Training in your browser, now.';
    const go = () => { if (!svg.isConnected || host.hidden) return; for (let i = 0; i < m.w && n < m.end; i++, n++) m.step(); put(m.f, n >= m.end); if (n < m.end) raf = requestAnimationFrame(go); };
    if (REDUCED) { while (n++ < m.end) m.step(); put(m.f, true); } else go();
  }
  const dot = l => `<a class="d ${l.ready ? '' : 'plan'} ${PROGRESS.st.done[l.id] ? 'done' : PROGRESS.st.seen[l.id] ? 'part' : ''}" href="#${l.id}" aria-label="Lesson ${l.n}: ${l.t}${l.ready ? '' : ', planned'}" title="${l.n}. ${l.t}"></a>`;
  const html = () => {
    const { st, READY, doneN } = PROGRESS, last = st.last && byId(st.last.split('/')[0]), hours = Math.round(READY.reduce((a, l) => a + l.m, 0) / 60);
    return `<div class="home"><section class="hero"><div class="hero-t"><h1>How AI actually works</h1>
<p class="lede">A course you can poke. Drag the points, press the buttons, and watch every number move, from one neuron to the model behind ChatGPT.</p>
<p>It is for anyone who can do school algebra and wants to understand AI, not only use it. Each lesson starts with a problem, explains the idea in plain words, and lets you try it. Then you work one small example by hand. The proofs and the Python come last, when they are easy to read.</p>
<div class="bar hero-b">${last ? `<a class="btn go big" href="#${st.last}">Continue lesson ${last.n}: ${last.t}</a><a class="btn quiet" href="#${LIST[0].id}">Start from lesson 1</a>` : `<a class="btn go big" href="#${LIST[0].id}">Start with lesson 1</a><a class="btn quiet" href="#syllabus" data-go="syllabus">See all ${LIST.length} lessons</a>`}</div></div>
<figure class="hero-f"><svg id="hero-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Two crescents of dots, sorted by the chosen kind of AI"></svg><figcaption><div class="hero-c">${seg('hero', [['rule', 'A rule'], ['line', 'A trained line'], ['net', 'A trained network']], 'rule', 'Who sorts the dots')}<span id="hero-n" class="tn"></span></div><p id="hero-say" role="status"></p></figcaption></figure></section>
<section class="map" aria-label="Course map"><div class="map-h"><h2>The route</h2><p class="small">${doneN()} of ${READY.length} finished. ${READY.length} lessons are ready, about ${hours} hours in all. ${LIST.length - READY.length} more are planned.</p></div><ol class="route">${TRACKS.map((t, i) => `<li style="--n:${t.lessons.length}"><a class="rt" href="#track-${i}" data-go="track-${i}">${t.t}</a><div class="ds">${t.lessons.map(dot).join('')}</div></li>`).join('')}</ol>${''}</section>
<section id="syllabus" class="syl">${TRACKS.map((t, i) => { const r = t.lessons.filter(l => l.ready), d = r.filter(l => st.done[l.id]).length; return `<section class="trk" id="track-${i}"><div class="trk-h"><h2><span class="st">Track ${i}</span>${t.t}</h2><p>${t.d}</p><p class="small"><b>Before you start:</b> ${t.needs}</p><p class="small tn">${d} of ${r.length} finished</p></div>
<ol class="les">${t.lessons.map(l => `<li class="${l.ready ? '' : 'plan'}"><a href="#${l.id}"><span class="n">${l.n}</span><span class="tt"><b>${l.t}</b><span>${l.d}</span></span><small>${!l.ready ? 'Planned' : st.done[l.id] ? 'Finished' : st.seen[l.id] ? 'Started' : l.m + ' min'}</small></a></li>`).join('')}</ol></section>`; }).join('')}</section>
<p class="colophon">Every number on this site is computed in your browser while you watch. Nothing is sent anywhere, and it all works offline.</p></div>`;
  };
  return { html, init(h) { onSeg($('.hero-f', h), 'hero', k => run(h, k)); run(h, 'rule'); } };
})();
