/* One frame for the whole course: addresses, the course sidebar, the lesson template and progress.
   Addresses: #perceptron, #perceptron/lab (a stage), #perceptron/some-id (an element), #primer/variance */
{
  const STAGES = [['why', 'Why it matters'], ['build', 'The idea'], ['lab', 'Try it'], ['hand', 'By hand'], ['maths', 'The full maths'], ['code', 'Python'], ['check', 'Quick check']];
  const KEY = 'how-ai-works-progress-3', SITE = 'How AI Actually Works';
  let st = {}; try { st = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { st = {}; }
  st.done = st.done || {}; st.seen = st.seen || {};
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* private mode: progress lasts for this visit */ } };
  const READY = LIST.filter(l => l.ready), main = $('#main'), side = $('#side'), nav = $('#course'), topT = $('.top-t'), scrim = $('.scrim');
  const doneN = () => READY.filter(l => st.done[l.id]).length;
  window.PROGRESS = { st, READY, doneN };
  let cur = null, stage = '';

  /* ---------- sidebar ---------- */
  const glyph = l => (st.done[l.id] ? '<i class="gl-s done"></i>' : st.seen[l.id] ? '<i class="gl-s part"></i>' : '<i class="gl-s"></i>');
  const state = l => (!l.ready ? 'planned' : st.done[l.id] ? 'finished' : st.seen[l.id] ? 'started' : 'not started');
  function drawNav() {
    const open = $$('details[open]', nav).map(d => d.dataset.t), first = !nav.children.length, tr = cur && byId(cur);
    nav.innerHTML = `<p class="np"><span class="npb" style="--p:${doneN() / READY.length}"></span>${doneN()} of ${READY.length} lessons finished</p>` + TRACKS.map((t, i) => `<details data-t="${i}"${(first ? (tr ? tr.track === i : i === 0) : open.includes(String(i)) || tr && tr.track === i) ? ' open' : ''}><summary><span>Track ${i}</span>${t.t}</summary><ol>${t.lessons.map(l => {
      const on = l.id === cur;
      return `<li class="${l.ready ? '' : 'plan'}"><a href="#${l.id}"${on ? ' aria-current="page"' : ''}>${glyph(l)}<span class="ln-n">${l.n}</span><span class="ln-t">${l.t}<span class="sr">, ${state(l)}</span></span><small>${l.ready ? l.m + ' min' : 'Planned'}</small></a>${on && L_[l.id] ? `<ul class="outl">${stagesOf(L_[l.id]).map(([k, n]) => `<li><a href="#${l.id}/${k}" data-st="${k}">${n}</a></li>`).join('')}</ul>` : ''}</li>`;
    }).join('')}</ol></details>`).join('') + `<details data-t="p"${open.includes('p') || cur === 'primer' ? ' open' : ''}><summary><span>Appendix</span>Maths you need</summary><ol>${PRIMERS.map(m => `<li><a href="#primer/${m.id}"${cur === 'primer' && stage === m.id ? ' aria-current="page"' : ''}><span class="ln-t">${m.title || m.name[0].toUpperCase() + m.name.slice(1)}</span></a></li>`).join('')}</ol></details>`;
    spy(true);
  }
  const stagesOf = o => STAGES.filter(([k]) => o[k]).map(([k, n]) => [k, o[k].nav || n]);
  const drawer = on => { side.classList.toggle('open', on); scrim.hidden = !on; $('.menu').setAttribute('aria-expanded', String(on)); document.body.classList.toggle('locked-scroll', on); if (on) { const a = $('[aria-current]', nav) || $('.brand', side); a.focus({ preventScroll: true }); a.scrollIntoView({ block: 'center' }); } };
  $('.menu').addEventListener('click', () => drawer(!side.classList.contains('open')));
  scrim.addEventListener('click', () => drawer(false));
  $('.side-x').addEventListener('click', () => { drawer(false); $('.menu').focus(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && side.classList.contains('open')) { drawer(false); $('.menu').focus(); } });
  side.addEventListener('click', e => { if (e.target.closest('a')) drawer(false); });

  /* ---------- the lesson template ---------- */
  function build(id) {
    const o = L_[id], l = byId(id), el = document.createElement('article'), at = LIST.indexOf(l); el.className = 'lesson'; el.id = 'lesson-' + id; el.hidden = true; o.st = o.st || {};
    const parts = (o.maths && o.maths.parts) || [], prev = LIST.slice(0, at).reverse().find(x => x.ready), next = LIST.slice(at + 1).find(x => x.ready), skipped = next ? LIST.slice(at + 1, LIST.indexOf(next)) : [];
    const body = {
      maths: s => `<p class="open-maths">${s.intro || 'Open any part you want. Nothing after this section depends on it.'}</p><div class="folds">${parts.map(([t], i) => `<details class="fold" data-m="${i}"><summary>${t}</summary><div class="fold-b"></div></details>`).join('')}</div>${s.html || ''}`,
      code: s => `${s.html || ''}${s.programs ? codeTabs(s.programs) : ''}`,
      check: s => `${s.html || ''}${Array.isArray(s) ? checks(id, s) : ''}`
    };
    const H = { maths: 'The full maths, for when you want it', code: 'The same thing in Python', check: 'Check that it clicked' };
    el.innerHTML = M(`<header class="lh"><p class="crumb">Track ${l.track}: ${TRACKS[l.track].t}</p><h1 tabindex="-1">${l.n}. ${l.t}</h1><p class="lede">${o.lede}</p><p class="meta">About ${l.m} minutes${o.needs ? `. Builds on ${o.needs.map(x => `<a href="#${x}">${byId(x).t}</a>`).join(' and ')}` : ''}</p></header>` +
      stagesOf(o).map(([k, n]) => `<section class="stage s-${k}" data-stage="${k}"><h2 tabindex="-1"><span class="st">${n}</span>${o[k].h || H[k]}</h2>${body[k] ? body[k](o[k]) : typeof o[k].html === 'function' ? o[k].html() : o[k].html}</section>`).join('') +
      `<nav class="lend" aria-label="Previous and next lesson"><div class="fin"><label class="chk"><input type="checkbox" data-fin> Mark this lesson as finished</label></div><div class="pn">${prev ? `<a class="btn" href="#${prev.id}" data-prev>Previous: ${prev.t}</a>` : '<a class="btn" href="#">Course home</a>'}${next ? `<a class="btn go" href="#${next.id}" data-next>Next: ${next.t}</a>` : '<a class="btn go" href="#">Back to the course home</a>'}</div>${skipped.length ? `<p class="small">Still being written: ${skipped.map(s => `<a href="#${s.id}">${s.t}</a>`).join(', ')}.</p>` : ''}</nav>`);
    main.append(el); $$('.lab2>.lab-fig', el).forEach(f => tall.observe(f));
    $$('.fold[data-m]', el).forEach(d => d.addEventListener('toggle', () => {
      const b = $('.fold-b', d), p = parts[+d.dataset.m]; if (!d.open || (b.innerHTML && typeof p[1] !== 'function')) return;
      b.innerHTML = M(typeof p[1] === 'function' ? p[1](o.st) : p[1]); if (p[2]) p[2](b, o.st);
    }));
    if (o.code && o.code.programs) initCode($('[data-pyc]', el), o.code.programs);
    if (Array.isArray(o.check)) initChecks($('.checks', el), o.check, id, () => finish(id, true));
    const fin = $('[data-fin]', el); fin.checked = !!st.done[id]; fin.addEventListener('change', () => finish(id, fin.checked));
    return el;
  }
  /* on a phone a picture stays in view above its controls, but only while it leaves them room */
  const tall = new ResizeObserver(E => E.forEach(({ target: f }) => f.parentElement.classList.toggle('tall', innerWidth <= 820 && f.offsetHeight > innerHeight * .52)));
  function finish(id, on) { if (on) st.done[id] = 1; else delete st.done[id]; save(); const f = $(`#lesson-${id} [data-fin]`); if (f) f.checked = !!on; drawNav(); }
  const planned = l => { const nx = LIST.slice(l.n).find(x => x.ready); return `<article class="lesson" id="soon"><header class="lh"><p class="crumb">Track ${l.track}: ${TRACKS[l.track].t}</p><h1 tabindex="-1">${l.n}. ${l.t}</h1><p class="lede">${l.d}</p><p class="meta">Planned. This lesson is not written yet.</p></header><section class="stage"><h2><span class="st">Coming</span>What it will cover</h2><ul>${l.covers.map(c => `<li>${c}</li>`).join('')}</ul></section><nav class="lend"><div class="pn"><a class="btn" href="#">Course home</a>${nx ? `<a class="btn go" href="#${nx.id}">Next: ${nx.t}</a>` : ''}</div></nav></article>`; };
  const primer = m => `<article class="lesson primer" id="primer"><header class="lh"><p class="crumb"><a href="#data-maths">Maths you need</a></p><h1 tabindex="-1">${m.title || m.name[0].toUpperCase() + m.name.slice(1)}</h1></header>${m.pages.map(p => `<section class="stage"><h2>${M(p.t)}</h2>${M(p.html({}))}</section>`).join('')}<nav class="lend"><div class="pn"><button type="button" class="btn go" data-back>Back to where you were</button></div></nav></article>`;

  /* ---------- where the reader is ---------- */
  let spyT = 0;
  function spy(force) {
    const el = cur && $(`#lesson-${cur}`), bar_ = $('.read-bar'); if (!el || el.hidden) { bar_.style.setProperty('--p', 0); return; }
    const max = document.documentElement.scrollHeight - innerHeight; bar_.style.setProperty('--p', max > 0 ? clamp(scrollY / max, 0, 1) : 0);
    let k = ''; $$('.stage', el).forEach(s => { if (s.getBoundingClientRect().top < innerHeight * .4) k = s.dataset.stage; });
    if (k === stage && !force) return; stage = k;
    $$('.outl a', nav).forEach(a => a.toggleAttribute('data-on', a.dataset.st === k));
    if (k) { st.last = `${cur}/${k}`; if (k !== 'why') { const was = st.seen[cur]; st.seen[cur] = 1; if (!was) { save(); drawNav(); return; } } save(); }
  }
  addEventListener('scroll', () => { if (!spyT) spyT = requestAnimationFrame(() => { spyT = 0; spy(); }); }, { passive: true });

  function only(el) { [...main.children].forEach(s => { s.hidden = s !== el; }); }
  function show(id, sub) {
    const l = byId(id), moved = cur !== id; $$('#soon,#primer', main).forEach(x => x.remove());
    if (!L_[id]) { main.insertAdjacentHTML('beforeend', planned(l)); only($('#soon')); }
    else { let el = $('#lesson-' + id), fresh = !el; if (fresh) el = build(id); only(el); if (fresh && L_[id].init) L_[id].init(el, L_[id].st); if (L_[id].enter) L_[id].enter(el, L_[id].st); }
    cur = id; topT.textContent = `${l.n}. ${l.t}`; document.title = `${l.t} | ${SITE}`; $('.top-c').textContent = `${l.n} of ${LIST.length}`;
    document.dispatchEvent(new CustomEvent('chapter', { detail: id === 'transformer' ? 4 : -1 }));
    if (moved) { stage = ''; drawNav(); }
    if (sub) return land(id, sub);
    if (moved || !sub) { scrollTo(0, 0); $('h1', main.querySelector(':scope > :not([hidden])')).focus({ preventScroll: true }); spy(true); }
  }
  function land(id, sub) {
    const el = $('#lesson-' + id); if (!el) return;
    const q4 = id === 'transformer' && /^eq-4-(\d+)$/.exec(sub); if (q4 && !document.getElementById(sub)) TF.openEq(+q4[1]); /* an equation inside a closed box of the figure */
    const n = /^\d+$/.test(sub) ? null : $(`[data-stage="${sub}"]`, el) || document.getElementById(sub); if (!n) { scrollTo(0, 0); return; }
    for (let d = n.closest('details'); d; d = d.parentElement.closest('details')) d.open = true;
    n.scrollIntoView({ block: 'start', behavior: 'auto' }); if (!n.dataset.stage) flash(n); const f = $('h2', n); if (f && n.dataset.stage) f.focus({ preventScroll: true }); spy(true);
  }
  function route() {
    const [a, b, c] = decodeURIComponent(location.hash.slice(1)).split('/'); drawer(false);
    if (MOVED[a]) { history.replaceState(null, '', '#' + MOVED[a]); return route(); }
    if (b === 'proof') { history.replaceState(null, '', `#${a}/maths`); return route(); }
    const p = (a === 'primer' || a === 'maths') && PRIMERS.find(m => m.id === b);
    if (p) { $$('#soon,#primer', main).forEach(x => x.remove()); main.insertAdjacentHTML('beforeend', primer(p)); only($('#primer')); cur = 'primer'; stage = b; topT.textContent = 'Maths you need'; $('.top-c').textContent = ''; document.title = `${p.name} | ${SITE}`; drawNav(); scrollTo(0, 0); $('#primer h1').focus({ preventScroll: true }); return; }
    if (byId(a)) return show(a, b);
    const q = a && find(a); if (q) return;
    cur = null; stage = ''; $$('#soon,#primer', main).forEach(x => x.remove()); let h = $('#home'); if (!h) { h = document.createElement('div'); h.id = 'home'; main.append(h); }
    h.innerHTML = HOME.html(); only(h); HOME.init(h); topT.textContent = SITE; $('.top-c').textContent = ''; document.title = `${SITE}: maths, intuition and code from scratch`; drawNav(); scrollTo(0, 0); spy(true);
  }
  /* links such as Eq. (27.5): make sure the lesson and the open block of the figure exist first */
  const EQ_AT = { 1: 'rules', 4: 'transformer' };
  function find(id) {
    const m = /^(?:eq-|w|ch)(\d)/.exec(id), les = m && EQ_AT[m[1]], q = /^eq-4-(\d+)$/.exec(id); if (!les) return false;
    if (cur !== les) { history.pushState(null, '', '#' + les); show(les); }
    if (q && !document.getElementById(id)) TF.openEq(+q[1]);
    if (!document.getElementById(id)) return false; goTo(id); return true;
  }
  document.addEventListener('click', e => {
    const g = e.target.closest('[data-go]'); if (g) { e.preventDefault(); if (document.getElementById(g.dataset.go) && g.dataset.go.indexOf('eq-') !== 0) goTo(g.dataset.go); else find(g.dataset.go); return; }
    if (e.target.closest('[data-back]')) { if (history.length > 1) history.back(); else location.hash = 'data-maths'; }
    const a = e.target.closest('a[href^="#"]'); if (a && a.getAttribute('href') === location.hash && a.getAttribute('href').length > 1) { e.preventDefault(); route(); } /* pressing the same outline link twice still scrolls */
  });
  /* N and P move between lessons, except while typing or moving a slider */
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) && !/^(range|checkbox)$/.test(e.target.type)) return;
    const el = cur && $(`#lesson-${cur}`), a = el && $(e.key.toLowerCase() === 'n' ? '[data-next]' : e.key.toLowerCase() === 'p' ? '[data-prev]' : null || 'x-none', el); if (a) a.click();
  });
  addEventListener('hashchange', route);
  document.addEventListener('DOMContentLoaded', route);
}
