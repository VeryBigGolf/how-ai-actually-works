/* Uses every control on every page the way an impatient student would, and checks that nothing breaks and every link leads somewhere.
   node tests/behaviour.mjs [part of an address] */
import { createRequire } from 'module';
import { pathToFileURL } from 'url';
import path from 'path';
import { execSync } from 'child_process';
const need = createRequire(import.meta.url);
let pw; try { pw = need('playwright'); } catch { pw = need(path.join(execSync('npm root -g').toString().trim(), 'playwright')); }
const only = process.argv[2] || '', url = pathToFileURL(path.resolve(import.meta.dirname, '..', 'index.html')).href;
const browser = await pw.chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), bad = []; let n = 0; const ok = (c, m) => { n++; if (!c) bad.push(m); };

/* press everything, move every slider to its ends, pick every option; report the first control after which the page shows a broken number */
const hammer = async () => {
  const root = [...document.querySelector('main').children].find(e => !e.hidden), wait = ms => new Promise(r => setTimeout(r, ms)), found = new Set(), vis = e => e.getClientRects().length > 0; let used = 0;
  const label = e => `${(e.closest('.lab,.hand1,.checks,.pyc,.fold') || {}).id || ''} ${e.id || e.dataset.act || e.dataset.v || e.textContent.trim().slice(0, 24)}`;
  const look = who => { const c = root.cloneNode(true); c.querySelectorAll('.katex-mathml,pre').forEach(k => k.remove()); const t = /.{0,24}(\bNaN\b|\bundefined\b|\bInfinity\b|\[object).{0,12}/.exec(c.textContent), s = [...root.querySelectorAll('svg *')].find(e => [...e.attributes].some(a => /NaN|undefined|Infinity/.test(a.value))), k = root.querySelector('.katex-error'); if (t) found.add(`${who}: ${t[0]}`); if (s) found.add(`${who}: broken drawing ${(s.ownerSVGElement || s).id}`); if (k) found.add(`${who}: formula ${k.textContent.slice(0, 50)}`); };
  root.querySelectorAll('details').forEach(d => { d.open = true; });
  for (const s of [...root.querySelectorAll('input[type=range]')]) { if (!s.isConnected) continue; const was = s.value; for (const v of [s.min, s.max, was]) { s.value = v; s.dispatchEvent(new Event('input', { bubbles: true })); used++; look(`${s.id} = ${v}`); } }
  for (const s of [...root.querySelectorAll('select')]) { if (!s.isConnected) continue; for (const o of [...s.options].map(q => q.value)) { if (!s.isConnected) break; s.value = o; s.dispatchEvent(new Event('change', { bubbles: true })); used++; look(`${label(s)} = ${o}`); } }
  for (const c of [...root.querySelectorAll('input[type=checkbox]:not([data-fin])')]) { if (!c.isConnected) continue; c.click(); used++; look(label(c)); if (c.isConnected) c.click(); }
  for (let round = 0; round < 2; round++) for (const b of [...root.querySelectorAll('button:not([data-o]):not([data-act=cpart]):not([data-act=call]):not([data-back])')]) { if (!b.isConnected || b.disabled || !vis(b)) continue; const who = label(b); b.click(); used++; if (/go|train|run|race|play/i.test(b.dataset.act || '')) await wait(60); look(who); }
  for (const g of [...root.querySelectorAll('svg [tabindex="0"]')].slice(0, 60)) { if (!g.isConnected) continue; g.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); g.dispatchEvent(new MouseEvent('click', { bubbles: true })); used++; look('drawing ' + (g.getAttribute('aria-label') || '')); }
  return { used, found: [...found].slice(0, 6) };
};
const start = async (a, size = { width: 1366, height: 768 }) => { const p = await browser.newPage({ viewport: size, reducedMotion: 'reduce' }); p.errs = []; p.on('pageerror', e => p.errs.push(e.message + ' ' + (e.stack.split('\n')[1] || '').trim().slice(-60))); await p.goto(`${url}#${a}`); await p.waitForTimeout(200); return p; };

const boot = await start(''), info = await boot.evaluate(() => ({ list: LIST.map(l => ({ id: l.id, t: l.t, n: l.n, ready: !!l.ready })), primers: PRIMERS.map(p => p.id), written: Object.keys(L_), eqn: 18 }));
info.list.filter(l => l.ready).forEach(l => ok(info.written.includes(l.id), `${l.id} is marked ready but not written`)); info.written.forEach(id => ok(info.list.find(l => l.id === id)?.ready, `${id} is written but not marked ready`));
/* the main page: one start button, and progress that is remembered */
ok(await boot.locator('#home .btn.go').count() === 1, 'home: one main button'); ok((await boot.locator('#home .btn.go').first().textContent()).includes('lesson 1'), 'home: starts with lesson 1');
await boot.close();

const jobs = info.list.map(l => l.id).concat(info.primers.map(p => 'primer/' + p), '').filter(a => a.includes(only)); let used = 0; const links = new Map();
await Promise.all(Array.from({ length: 6 }, async () => { for (let a; (a = jobs.shift()) !== undefined;) {
  const p = await start(a), L = info.list.find(l => l.id === a), r = await p.evaluate(hammer).catch(e => ({ used: 0, found: ['stopped: ' + e.message.split('\n')[0]] })); used += r.used; r.found.forEach(f => ok(false, `${a}  ${f}`));
  if (r.found.some(f => f.startsWith('stopped'))) { await p.close(); continue; }
  for (const h of await p.evaluate(() => [...document.querySelectorAll('main a[href^="#"]')].map(x => x.getAttribute('href').slice(1)))) if (!links.has(h)) links.set(h, a);
  if (L && L.ready) {
    /* the quick check: every answer explains itself and leads back to a real place */
    await p.evaluate(() => document.querySelector('main [data-act=qreset]')?.click()); const q = await p.evaluate(() => { const c = [...document.querySelectorAll('.checks')].find(e => e.getClientRects().length); if (!c) return null; const o = { n: c.querySelectorAll('.quiz').length, go: [], why: 0 }; c.querySelectorAll('.quiz').forEach(z => { z.querySelector('[data-o]').click(); if (z.querySelector('.qf').textContent.length > 40) o.why++; const g = z.querySelector('.again'); if (g) o.go.push(g.getAttribute('href').slice(1)); }); o.score = c.querySelector('.qscore').textContent; return o; });
    if (q) { ok(q.n >= 2 && q.why === q.n, `${a}: ${q.why} of ${q.n} questions explained`); ok(/ of /.test(q.score), `${a}: no score`); q.go.forEach(g => links.set(g, a)); } else ok(a === 'x', `${a}: no quick check`);
    const stages = await p.evaluate(() => [...document.querySelectorAll('main > :not([hidden]) [data-stage]')].map(s => s.dataset.stage).join(' ')); ok(stages === 'why build lab hand maths code check', `${a}: stages are ${stages}`);
    const nx = await p.evaluate(() => (document.querySelector('main > :not([hidden]) [data-next]') || {}).textContent); if (L.n < info.list.length) ok(nx && nx.length > 7, `${a}: next lesson is not named`);
  } else if (L) ok(await p.evaluate(() => /planned/i.test(document.querySelector('#soon').textContent)), `${a}: says it is planned`);
  p.errs.forEach(e => ok(false, `${a}  error: ${e}`)); await p.close();
} }));
/* every link must open the right page and, if it names a place, find it */
const all = [...links]; await Promise.all(Array.from({ length: 6 }, async () => { const p = await start(''); for (let j; (j = all.shift());) { const [h, from] = j, [id, sub] = h.split('/'); if (!h) continue; p.errs.length = 0; const r = await p.evaluate(async h => { location.hash = h; await new Promise(q => setTimeout(q, 60)); const [a, b] = h.split('/'), root = [...document.querySelector('main').children].find(e => !e.hidden), at = b && (document.getElementById(b) || root.querySelector(`[data-stage="${b}"]`)); return { page: a === 'primer' ? root.id === 'primer' : root.id === 'soon' || root.id === 'lesson-' + a || !byId(a) && !!document.getElementById(a), known: a === 'primer' ? PRIMERS.some(m => m.id === b) : !!byId(a) || !!document.getElementById(a), place: a === 'primer' || !b || !!at && at.getClientRects().length > 0 }; }, h); ok(r.known && r.page, `link #${h} on ${from}: wrong page`); ok(r.place, `link #${h} on ${from}: place not found`); p.errs.forEach(e => ok(false, `link #${h}: ${e}`)); } await p.close(); }));
/* keyboard and drawer */
{ const p = await start('', { width: 390, height: 844 }); await p.keyboard.press('Tab'); ok(await p.evaluate(() => document.activeElement !== document.body && getComputedStyle(document.activeElement).outlineStyle !== 'none'), 'first Tab shows a focus ring'); await p.close(); }
await browser.close(); console.log(bad.join('\n')); console.log(`${used} controls used, ${links.size} links followed, ${n} checks, ${bad.length} failed`); process.exit(bad.length ? 1 : 0);
