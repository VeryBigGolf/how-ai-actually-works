/* Opens every page at four window sizes, unfolds everything on it, and looks for layout and text faults.
   node tests/screens.mjs [part of an address] [--size 390x844] [--shots folder] */
import { createRequire } from 'module';
import { pathToFileURL } from 'url';
import path from 'path';
import { execSync } from 'child_process';
const need = createRequire(import.meta.url);
let pw; try { pw = need('playwright'); } catch { pw = need(path.join(execSync('npm root -g').toString().trim(), 'playwright')); }
const args = process.argv.slice(2), opt = k => { const i = args.indexOf(k); return i >= 0 ? args.splice(i, 2)[1] : null; }, shots = opt('--shots'), one = opt('--size'), only = args[0] || '';
const url = pathToFileURL(path.resolve(import.meta.dirname, '..', 'index.html')).href, SIZES = one ? [one] : ['1440x900', '1366x650', '900x700', '390x844'];
const browser = await pw.chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), bad = []; let n = 0;

const inspect = () => {
  const root = [...document.querySelector('main').children].find(e => !e.hidden), vis = e => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden', name = e => `${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}.${typeof e.className === 'string' ? e.className : ''} "${(e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40)}"`, out = [], add = (k, l) => { if (l.length) out.push(`${k}: ${l.slice(0, 4).join(' | ')}${l.length > 4 ? ` (+${l.length - 4})` : ''}`); };
  const all = [...root.querySelectorAll('*')].filter(vis), W = document.documentElement.clientWidth;
  if (document.documentElement.scrollWidth > innerWidth) out.push(`page is ${document.documentElement.scrollWidth - innerWidth}px too wide`);
  const scroller = e => { for (let p = e.parentElement; p && p !== root; p = p.parentElement) if (/auto|scroll|hidden|clip/.test(getComputedStyle(p).overflowX)) return true; return false; };
  add('outside the window', all.filter(e => { if (e.closest('.sr,svg,.katex')) return false; const r = e.getBoundingClientRect(); return (r.right > W + 1 || r.left < -1) && !scroller(e); }).map(name));
  add('text cut off', all.filter(e => !e.closest('.sr,.katex,svg') && /hidden|clip/.test(getComputedStyle(e).overflow) && !/^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName) && e.textContent.trim() && (/hidden|clip/.test(getComputedStyle(e).overflowX) && e.scrollWidth > e.clientWidth + 2 || /hidden|clip/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 6) && getComputedStyle(e).display !== 'inline').map(name));
  add('buttons whose text does not fit', all.filter(e => e.matches('button,.btn') && e.scrollWidth > e.clientWidth + 2).map(name));
  add('formula errors', [...root.querySelectorAll('.katex-error')].map(e => e.textContent.slice(0, 60)).concat([...root.querySelectorAll('.katex-html [style*="#cc0000"]')].map(e => 'red: ' + e.textContent.slice(0, 40))));
  /* a wide formula must be able to scroll inside something */
  add('formula sticks out', [...root.querySelectorAll('.katex-html')].filter(vis).filter(e => { const r = e.getBoundingClientRect(); return r.right > W + 1 && !scroller(e); }).map(e => e.textContent.slice(0, 40)));
  /* labels must stay inside their drawing */
  add('label outside its drawing', [...root.querySelectorAll('svg text')].filter(t => vis(t) && t.textContent.trim()).filter(t => { const s = t.ownerSVGElement.getBoundingClientRect(), r = t.getBoundingClientRect(); return r.left < s.left - 3 || r.right > s.right + 3 || r.top < s.top - 5 || r.bottom > s.bottom + 5; }).map(t => `${t.ownerSVGElement.id || t.ownerSVGElement.getAttribute('class')} "${t.textContent}"`));
  const tiny = [...root.querySelectorAll('svg text')].filter(t => vis(t) && t.textContent.trim()).filter(t => { const m = t.getScreenCTM(); return parseFloat(getComputedStyle(t).fontSize) * Math.hypot(m.a, m.b) < 8.9; }).map(t => `${t.ownerSVGElement.id || t.ownerSVGElement.getAttribute('class')} "${t.textContent}" ${(parseFloat(getComputedStyle(t).fontSize) * Math.hypot(t.getScreenCTM().a, t.getScreenCTM().b)).toFixed(1)}px`); add('tiny label', tiny);
  const c = root.cloneNode(true); c.querySelectorAll('.katex,pre,script,style').forEach(k => k.remove()); add('raw code in the text', c.textContent.match(/.{0,20}(\$[^\d\s]|\\[a-zA-Z]{2,}|\bNaN\b|\bundefined\b|\bInfinity\b|\[object).{0,20}/g) || []);
  add('bad number in a drawing', [...root.querySelectorAll('svg *')].filter(e => [...e.attributes].some(a => /NaN|undefined|Infinity/.test(a.value))).map(e => (e.ownerSVGElement || e).id));
  /* one solid button per lab, and only one next to it */
  add('more than one main button', [...root.querySelectorAll('.lab,.lend,.guessbox,.checks,.hand1')].filter(b => !b.matches('.machine') && [...b.querySelectorAll('.btn.go')].filter(vis).length > 1).map(b => b.id || b.className));
  add('control without a name', all.filter(e => e.matches('input,select,button') && !(e.getAttribute('aria-label') || e.textContent.trim() || (e.labels && e.labels.length))).map(name));
  add('same id twice', [...root.querySelectorAll('[id]')].map(e => e.id).filter((x, i, a) => a.indexOf(x) !== i));
  return out;
};
const boot = await browser.newPage(); await boot.goto(url); const pages = await boot.evaluate(() => ['', ...LIST.map(l => l.id), ...PRIMERS.map(p => 'primer/' + p.id)]); await boot.close();
const jobs = SIZES.flatMap(s => pages.filter(p => p.includes(only)).map(p => [s, p]));
async function worker() {
  for (let j; (j = jobs.shift());) {
    const [s, a] = j, [width, height] = s.split('x').map(Number), p = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' }), at = `${s} ${a || 'home'}`, errs = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text())); p.on('request', r => !/^(file|data|blob):/.test(r.url()) && errs.push('asks the network for ' + r.url()));
    await p.goto(`${url}#${a}`); await p.waitForTimeout(250);
    await p.evaluate(async () => { document.querySelectorAll('main details').forEach(d => { d.open = true; }); document.querySelectorAll('main [data-act=hall]').forEach(b => b.click()); await new Promise(r => setTimeout(r, 250)); });
    for (const f of await p.evaluate(inspect)) bad.push(`${at}  ${f}`); errs.forEach(e => bad.push(`${at}  error: ${e}`)); n++;
    if (shots) await p.screenshot({ path: path.join(shots, `${s}-${(a || 'home').replace('/', '-')}.png`), fullPage: true });
    await p.close();
  }
}
await Promise.all(Array.from({ length: 6 }, worker)); await browser.close();
console.log(bad.sort().join('\n')); console.log(`${n} pages, ${bad.length} findings`); process.exit(bad.length ? 1 : 0);
