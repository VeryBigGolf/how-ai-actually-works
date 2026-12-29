/* The pieces every lesson is made of: labs, plots, worked examples, folds, code tabs and quick checks. */

/* Two data classes, told apart by colour and by shape. Everything else that is coloured has a fixed role (see design/DESIGN.md). */
const COL = { one: 'var(--one)', zero: 'var(--zero)', oneBg: 'var(--one-bg)', zeroBg: 'var(--zero-bg)', ink: 'var(--ink)', soft: 'var(--soft)', edge: 'var(--edge)', grid: 'var(--grid)', paper: 'var(--plot)', loss: 'var(--M)', accent: 'var(--c)', violet: 'var(--P)', amber: 'var(--K)', blue: 'var(--Q)', green: 'var(--V)' };

/* ---------- lab: the picture on the left, everything you press and read on the right ---------- */
const lab = (id, fig, side, notice, cls = '') => `<div class="lab lab2 ${cls}" id="${id}"><div class="lab-fig">${fig}</div><div class="lab-side">${side}${notice ? `<div class="notice"><h4>What to notice</h4><ul>${notice.map(n => `<li>${n}</li>`).join('')}</ul></div>` : ''}</div></div>`;
const svgBox = (id, label, w = 520, h = 380) => `<svg id="${id}" class="plot" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}"></svg>`;
const bar = (...x) => `<div class="bar">${x.join('')}</div>`;
const stats = a => a.map(([v, l, c]) => `<div${c ? ` class="${c}"` : ''}><b>${v}</b>${l}</div>`).join('');
const statBox = id => `<div class="stat" id="${id}" aria-live="polite"></div>`;
const say = id => `<p class="live" id="${id}" role="status"></p>`;
const field = (label, body) => `<div class="field"><span>${label}</span>${body}</div>`;
const note = t => `<aside class="note">${t}</aside>`;
const table = (head, rows, cls = '') => `<div class="scroll wide"><table class="t ${cls}"><thead><tr>${head.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => (i ? `<td>${c}</td>` : `<th scope="row">${c}</th>`)).join('')}</tr>`).join('')}</tbody></table></div>`;
const val = id => +$('#' + id).value;
/* several sliders at once; fmt: {id: v => text} */
function onSlide(ids, f, fmt = {}) { const g = () => { ids.forEach(i => setOut(i, fmt[i] ? fmt[i](val(i)) : plain(val(i), (($('#' + i).step.split('.')[1]) || '').length))); f(); }; ids.forEach(i => $('#' + i).addEventListener('input', g)); g(); return g; }
/* runs f until it returns false, one call per frame, and never when the reader has left the lesson */
function runner(button, f, label = 'Train') {
  let on = false, raf = 0;
  const stop = () => { on = false; cancelAnimationFrame(raf); if (button) button.textContent = label; };
  const loop = () => { if (!on) return; if (button && !button.isConnected || f() === false || button && !button.offsetParent) return stop(); raf = requestAnimationFrame(loop); };
  return { stop, get on() { return on; }, toggle() { if (on) return stop(); on = true; if (button) button.textContent = 'Pause'; loop(); } };
}

/* ---------- plots with honest axes: a range in, round labelled ticks out, nothing clamped ---------- */
function ticks(a, b, n = 5) {
  const raw = (b - a) / n, p = 10 ** Math.floor(Math.log10(raw)), s = [1, 2, 2.5, 5, 10].find(k => k * p >= raw - 1e-12) * p, t = [];
  for (let v = Math.ceil(a / s - 1e-9) * s; v <= b + s * 1e-6; v += s) t.push(Math.abs(v) < s * 1e-6 ? 0 : v);
  return { t, dp: Math.max(0, -Math.floor(Math.log10(s) + 1e-9) + (Math.abs(s / 10 ** Math.floor(Math.log10(s)) - 2.5) < 1e-6 ? 1 : 0)) };
}
let clipN = 0;
function Plot({ w = 520, h = 380, x = [0, 10], y = [0, 10], xl = '', yl = '', ty, L = ty ? 60 : 50, B = 46, T = 14, nx = 5, ny = 5, tx, Rr = tx ? 24 : 19 }) {
  /* room for the numbers of the y axis and, beside them, its rotated name. Text is drawn larger on small screens (see .plot text) */
  const fs = innerWidth <= 600 ? 17 : innerWidth <= 1000 ? 15 : 13, yt = ticks(y[0], y[1], ny), wide = Math.max(0, ...yt.t.map(v => (ty ? String(ty(v)).replace(/<[^>]*>/g, '') : plain(v, yt.dp)).length)) * fs * .58;
  L = Math.max(L, wide && wide + (yl ? 27 : 9));
  const X = v => L + (w - L - Rr) * (v - x[0]) / (x[1] - x[0]), Y = v => T + (h - T - B) * (1 - (v - y[0]) / (y[1] - y[0]));
  const ix = p => x[0] + (p - L) / (w - L - Rr) * (x[1] - x[0]), iy = p => y[0] + (1 - (p - T) / (h - T - B)) * (y[1] - y[0]);
  const line = (f, c, o = '', n = 160) => { const p = []; for (let i = 0; i <= n; i++) { const v = x[0] + (x[1] - x[0]) * i / n, q = f(v); if (Number.isFinite(q)) p.push([X(v), clamp(Y(q), -2000, 3000)]); } return `<path d="${linePath(p)}" fill="none" stroke="${c}" stroke-width="2.25" ${o}/>`; };
  function frame() {
    const a = ticks(x[0], x[1], nx), b = ticks(y[0], y[1], ny); let s = '';
    a.t.forEach(v => { s += `<path d="M${X(v)} ${T}V${h - B}" class="gl${v === 0 ? ' z' : ''}"/><text x="${X(v)}" y="${h - B + 18}" text-anchor="middle">${tx ? tx(v) : plain(v, a.dp)}</text>`; });
    b.t.forEach(v => { s += `<path d="M${L} ${Y(v)}H${w - Rr}" class="gl${v === 0 ? ' z' : ''}"/><text x="${L - 8}" y="${Y(v) + 4.5}" text-anchor="end">${ty ? ty(v) : plain(v, b.dp)}</text>`; });
    return s + (xl ? `<text class="axl" x="${(L + w - Rr) / 2}" y="${h - 6}" text-anchor="middle">${xl}</text>` : '') + (yl ? `<text class="axl" x="${-(T + h - B) / 2}" y="14" transform="rotate(-90)" text-anchor="middle">${yl}</text>` : '');
  }
  /* back: behind the grid (regions); inner: clipped to the axes; over: labels allowed outside */
  const draw = (inner, over = '', back = '', id = `clip${++clipN}`) => `<defs><clipPath id="${id}"><rect x="${L}" y="${T}" width="${w - L - Rr}" height="${h - T - B}"/></clipPath></defs><rect x="${L}" y="${T}" width="${w - L - Rr}" height="${h - T - B}" fill="${COL.paper}"/><g clip-path="url(#${id})">${back}</g>${frame()}<g clip-path="url(#${id})">${inner}</g>${over}`;
  return { w, h, x, y, X, Y, ix, iy, line, draw, L, B, T, Rr };
}
const ring = (x, y, r = 11, c = COL.ink) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="none" stroke="${c}" stroke-width="2"/>`;
/* class 1 is a filled blue disc, class 0 an open orange ring */
const mark = (x, y, c, r = 6, o = '') => (c ? `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${COL.one}" stroke="${COL.paper}" stroke-width="1.2" ${o}/>` : `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r - .7}" fill="${COL.paper}" stroke="${COL.zero}" stroke-width="2.4" ${o}/>`);
/* colour a plot by a function: f(x, y) > 0 is class 1. Drawn as thin horizontal strips */
function region(P, f, q = 5) {
  let d = '', d0 = '';
  for (let py = P.T; py < P.h - P.B; py += q) {
    let from = P.L, was = f(P.ix(P.L + q / 2), P.iy(py + q / 2)) > 0;
    for (let px = P.L + q; px <= P.w - P.Rr + q; px += q) { const end = px > P.w - P.Rr, on = !end && f(P.ix(px + q / 2), P.iy(py + q / 2)) > 0; if (end || on !== was) { const s = `M${from} ${py}H${Math.min(px, P.w - P.Rr)}v${q + .4}H${from}z`; if (was) d += s; else d0 += s; from = px; was = on; } }
  }
  return `<path d="${d0}" fill="${COL.zeroBg}"/><path d="${d}" fill="${COL.oneBg}"/>`;
}
/* drag things that carry data-p="index". The svg element stays, only its contents are redrawn */
function draggable(svg, P, { move, add, end }) {
  let i = null; svg.style.touchAction = 'pan-y'; svg.classList.add('drags');
  const at = e => { const [a, b] = svgPt(svg, e); return [P.ix(a), P.iy(b)]; };
  svg.addEventListener('pointerdown', e => { const t = e.target.closest('[data-p]'); if (t) { i = +t.dataset.p; svg.setPointerCapture(e.pointerId); svg.style.touchAction = 'none'; e.preventDefault(); } else if (add) { const [x, y] = at(e); if (x >= P.x[0] && x <= P.x[1] && y >= P.y[0] && y <= P.y[1]) add(x, y); } });
  svg.addEventListener('pointermove', e => { if (i === null) return; const [x, y] = at(e); move(i, clamp(x, ...P.x), clamp(y, ...P.y)); });
  ['pointerup', 'pointercancel'].forEach(t => svg.addEventListener(t, () => { if (i !== null && end) end(i); i = null; svg.style.touchAction = 'pan-y'; }));
  svg.addEventListener('touchstart', e => { if (e.target.closest('[data-p]')) e.preventDefault(); }, { passive: false });
}
const legend = a => `<p class="legend">${a.map(([c, t, k]) => `<span><i class="${k || ''}" style="--k:${c}"></i>${t}</span>`).join('')}</p>`;
const classLegend = (one, zero) => `<p class="legend"><span><i class="dot" style="--k:${COL.one}"></i>${one}</span><span><i class="dot open" style="--k:${COL.zero}"></i>${zero}</span></p>`;

/* ---------- predict first: outlined choices, then a sentence that sends the reader to the lab ---------- */
const GUESS = [];
function guessBox(q, opts, ans, why) { GUESS.push({ ans, why }); return `<div class="guessbox" data-guessbox="${GUESS.length - 1}"><p class="ask">${q}</p><div class="opts">${opts.map((o, i) => `<button type="button" class="pickb" data-g="${i}" aria-pressed="false">${o}</button>`).join('')}</div><p class="gwhy" role="status"></p></div>`; }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-g]'); if (!b) return; const box = b.closest('.guessbox'), g = GUESS[+box.dataset.guessbox], k = +b.dataset.g;
  $$('[data-g]', box).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  $('.gwhy', box).innerHTML = `<b>${k === g.ans ? 'Yes.' : 'Good guess, but no.'}</b> ${M(g.why)}`;
});

/* ---------- worked example, one step at a time ---------- */
/* steps: [[title, html]]. pic(k) may draw a picture for step k */
const hand = (id, steps, pic) => `<div class="hand1${pic ? ' has-pic' : ''}" id="${id}">${pic ? '<div class="hand-pic"></div>' : ''}<div><ol class="hsteps">${steps.map(([t, h]) => `<li class="hs"><h4>${t}</h4><div>${h}</div></li>`).join('')}</ol><div class="bar">${btn('hnext', 'Next step')}${btn('hall', 'Show all steps', 'quiet')}${btn('hreset', 'Start over', 'quiet')}</div></div></div>`;
function initHand(id, pic) {
  const h = $('#' + id), all = $$('.hs', h); let k = 1;
  const draw = () => { all.forEach((e, i) => { e.hidden = i >= k; e.classList.toggle('now', i === k - 1); }); $('[data-act=hnext]', h).hidden = $('[data-act=hall]', h).hidden = k >= all.length; $('[data-act=hreset]', h).hidden = k < 2; if (pic) $('.hand-pic', h).innerHTML = pic(k); };
  onAct(h, { hnext: () => { k++; draw(); all[k - 1].scrollIntoView({ block: 'nearest', behavior: REDUCED ? 'auto' : 'smooth' }); }, hall: () => { k = all.length; draw(); }, hreset: () => { k = 1; draw(); } }); draw();
}
const al = (...rows) => MathTex({ block: true, tex: aligned(rows) });
const mb = t => MathTex({ block: true, tex: t });

/* ---------- maths folds: [title, html or function]. A function is drawn each time the fold opens, so it uses the reader's latest numbers ---------- */
const needs = (id, name) => `<a class="needs" href="#primer/${id}">Maths you need: ${name}</a>`;
const proof = (steps, numbers, label = 'With your numbers') => `<div class="prf"><div>${steps}</div><div class="own"><h4>${label}</h4>${numbers}</div></div>`;
const aloud = t => `<span class="sr">${t}</span>`;

/* ---------- Python in Data / Train / Use tabs ---------- */
/* programs: [{name, tabs: [[label, code, note]]}] */
const codeTabs = programs => `<div class="pyc" data-pyc>${programs.length > 1 ? `<div class="bar">${seg('prog', programs.map((p, i) => [i, p.name]), 0, 'Program')}</div>` : ''}<div class="py"><div class="py-bar"><div class="tabl" role="tablist" aria-label="Part of the program"></div>${btn('cpart', 'Copy', 'small quiet')}${btn('call', 'Copy all three', 'small quiet')}</div><pre tabindex="0"><code></code></pre></div><p class="py-note"></p></div>`;
function initCode(host, programs) {
  let t = 0, k = 0; const all = () => programs[t].tabs;
  const draw = () => {
    $('.tabl', host).innerHTML = all().map((q, i) => `<button type="button" role="tab" data-k="${i}" aria-selected="${i === k}" tabindex="${i === k ? 0 : -1}">${q[0]}</button>`).join('');
    $('pre code', host).innerHTML = paintLines(all()[k][1]).map(l => `<span class="ln">${l || ' '}</span>`).join(''); $('pre', host).scrollTop = 0;
    $('.py-note', host).innerHTML = M(all()[k][2] || '');
  };
  const say_ = (b, t0) => async txt => { const ok = await copyText(txt); b.textContent = ok ? 'Copied' : 'Copy blocked: select the text'; setTimeout(() => { b.textContent = t0; }, 1600); };
  onSeg(host, 'prog', v => { t = +v; k = 0; draw(); });
  $('.tabl', host).addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { k = +b.dataset.k; draw(); $(`[data-k="${k}"]`, host).focus(); } });
  $('.tabl', host).addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); k = (k + d + all().length) % all().length; draw(); $(`[data-k="${k}"]`, host).focus(); });
  onAct(host, { cpart: b => say_(b, 'Copy')(all()[k][1] + '\n'), call: b => say_(b, 'Copy all three')(all().map(p => p[1]).join('\n\n') + '\n') });
  draw();
}
async function copyText(t) { /* pages opened from a folder may not have the clipboard API */
  try { await navigator.clipboard.writeText(t); return true; } catch (e) { /* the old way below */ }
  const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select();
  let ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; } a.remove(); return ok;
}

/* ---------- quick check: [{q, o, a, why, go: [element id or stage, label]}] ---------- */
const checks = (lessonId, qs) => `<div class="checks">${qs.map((q, i) => `<div class="quiz" data-q="${i}"><h3>${i + 1}. ${q.q}</h3><div class="qo">${q.o.map((o, k) => `<button type="button" class="pickb" data-o="${k}">${o}</button>`).join('')}</div><div class="qf" role="status"></div></div>`).join('')}<p class="qscore" role="status"></p><div class="bar">${btn('qreset', 'Try the questions again', 'quiet')}</div></div>`;
function initChecks(host, qs, lessonId, done) {
  let ans = {};
  host.addEventListener('click', e => {
    const b = e.target.closest('[data-o]'); if (!b) return; const box = b.closest('.quiz'), i = +box.dataset.q, k = +b.dataset.o, q = qs[i]; if (i in ans) return; ans[i] = k;
    $$('[data-o]', box).forEach((x, j) => { x.disabled = true; if (j === q.a) x.classList.add('good'); else if (j === k) x.classList.add('bad'); });
    $('.qf', box).innerHTML = `<p><b>${k === q.a ? 'Right.' : 'Not this one.'}</b> ${M(typeof q.why === 'function' ? q.why() : q.why)}</p>${q.go ? `<a href="#${/\//.test(q.go[0]) || byId(q.go[0]) ? q.go[0] : lessonId + '/' + q.go[0]}" class="again">${q.go[1]}</a>` : ''}`;
    if (Object.keys(ans).length === qs.length) { const ok = qs.filter((x, j) => ans[j] === x.a).length; $('.qscore', host).innerHTML = `<b>${ok} of ${qs.length}</b> right on the first try.${ok < qs.length ? ' The links under the others lead to the place where you can try it.' : ''}`; done(); }
  });
  onAct(host, { qreset: () => { ans = {}; $('.qscore', host).innerHTML = ''; $$('.quiz', host).forEach(x => { $$('[data-o]', x).forEach(b => { b.disabled = false; b.classList.remove('good', 'bad'); }); $('.qf', x).innerHTML = ''; }); } });
}
/* the line where f(x, y) = level, by marching squares */
function contour(P, f, level = 0, o = '', q = 7) {
  let d = ''; const nx = Math.ceil((P.w - P.L - P.Rr) / q), ny = Math.ceil((P.h - P.T - P.B) / q), g = []; for (let j = 0; j <= ny; j++) { g.push([]); for (let i = 0; i <= nx; i++) g[j].push(f(P.ix(P.L + i * q), P.iy(P.T + j * q)) - level); }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const c = [g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i]], x = P.L + i * q, y = P.T + j * q, at = [[x, y], [x + q, y], [x + q, y + q], [x, y + q]], p = [];
    for (let e = 0; e < 4; e++) { const a = c[e], b = c[(e + 1) % 4]; if (a > 0 !== b > 0) { const t = a / (a - b), A = at[e], B = at[(e + 1) % 4]; p.push(`${(A[0] + t * (B[0] - A[0])).toFixed(1)} ${(A[1] + t * (B[1] - A[1])).toFixed(1)}`); } }
    for (let e = 0; e + 1 < p.length; e += 2) d += `M${p[e]}L${p[e + 1]}`;
  }
  return `<path d="${d}" fill="none" stroke-linecap="round" ${o}/>`;
}
