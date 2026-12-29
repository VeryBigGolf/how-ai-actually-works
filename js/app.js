/* Router. The main page lists the lessons. A lesson is split into short screens, one idea each,
   and is built on its first visit and kept, so its labs hold their state. */
{
  const KEY = 'how-ai-works-progress-2';
  let st = {};
  try { st = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { st = {}; }
  st.prog = st.prog || {};
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* private mode: progress lasts for this visit */ } };
  const main = $('#main'), top = $('.top'), foot = $('.foot'), SITE = document.title;
  CHAPTERS.sort((a, b) => a.n - b.n);
  main.innerHTML = `<section id="home" hidden></section>${CHAPTERS.map(c => `<section class="ch" id="${c.id}" data-ch="${c.n}" hidden></section>`).join('')}`;
  let cur = null, at = 0;

  /* Cut a lesson at every h2. A maths screen with several parts becomes a list you open one by one. */
  function build(c) {
    const el = document.getElementById(c.id);
    el.innerHTML = M(c.html());
    c.pages = $$('h2.step,h2.plain', el).map(h => {
      const page = document.createElement('div'), nodes = [h]; page.className = 'page'; page.hidden = true;
      for (let n = h.nextSibling; n && !(n.matches && n.matches('h2')); n = n.nextSibling) nodes.push(n);
      h.before(page); page.append(...nodes); h.tabIndex = -1;
      const parts = $$(':scope > h3', page);
      if (parts.length > 2) {
        const first = !$(':scope > .eq', page) || $(':scope > .eq', page).compareDocumentPosition(parts[0]) & Node.DOCUMENT_POSITION_PRECEDING;
        parts.forEach((h3, i) => {
          const d = document.createElement('details'), s = document.createElement('summary'), rest = [];
          for (let n = h3.nextSibling; n && !(n.matches && n.matches('h3,details.fold')); n = n.nextSibling) rest.push(n);
          d.className = 'fold'; d.open = i === 0 && !!first; h3.before(d); s.append(h3); d.append(s, ...rest);
        });
      }
      return { el: page, t: h.innerHTML, name: h.textContent.replace(/\s+/g, ' ') };
    });
    c.init(el);
  }
  const link = (c, k) => `#${c.id}/${k + 1}`;
  function show(c, k, keep) {
    const el = document.getElementById(c.id), moved = c !== cur || k !== at;
    if (!c.pages) build(c);
    at = k = clamp(k, 0, c.pages.length - 1);
    $$('section', main).forEach(s => { if (s.parentNode === main) s.hidden = s !== el; });
    c.pages.forEach((p, i) => { p.el.hidden = i !== k; });
    top.hidden = foot.hidden = false; top.dataset.ch = foot.dataset.ch = c.n; $('footer').hidden = true;
    $('.top h1').textContent = c.nav;
    $('.bars-nav').innerHTML = c.pages.map((p, i) => `<a href="${link(c, i)}" title="${esc(p.name)}" aria-label="${i + 1} of ${c.pages.length}: ${esc(p.name)}"${i <= k ? ' class="past"' : ''}${i === k ? ' aria-current="step"' : ''}></a>`).join('');
    const nx = CHAPTERS[c.n + 1], pv = CHAPTERS[c.n - 1], last = k === c.pages.length - 1;
    foot.innerHTML = `<div class="wrap">${k ? `<a class="btn" href="${link(c, k - 1)}">Back</a>` : `<a class="btn" href="${pv ? '#' + pv.id : '#'}">Back</a>`}${last ? (nx ? `<a class="btn go" href="#${nx.id}">Next lesson: ${nx.nav}</a>` : '<a class="btn go" href="#">All lessons</a>') : `<a class="btn go" href="${link(c, k + 1)}"><span>Next: ${c.pages[k + 1].t}</span></a>`}</div>`;
    document.title = `${c.pages[k].name} | ${SITE}`;
    st.prog[c.id] = Math.max(st.prog[c.id] || 0, (k + 1) / c.pages.length); st.last = `${c.id}/${k + 1}`; st.where = c.pages[k].name; save();
    if (c !== cur) { cur = c; document.dispatchEvent(new CustomEvent('chapter', { detail: c.n })); }
    if (moved && !keep) { scrollTo(0, 0); $('h2', c.pages[k].el).focus({ preventScroll: true }); }
  }
  function home() {
    cur = null; at = 0; document.dispatchEvent(new CustomEvent('chapter', { detail: -1 }));
    $$('section', main).forEach(s => { if (s.parentNode === main) s.hidden = s.id !== 'home'; });
    $('#home').innerHTML = HOME.html(st); top.hidden = foot.hidden = true; $('footer').hidden = false; document.title = SITE; scrollTo(0, 0);
  }
  /* Bring the screen that holds an element into view, and remember it in the address so Back works. */
  window.reveal = el => {
    const sec = el.closest('section.ch'), page = el.closest('.page'); if (!sec || !page || !page.hidden && !sec.hidden) return;
    const c = CHAPTERS.find(x => x.id === sec.id), k = c.pages.findIndex(p => p.el === page);
    history.pushState(null, '', link(c, k)); show(c, k, true);
  };
  /* ids look like ch2-step4, eq-2-7 or w2-lab: the digit names the lesson */
  function find(id) {
    const m = /^(?:ch|eq-|w)(\d)/.exec(id), q = /^eq-4-(\d+)$/.exec(id);
    if (m && CHAPTERS[+m[1]] && !CHAPTERS[+m[1]].pages) build(CHAPTERS[+m[1]]);
    if (q && !document.getElementById(id)) TF.openEq(+q[1]); /* that block of the figure may be closed */
    return document.getElementById(id);
  }
  function route() {
    if (LESSONS.route(location.hash.slice(1))) { if (cur) { cur = null; document.dispatchEvent(new CustomEvent('chapter', { detail: -1 })); } return; } /* the new four-screen lessons, js/lesson.js */
    const [id, k] = location.hash.slice(1).split('/'), c = CHAPTERS.find(x => x.id === id);
    if (c) return show(c, (parseInt(k, 10) || 1) - 1);
    const el = id && /^(ch|eq-|w)\d/.test(id) && find(id);
    if (!el) return home();
    const sec = el.closest('section.ch'), ch = CHAPTERS.find(x => x.id === sec.id), i = ch.pages.findIndex(p => p.el.contains(el));
    show(ch, Math.max(i, 0), true);
    if (ch.pages[i] && ch.pages[i].el.firstElementChild === el) scrollTo(0, 0); else goTo(id);
  }
  document.addEventListener('click', e => {
    const g = e.target.closest('[data-go]'); if (!g) return; e.preventDefault();
    const id = g.dataset.go; if (find(id)) goTo(id);
  });
  addEventListener('hashchange', route);
  route();
}
