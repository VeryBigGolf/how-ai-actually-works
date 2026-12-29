/* Shared building blocks: KaTeX rendering, numbered equations, matrices,
   the matrix explorer, prediction checks, callouts and code panels. */
const R = String.raw;
const $ = (s, e = document) => e.querySelector(s);
const $$ = (s, e = document) => [...e.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- KaTeX ---------- */
const ROLE = { Q: '#2563eb', K: '#b45309', V: '#047857', M: '#be123c', P: '#7c3aed', G: '#5f6880' };
const texCache = new Map();
/* \cQ{..} \cK{..} \cV{..} \cM{..} \cP{..} colour by role; \b{X} is an upright bold matrix; \why{..} a muted reason */
function expandMacros(t) {
  return t
    .replace(/\\c([QKVMPG])(?![A-Za-z])/g, (_, r) => `\\textcolor{${ROLE[r]}}`)
    .replace(/\\b\{/g, '\\mathbf{')
    .replace(/\\why\{/g, '\\quad\\textcolor{#5f6880}{\\footnotesize\\textsf{');
}
function closeWhy(t) { /* \why{text} opens two groups, so add the second closing brace */
  let out = '', i = 0;
  for (;;) {
    const at = t.indexOf('\\why{', i);
    if (at < 0) return out + t.slice(i);
    let depth = 0, j = at + 4;
    do { if (t[j] === '{') depth++; if (t[j] === '}') depth--; j++; } while (depth);
    out += t.slice(i, j) + '}'; i = j;
  }
}
function tex(t, block) {
  const key = (block ? 'B' : 'I') + t;
  if (texCache.has(key)) return texCache.get(key);
  const h = katex.renderToString(expandMacros(closeWhy(t)), { displayMode: !!block, throwOnError: false, strict: false, trust: false }).replace(/\$/g, '&#36;'); /* so M() never re-reads rendered output */
  if (texCache.size > 4000) texCache.clear();
  texCache.set(key, h);
  return h;
}
/* The reusable maths component of the site. */
const MathTex = ({ tex: t, block }) => (block ? `<div class="tex-block" tabindex="0" role="group" aria-label="Equation">${tex(t, true)}</div>` : tex(t, false));
/* equations are written as 1.x and 4.x in the older files; readers see the lesson number */
const EQN = n => String(n).replace(/^1\./, '2.').replace(/^4\./, '27.');
const eqId = n => 'eq-' + String(n).replace('.', '-');
/* Prose with $inline$, $$display$$ and Eq.(n) links. Only for the site's own text. */
const M = s => s
  .replace(/\$\$([\s\S]+?)\$\$/g, (_, t) => MathTex({ tex: t, block: true }))
  .replace(/\$([^$]+?)\$/g, (_, t) => tex(t))
  .replace(/Eq\.\((\d\.\d+)\)/g, (_, n) => `<a class="eqref" href="#${eqId(n)}" data-go="${eqId(n)}">Eq. (${EQN(n)})</a>`);

/* ---------- numbers ---------- */
function num(x, dp = 2) {
  if (x === -Infinity) return R`-\infty`;
  if (x === Infinity) return R`\infty`;
  if (Number.isNaN(x)) return R`\text{undefined}`;
  if (x !== 0 && (Math.abs(x) >= 1e6)) { const e = Math.floor(Math.log10(Math.abs(x))); return `${(x / 10 ** e).toFixed(2)}\\times 10^{${e}}`; }
  const s = x.toFixed(dp);
  return /^-0\.?0*$/.test(s) ? s.slice(1) : s;
}
const par = (x, dp) => `(${num(x, dp)})`;
const plain = (x, dp = 2) => (x === -Infinity ? '−∞' : !Number.isFinite(x) ? 'undefined' : Math.abs(x) >= 1e6 ? x.toExponential(2).replace('e+', '×10^') : num(x, dp).replace('-', '−'));
const signed = (x, dp) => (num(x, dp)[0] === '-' ? num(x, dp).replace('-', '- ') : '+ ' + num(x, dp));
const exact2 = A => A.every(r => r.every(x => !Number.isFinite(x) || Math.abs(x * 100 - Math.round(x * 100)) < 1e-9));
const dpOf = A => (exact2(A) ? 2 : 3);
const bmat = (A, dp) => { dp = dp == null ? dpOf(A) : dp; return R`\begin{bmatrix}` + A.map(r => r.map(x => num(x, dp)).join(' & ')).join(R`\\`) + R`\end{bmatrix}`; };
const aligned = rows => R`\begin{aligned}` + rows.join(R` \\[9pt] `) + R`\end{aligned}`;
const joinSum = a => a.map((t, i) => (i && t[0] !== '-' ? '+ ' : i ? '- ' : '') + (i && t[0] === '-' ? t.slice(1) : t)).join(' ');

/* ---------- textbook blocks ---------- */
function eq(n, t, where) {
  return `<figure class="eq" id="${eqId(n)}"><div class="eq-row"><div class="eq-body" tabindex="0" role="group" aria-label="Equation ${EQN(n)}">${tex(t, true)}</div><span class="eq-n">(${EQN(n)})</span></div>${
    where ? `<details class="wh"><summary>What each letter means</summary><dl class="where">${where.map(([s, d]) => `<div><dt>${tex(s)}</dt><dd>${M(d)}</dd></div>`).join('')}</dl></details>` : ''}</figure>`;
}
const CALL = { def: 'Definition', key: 'Key result', dim: 'Dimension check', ex: 'Worked example (live numbers)', proof: 'Proof', note: 'Note' };
/* proofs and shape checks stay closed until someone wants them */
const callout = (kind, title, body) => (kind === 'dim' || kind === 'proof') ? full(kind === 'dim' ? 'Check the shapes' : `Proof: ${title}`, body) : `<aside class="call call-${kind}"><h4>${CALL[kind]}${title ? `: ${M(title)}` : ''}</h4>${M(body)}</aside>`;
const full = (title, body, open) => `<details class="full"${open ? ' open' : ''}><summary>${M(title)}</summary><div class="full-b">${M(body)}</div></details>`;
const remember = t => `<p class="remember">${M(t)}</p>`;
const step = (ch, n, title) => `<h2 class="step" id="ch${ch}-step${n}">${M(title)}</h2>`;
const btn = (act, label, cls = '') => `<button type="button" class="btn ${cls}" data-act="${act}">${label}</button>`;
const slider = (id, label, min, max, st, val, aria) => `<label class="sl" for="${id}"><span class="sl-l">${M(label)}</span><input type="range" id="${id}" min="${min}" max="${max}" step="${st}" value="${val}" aria-label="${esc(aria || label.replace(/[$\\]/g, ''))}"><output id="${id}-o" for="${id}">${val}</output></label>`;
const seg = (name, opts, cur, label) => `<div class="seg" role="group" aria-label="${esc(label || name)}">${opts.map(([v, l]) => `<button type="button" data-seg="${name}" data-v="${v}" aria-pressed="${String(v) === String(cur)}">${l}</button>`).join('')}</div>`;
function setSeg(host, name, v) { $$(`[data-seg="${name}"]`, host).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === String(v)))); }
function onSeg(host, name, f) { host.addEventListener('click', e => { const b = e.target.closest(`[data-seg="${name}"]`); if (b && host.contains(b)) { setSeg(host, name, b.dataset.v); f(b.dataset.v); } }); }
function onAct(host, map) { host.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && map[b.dataset.act]) map[b.dataset.act](b, e); }); }
const setOut = (id, v) => { const o = document.getElementById(id + '-o'); if (o) o.innerHTML = v; };
function flash(el) { if (!el) return; el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); }
function goTo(id) { const el = document.getElementById(id); if (!el) return; for (let d = el.closest('details'); d; d = d.parentElement.closest('details')) d.open = true; el.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'center' }); flash(el); }

/* ---------- shape badges ---------- */
const shp = A => `[${A.length} × ${A[0].length}]`;
const badge = t => `<span class="badge">${t}</span>`;

/* ---------- a printed-looking matrix made of HTML cells ---------- */
function mx(A, o = {}) {
  const dp = o.dp == null ? dpOf(A) : o.dp, cols = A[0].length;
  const cell = (x, i, j) => {
    const cls = ['mc']; if (o.cls) { const c = o.cls(x, i, j); if (c) cls.push(c); }
    const st = o.heat ? ` style="background:${o.heat(x, i, j)}"` : '';
    return o.pick
      ? `<button type="button" class="${cls.join(' ')}" data-i="${i}" data-j="${j}"${st} aria-label="row ${i + 1}, column ${j + 1}: ${plain(x, dp)}">${plain(x, dp)}</button>`
      : `<span class="${cls.join(' ')}" data-i="${i}" data-j="${j}"${st}>${plain(x, dp)}</span>`;
  };
  return `<div class="mx" data-m="${o.id == null ? '' : o.id}">
    <div class="mx-name">${o.name ? tex(o.name) : '&nbsp;'}</div>
    <div class="mx-scroll"><div class="mx-in" style="--n:${cols}">
      ${o.cols ? `<div class="mx-cols${o.rows ? ' has-rows' : ''}">${o.cols.map(c => `<span>${esc(c)}</span>`).join('')}</div>` : ''}
      <div class="mx-mid">${o.rows ? `<div class="mx-rows">${o.rows.map(r => `<span>${esc(r)}</span>`).join('')}</div>` : ''}
      <div class="mx-grid">${A.map((r, i) => r.map((x, j) => cell(x, i, j)).join('')).join('')}</div></div></div></div>
    <div class="mx-shape">${A.length} × ${cols}</div></div>`;
}

/* ---------- explorer: pick a result cell, see its ingredients ----------
   o.mats: [{A,name,rows,cols,hl:(i,j)=>'cell'|'row'|'col'|null,heat,dp}], the last one is the result
   o.ops:  the signs between them;  o.expand(i,j) returns a KaTeX string;  o.badge  the shape line */
function explorer(host, o) {
  let pin = o.start || [0, 0];
  const last = () => o.mats.length - 1;
  function paint(i, j) {
    $$('.mx', host).forEach(m => {
      const k = +m.dataset.m, how = k === last() ? 'cell' : (o.mats[k].hl || (() => null))(i, j);
      $$('.mc', m).forEach(c => {
        const a = +c.dataset.i, b = +c.dataset.j, H = Array.isArray(how) ? how : [how];
        const on = H.some(h => h === 'cell' ? a === i && b === j : h === 'row' ? a === i : h === 'col' ? b === j : h === 'colcell' ? b === j : typeof h === 'object' && h ? h.i === a && h.j === b : false);
        c.classList.toggle(k === last() ? 'on-out' : k === 0 ? 'on-l' : 'on-r', on);
      });
    });
    $('.ex-eq', host).innerHTML = tex(o.expand(i, j), true);
  }
  function draw() {
    pin = [clamp(pin[0], 0, o.mats[last()].A.length - 1), clamp(pin[1], 0, o.mats[last()].A[0].length - 1)];
    host.classList.add('ex');
    const parts = [];
    o.mats.forEach((m, k) => { if (k) parts.push(`<span class="op">${tex(o.ops[k - 1])}</span>`); parts.push(mx(m.A, { ...m, id: k, pick: k === last() })); });
    host.innerHTML = `${o.badge ? `<p class="ex-badge">${badge(o.badge)}</p>` : ''}<div class="mxs">${parts.join('')}</div>
      <p class="ex-hint">Hover, tap or tab to any cell of the last matrix to see the arithmetic behind it.</p>
      <div class="ex-eq" tabindex="0" role="group" aria-label="Expanded arithmetic for the chosen cell"></div>`;
    paint(...pin);
  }
  if (!host._ex) {
    host._ex = true;
    const at = e => { const c = e.target.closest('button.mc'); return c && [+c.dataset.i, +c.dataset.j]; };
    host.addEventListener('pointerover', e => { const p = at(e); if (p && e.pointerType === 'mouse') host._paint(...p); });
    host.addEventListener('focusin', e => { const p = at(e); if (p) { host._pin(p); host._paint(...p); } });
    host.addEventListener('click', e => { const p = at(e); if (p) { host._pin(p); host._paint(...p); } });
    host.addEventListener('pointerleave', () => host._paint(...host._get()));
  }
  host._pin = p => { pin = p; }; host._get = () => pin; host._paint = paint;
  draw();
  return { set(n) { Object.assign(o, n); draw(); } };
}
/* L · R (+ b) = C with the full dot product */
function mulExpand(L, Rm, C, b, sym = ['a', 'b', 'c', 'b']) {
  const dl = dpOf(L), dr = dpOf(Rm), dc = dpOf(C);
  return (i, j) => {
    const n = Rm.length, terms = L[i].map((x, k) => x * Rm[k][j]);
    const bias = b ? ` + ${sym[3]}_{${j + 1}}` : '';
    const bn = b ? ` ${signed(b[0][j], dpOf(b))}` : '';
    return aligned([
      R`${sym[2]}_{${i + 1},${j + 1}} &= \sum_{k=1}^{${n}} ${sym[0]}_{${i + 1},k}\,${sym[1]}_{k,${j + 1}}${bias} \why{row ${i + 1} of the left matrix, column ${j + 1} of the right one}`,
      `&= ${L[i].map((x, k) => par(x, dl) + par(Rm[k][j], dr)).reduce((a, t, k) => a + (k ? (k % 4 === 0 ? R` \\ &\qquad + ` : ' + ') : '') + t, '')}${bn}`,
      `&= ${terms.map((t, k) => (k ? signed(t, 3) : num(t, 3))).join(' ')}${bn}`,
      R`&= \boxed{${num(C[i][j], dc)}}`
    ]);
  };
}
function mulExplorer(host, { L, Rm, b, C, nL, nR, nb, nC, rows, midCols, outCols, rRows, start, sym, heat }) {
  const mats = [{ A: L, name: nL, rows, hl: () => 'row' }, { A: Rm, name: nR, cols: outCols, rows: rRows, hl: () => 'col' }], ops = [R`\cdot`];
  if (b) { mats.push({ A: b, name: nb, hl: () => 'col' }); ops.push('+'); }
  mats.push({ A: C, name: nC, rows, cols: outCols, heat }); ops.push('=');
  const o = { mats, ops, start, badge: `${shp(L)} · ${shp(Rm)}${b ? ` + ${shp(b)}` : ''} = ${shp(C)}`, expand: mulExpand(L, Rm, C, b, sym) };
  return explorer(host, o);
}

/* ---------- an optional question ---------- */
function predict(host, { q, opts, ans, why }) {
  host.className = 'predict';
  host.innerHTML = `<details><summary>Can you predict it? One question</summary><p>${M(q)}</p><div class="opts">${opts.map((o, i) => `<button type="button" data-o="${i}">${M(o)}</button>`).join('')}</div>
    <p class="verdict" role="status"></p></details>`;
  host.addEventListener('click', e => {
    const b = e.target.closest('[data-o]'); if (!b || host.dataset.done) return;
    host.dataset.done = 1; const i = +b.dataset.o;
    $$('[data-o]', host).forEach((x, k) => { x.disabled = true; if (k === ans) x.classList.add('good'); else if (k === i) x.classList.add('bad'); });
    $('.verdict', host).innerHTML = `<b>${i === ans ? 'That is right.' : 'Not quite.'}</b> ${M(why)}`;
  });
}

/* ---------- code panel: every line points at an equation and a visual ---------- */
const KW = /^(def|return|for|in|if|elif|else|import|from|as|not|and|or|is|while|break|continue|with|class|lambda|pass|yield|try|except|assert|del|global)$/;
const TOK = /([frb]?"[^"]*"|[frb]?'[^']*')|(#.*$)|(@[\w.]+)|((?:\b\d[\d_]*(?:\.\d+)?|\B\.\d+)(?:e[+-]?\d+)?\b)|([A-Za-z_]\w*)|(\s+)|([^\sA-Za-z_0-9"'#@]+|.)/g;
/* one colour for each kind of word: keyword, function, class, text, number, named setting, comment */
function paintCode(line) {
  let out = '', prev = ''; const imp = /^\s*(from|import)\b/.test(line);
  for (const m of line.matchAll(TOK)) {
    const t = m[0], rest = line.slice(m.index + t.length); let k = '';
    if (m[1]) k = 'st'; else if (m[2]) k = 'cm'; else if (m[3]) k = 'fn'; else if (m[4]) k = 'nu'; else if (m[7]) k = 'op';
    else if (m[5]) k = KW.test(t) ? 'kw' : /^(True|False|None)$/.test(t) ? 'nu' : prev === 'class' ? 'cl' : prev === 'def' ? 'fn' : /^=(?!=)/.test(rest) ? 'pa' : t === 'self' ? 'pa' : /^[A-Z]\w*[a-z]/.test(t) && (imp || /^[(.]/.test(rest)) ? 'cl' : /^\(/.test(rest) ? 'fn' : '';
    out += k ? `<i class="x-${k}">${esc(t)}</i>` : esc(t); if (t.trim()) prev = t;
  }
  return out;
}
/* a whole program: a text in three quotes runs over several lines */
function paintLines(src) {
  let open = false;
  return src.split('\n').map(l => {
    if (!l.includes('"""')) return open ? `<i class="x-st">${esc(l)}</i>` : paintCode(l);
    return l.split(/([frb]?""")/).map((s, i) => { if (i % 2) { open = !open; return `<i class="x-st">${esc(s)}</i>`; } return open ? `<i class="x-st">${esc(s)}</i>` : paintCode(s); }).join('');
  });
}
const codeText = blocks => blocks.map(b => b[1]).join('\n');
/* blocks: [key, text]; map: key -> {label, tex, go:[element ids], extra(host)} */
function codePanel(host, { blocks, map, side, onKey }) {
  let n = 0;
  host.className = 'code';
  host.innerHTML = `<div class="code-l"><div class="code-bar"><span>Python</span>${btn('copy', 'Copy code', 'small')}</div><pre tabindex="0"><code>${
    blocks.map(([k, t]) => t.split('\n').map(l => `<span class="ln${map[k] ? ' has' : ''}" data-k="${k}"${map[k] ? ' tabindex="0" role="button"' : ''}><em>${++n}</em>${paintCode(l) || ' '}</span>`).join('')).join('')
  }</code></pre></div><div class="code-r"><div class="mirror" aria-live="polite"></div>${side || ''}</div>`;
  let cur = null, touched = false;
  function show(k) {
    if (!map[k] || k === cur) return; cur = k; const m = map[k];
    $$('.ln', host).forEach(l => l.classList.toggle('on', l.dataset.k === k));
    $('.mirror', host).innerHTML = `<h5>${M(m.label)}</h5>${m.tex ? `<div class="tex-block">${tex(m.tex, true)}</div>` : ''}${m.note ? `<p>${M(m.note)}</p>` : ''}${(m.go || []).map(g => `<button type="button" class="linkish" data-go="${g[0]}">${g[1]}</button>`).join('')}`;
    $$('.code-hit').forEach(x => x.classList.remove('code-hit'));
    if (touched) (m.go || []).forEach(g => { const el = document.getElementById(g[0]); if (el) el.classList.add('code-hit'); });
    if (onKey) onKey(k);
  }
  const f = e => { const l = e.target.closest('.ln.has'); if (l) { touched = true; show(l.dataset.k); } };
  ['pointerover', 'focusin', 'click'].forEach(t => host.addEventListener(t, f));
  onAct(host, { copy: b => { navigator.clipboard.writeText(codeText(blocks)).then(() => { b.textContent = 'Copied'; }, () => { b.textContent = 'Select the text to copy it'; }); setTimeout(() => { b.textContent = 'Copy code'; }, 1800); } });
  show(blocks.find(b => map[b[0]])[0]);
  return { show, set(nb) { blocks = nb; } };
}

/* ---------- tiny SVG chart helper ---------- */
function linePath(pts) { return pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(''); }
function spark(vals, { w = 320, h = 130, color = 'var(--c)', label = 'Loss', x = 'step', second } = {}) {
  const good = vals.filter(Number.isFinite), all = second ? good.concat(second.vals.filter(Number.isFinite)) : good;
  const L = 44, B = 24, T = 12, Rr = 8, max = Math.max(...all, 1e-9) * 1.05, n = Math.max(vals.length - 1, 1);
  const X = i => L + (w - L - Rr) * i / n, Y = v => T + (h - T - B) * (1 - Math.min(v, max) / max);
  const draw = (vs, c, dash) => { const p = vs.map((v, i) => [X(i), Y(v)]).filter(q => Number.isFinite(q[1])); return p.length > 1 ? `<path d="${linePath(p)}" fill="none" stroke="${c}" stroke-width="1.75"${dash ? ' stroke-dasharray="4 3"' : ''}/>` : p.length ? `<circle cx="${p[0][0]}" cy="${p[0][1]}" r="3" fill="${c}"/>` : ''; };
  const f = v => (v >= 100 ? v.toFixed(0) : v >= 1 ? v.toFixed(1) : v.toFixed(2));
  return `<svg viewBox="0 0 ${w} ${h}" class="spark" role="img" aria-label="${esc(label)} over ${vals.length - 1} ${x}s, latest ${good.length ? f(good[good.length - 1]) : ''}">
    <path d="M${L} ${T}V${h - B}H${w - Rr}" fill="none" stroke="var(--edge)"/><text x="${L - 5}" y="${T + 9}" text-anchor="end">${max < 1e6 ? f(max / 1.05) : max.toExponential(0)}</text><text x="${L - 5}" y="${h - B}" text-anchor="end">0</text>
    <text x="${w - Rr}" y="${h - 7}" text-anchor="end">${vals.length - 1} ${x}s</text><text x="${L}" y="${h - 7}">0</text>${draw(vals, color)}${second ? draw(second.vals, second.color, true) : ''}</svg>`;
}
const svgPt = (svg, e) => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return [p.x, p.y]; };
