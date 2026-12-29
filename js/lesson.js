/* The frame every new lesson uses: four screens, then its proof screens, then short maths pages.
   A lesson only brings its pictures and numbers. This file owns the point, the one bold button, Back and Next.
   Addresses: #random-forest/2, #random-forest/proof/1, #maths/variance/1 */
const LESSONS = (() => {
  const list = [], maths = [], SITE = document.title;
  let sec = null, last = '', link = '';
  const by = (a, id) => a.find(x => x.id === id);

  function add(l) { l.st = { used: {} }; l.page = []; l.from = 1; list.push(l); }
  function addMaths(m) { maths.push(m); }

  /* o: name, ch, up [label, href], n, k, href(i), titles, back [label, href], next [label, href], bold, title */
  function chrome(o) {
    const top = $('.top'), foot = $('.foot'), all = $('.top .all');
    top.hidden = foot.hidden = false; $('footer').hidden = true;
    top.dataset.ch = foot.dataset.ch = sec.dataset.ch = o.ch;
    all.textContent = o.up[0]; all.href = o.up[1];
    $('.top h1').innerHTML = `${o.name} <span class="of">${o.k + 1} of ${o.n}</span>`;
    $('.bars-nav').innerHTML = Array.from({ length: o.n }, (_, i) => `<a href="${o.href(i)}" title="${esc(o.titles[i])}" aria-label="${i + 1} of ${o.n}: ${esc(o.titles[i])}"${i <= o.k ? ' class="past"' : ''}${i === o.k ? ' aria-current="step"' : ''}></a>`).join('');
    foot.innerHTML = `<div class="wrap">${o.back[0] === o.next[0] ? '<span></span>' : `<a class="btn" href="${o.back[1]}">${o.back[0]}</a>`}<a class="btn next${o.bold ? ' go' : ''}" href="${o.next[1]}">${o.next[0]}</a></div>`;
    document.title = `${o.title} | ${SITE}`;
  }
  function open(page) {
    [...$('#main').children].forEach(s => { s.hidden = s !== sec; });
    [...sec.children].forEach(p => { p.hidden = p !== page; });
    scrollTo(0, 0); $('h2', page).focus({ preventScroll: true });
  }
  const words = t => { const d = document.createElement('div'); d.innerHTML = M(t); $$('.katex-html,annotation', d).forEach(x => x.remove()); return d.textContent; };
  function blank(cls) { const p = document.createElement('div'); p.className = `lesson ${cls}`; sec.append(p); return p; }

  const NAMES = ['The problem', 'Try it', 'By hand', 'The code'];
  function showScreen(l, k) {
    const st = l.st, used = () => {
      st.used[k] = true;
      $$('.btn.go', l.page[k]).forEach(b => b.classList.remove('go'));
      if (last === `${l.id}/${k + 1}`) $('.foot .next').classList.add('go');
    };
    if (!l.page[k]) {
      const p = l.page[k] = blank(`screen s${k + 1}`), s = l.screens[k];
      p.innerHTML = M(`<h2 tabindex="-1">${l.points[k]}</h2>${s.html(st)}`);
      if (k) { const side = $('.act', p); side.insertAdjacentHTML('afterend', `<a class="proof" href="#${l.id}/proof/1">See the proof</a>`); }
      onGuess(p, st, used);
      if (s.init) s.init(p, st, used);
    }
    l.from = k; last = `${l.id}/${k + 1}`;
    if (l.screens[k].enter) l.screens[k].enter(l.page[k], st);
    const at = list.indexOf(l), nx = list[at + 1];
    chrome({ name: l.name, ch: l.ch, up: ['All lessons', '#'], n: 4, k, titles: NAMES, href: i => `#${l.id}/${i + 1}`,
      back: ['Back', k ? `#${l.id}/${k}` : '#'], next: k < 3 ? ['Next', `#${l.id}/${k + 2}`] : nx ? [`Next lesson: ${nx.name}`, `#${nx.id}/1`] : ['All lessons', '#'], bold: !!st.used[k], title: `${l.name}: ${NAMES[k]}` });
    open(l.page[k]);
  }
  /* Proofs are drawn on every visit, so they always show the student's latest numbers. */
  function showPages(o) {
    $$('.proofpage', sec).forEach(p => p.remove());
    const p = blank('proofpage'), s = o.pages[o.k];
    p.innerHTML = M(`<h2 tabindex="-1">${s.t}</h2>${s.html(o.st)}`); if (s.init) s.init(p, o.st);
    last = o.at;
    chrome({ name: o.name, ch: o.ch, up: o.up, n: o.pages.length, k: o.k, titles: o.pages.map(x => words(x.t)), href: i => `${o.base}/${i + 1}`,
      back: o.k ? ['Back', `${o.base}/${o.k}`] : o.up, next: o.k < o.pages.length - 1 ? ['Next', `${o.base}/${o.k + 2}`] : o.up, bold: true, title: words(s.t) });
    open(p);
  }

  function route(hash) {
    if (!sec) { sec = document.createElement('section'); sec.id = 'lesson'; sec.className = 'wrap'; sec.hidden = true; $('#main').append(sec); sec.addEventListener('click', e => { if (e.target.closest('.needs')) link = last; }); }
    const [id, a, b] = hash.split('/'), pick = (v, n) => clamp((parseInt(v, 10) || 1) - 1, 0, n - 1);
    const l = by(list, id);
    if (l && a === 'proof') {
      const k = pick(b, l.proofs.length);
      showPages({ pages: l.proofs, k, st: l.st, name: `${l.name}: the proof`, ch: l.ch, up: ['Back to the lesson', `#${l.id}/${l.from + 1}`], base: `#${l.id}/proof`, at: `${l.id}/proof/${k + 1}` });
      return true;
    }
    if (l) { showScreen(l, pick(a, 4)); return true; }
    const m = id === 'maths' && by(maths, a);
    if (m) {
      const k = pick(b, m.pages.length), at = `maths/${m.id}/${k + 1}`;
      if (link) { m.back = link; link = ''; } /* set by the link that was pressed, so Back never goes round in a circle */
      showPages({ pages: m.pages, k, name: `Maths you need: ${m.name}`, ch: 0, up: ['Back to the proof', `#${m.back || m.home}`], base: `#maths/${m.id}`, at });
      return true;
    }
    last = ''; const up = $('.top .all'); up.textContent = 'All lessons'; up.href = '#'; sec.hidden = true;
    return false;
  }
  function onGuess(p, st, used) {
    $$('[data-guess]', p).forEach(b => b.addEventListener('click', () => {
      st.guess = b.dataset.guess; st.guessText = b.textContent;
      $$('[data-guess]', p).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      $('.after', p).textContent = 'Now test your guess.'; used();
    }));
  }
  const row = () => `<nav class="newl" aria-label="New lessons"><h2>New lessons</h2>${list.map(l => `<a href="#${l.id}/1" data-ch="${l.ch}"><b>${l.name}</b><span>${l.line}</span></a>`).join('')}</nav>`;
  const all = () => [...list.flatMap(l => [1, 2, 3, 4].map(k => `${l.id}/${k}`).concat(l.proofs.map((_, i) => `${l.id}/proof/${i + 1}`))), ...maths.flatMap(m => m.pages.map((_, i) => `maths/${m.id}/${i + 1}`))];
  return { add, addMaths, route, row, all };
})();
const lesson = LESSONS.add, mathsPage = LESSONS.addMaths;

/* ---------- pieces of a screen ---------- */
/* the picture on the left; on the right the words, the bold button and what it changed */
const split = (picture, side) => `<div class="split"><div class="pic-box">${picture}</div><div class="side">${side}</div></div>`;
const act = (label, extra = '') => `<div class="act"><button type="button" class="btn go" data-act="main">${label}</button>${extra}</div>`;
const resetLink = `<button type="button" class="btn quiet" data-act="reset">Reset</button>`;
const guess = (say, opts) => `<p class="say">${say}</p><p class="ask">What would fix it?</p><div class="act guess">${opts.map(([k, t]) => `<button type="button" class="btn go" data-guess="${k}">${t}</button>`).join('')}</div><p class="after" role="status"></p>`;
/* what the student guessed, repeated where the answer shows up */
const guessed = (st, right) => (st.guess ? `You guessed “${esc(st.guessText)}”. ${st.guess === right ? 'That works.' : 'This does the job instead.'}` : '');
/* read out by a screen reader, not shown: for results that others see as a picture */
const aloud = t => `<span class="sr">${t}</span>`;
/* the steps of a proof on the left, the student's own numbers on the right */
const proof = (steps, numbers, label = 'With your numbers') => `<div class="prf"><div>${steps}</div><div class="own"><h3>${label}</h3>${numbers}</div></div>`;
const needs = (id, name) => `<a class="needs" href="#maths/${id}/1">Maths you need: ${name}</a>`;

/* worked example: "Next step" shows one more .stp; the last one hands over to Next */
function stepper(host, st, key, used, onStep) {
  $('.steps', host).setAttribute('aria-live', 'polite');
  const all = $$('.stp', host), b = $('[data-act="main"]', host); st[key] = st[key] || 1;
  const draw = () => { all.forEach((e, i) => { e.classList.toggle('off', i >= st[key]); e.classList.toggle('now', i === st[key] - 1); }); b.disabled = st[key] >= all.length; if (onStep) onStep(st[key]); };
  onAct(host, { main() { if (st[key] < all.length) st[key]++; if (st[key] >= all.length) used(); draw(); }, reset() { st[key] = 1; draw(); } });
  draw();
}

/* tabs: [{name, parts: [[label, code, note]]}]. One part shows at a time, so long code never scrolls. Copy takes the whole program. */
const codeProgram = tab => tab.parts.map(p => p[1]).join('\n\n') + '\n';
const codeScreen = tabs => ({
  html: () => `${tabs.length > 1 ? `<div class="tabs">${seg('tab', tabs.map((t, i) => [i, t.name]), 0, 'Program')}</div>` : ''}<div class="split code2"><div class="pic-box"><div class="parts">${seg('part', [], 0, 'Part of the code')}</div><pre tabindex="0"><code></code></pre></div><div class="side"><h3></h3><p class="say"></p>${act('Copy code')}<p class="after" role="status"></p></div></div>`,
  init(host, st, used) {
    let t = 0, k = 0;
    const draw = () => {
      const p = tabs[t].parts[k];
      $('.parts .seg', host).innerHTML = tabs[t].parts.map((q, i) => `<button type="button" data-seg="part" data-v="${i}" aria-pressed="${i === k}">${i + 1}. ${q[0]}</button>`).join('');
      $('pre code', host).innerHTML = p[1].split('\n').map(l => `<span class="ln">${paintCode(l) || ' '}</span>`).join('');
      $('.side h3', host).textContent = p[0]; $('.say', host).innerHTML = M(p[2]);
    };
    onSeg(host, 'tab', v => { t = +v; k = 0; draw(); });
    host.addEventListener('click', e => { const b = e.target.closest('[data-seg="part"]'); if (b) { k = +b.dataset.v; draw(); $(`[data-seg="part"][data-v="${k}"]`, host).focus(); } });
    onAct(host, { main() { copyText(codeProgram(tabs[t])).then(ok => { $('.after', host).textContent = ok ? 'Copied all three parts.' : 'Your browser blocked copying. Select the code instead.'; }); used(); } });
    draw();
  }
});
/* pages opened from a folder may not have the clipboard API */
async function copyText(t) {
  try { await navigator.clipboard.writeText(t); return true; } catch (e) { /* fall through to the old way */ }
  const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select();
  let ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; } a.remove(); return ok;
}
