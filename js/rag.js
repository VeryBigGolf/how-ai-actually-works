/* Lesson: RAG. The search is in rag-model.js, the frame in lesson.js. No language model runs here, so no answer is ever shown. */
{
  const Qc = ROLE.Q, Kc = ROLE.K, f2 = x => x.toFixed(2);
  /* what a student typed may hold $ or <, which would otherwise be read as maths or HTML */
  const safe = t => esc(t).replace(/\$/g, '&#36;');
  const asked = st => (st.q == null ? RAG.ASK[0] : st.q);

  const problem = {
    html: () => split(`<div class="flow3"><div><p class="cap"><b>A student asks</b></p><p class="card">${RAG.ASK[0]}</p></div><div><p class="cap"><b>The language model</b></p><p class="card">It learned from public text, long before today.</p></div><div class="shut"><p class="cap"><b>Your school's handbook</b></p><p class="card">${RAG.PAGES[0].join(': ')}</p><p class="cap no">The model has never seen this page.</p></div></div>`,
      guess('A language model only knows the text it was trained on. Asked about your school, it can only guess, and the guess may sound sure.', [['train', 'Train the model again'], ['page', 'Hand it the right page']]))
  };

  const tryIt = {
    html: st => split(`<label class="cap" for="rag-q">Ask the handbook</label><input type="text" id="rag-q" maxlength="50" autocomplete="off" value="${safe(asked(st))}"><div class="chips">${RAG.ASK.map((q, i) => `<button type="button" data-ask="${i}">${q}</button>`).join('')}</div><ol class="pages"></ol>`,
      `<div class="act"><button type="button" class="btn go" data-act="main">Find the page</button>${resetLink}</div><p class="say">Each page gets a score for the words it shares with the question. Rare words count more.</p><div class="pr"><div>${seg('with', [[1, 'With the page'], [0, 'Without']], 1, 'What the model gets')}</div><pre class="prompt" tabindex="0"></pre></div><p class="after" role="status"></p>`),
    init(host, st, used) {
      const input = $('#rag-q', host); let on = 1;
      const draw = () => {
        const q = asked(st), hits = RAG.search(q), score = i => hits.find(h => h.i === i).score, best = hits[0].score > 0 ? hits[0].i : -1;
        $('.pages', host).innerHTML = RAG.PAGES.map(([t, b], i) => `<li class="${st.found && i === best ? 'best' : ''}"><b>${t}</b><span>${b}</span><i style="--s:${st.found ? score(i) : 0}"></i><em>${st.found ? f2(score(i)) : ''}</em></li>`).join('');
        $('.pr', host).hidden = !st.found; $('.prompt', host).textContent = RAG.prompt(q.trim(), !!on);
        const said = !st.found ? '' : !RAG.words(q).length ? 'There is no topic word to search for. Type a question first.' : best < 0 ? 'No page shares a word with this. Real systems compare meanings with learned embeddings, so “phone” can find “mobile devices”.' : aloud(`Best page: ${RAG.PAGES[best][0]}.`) + guessed(st, 'page');
        $('.after', host).innerHTML = said;
      };
      const change = v => { st.q = v; st.found = false; draw(); };
      input.addEventListener('input', () => change(input.value));
      input.addEventListener('keydown', e => { if (e.key === 'Enter') $('[data-act="main"]', host).click(); });
      host.addEventListener('click', e => { const b = e.target.closest('[data-ask]'); if (b) { input.value = RAG.ASK[+b.dataset.ask]; change(input.value); } });
      onSeg(host, 'with', v => { on = +v; draw(); });
      onAct(host, { main() { st.found = true; draw(); used(); }, reset() { input.value = RAG.ASK[0]; on = 1; setSeg(host, 'with', 1); change(input.value); } });
      st.redraw = draw; draw();
    },
    enter: (host, st) => st.redraw()
  };

  const byHand = (() => {
    const { q, a, b } = RAG.HAND, U = 78, X = v => 46 + v * U, Y = v => 270 - v * U, deg = (u, v) => Math.acos(Math.min(1, RAG.cosine(u, v))) * 180 / Math.PI;
    const arrow = (v, c, t, dx, dy) => { const k = Math.atan2(v[1], v[0]), h = (s) => `${(X(v[0]) - 11 * Math.cos(k + s)).toFixed(1)} ${(Y(v[1]) + 11 * Math.sin(k + s)).toFixed(1)}`; return `<path d="M${X(0)} ${Y(0)}L${X(v[0])} ${Y(v[1])}M${h(.42)}L${X(v[0])} ${Y(v[1])}L${h(-.42)}" fill="none" stroke="${c}" stroke-width="2.6"/><text x="${X(v[0]) + dx}" y="${Y(v[1]) + dy}" fill="${c}" font-size="16">${t}</text>`; };
    const arc = (u, r) => { const p = v => { const k = Math.atan2(v[1], v[0]); return `${(X(0) + r * Math.cos(k)).toFixed(1)} ${(Y(0) - r * Math.sin(k)).toFixed(1)}`; }; return `<path d="M${p(u)}A${r} ${r} 0 0 ${Math.atan2(u[1], u[0]) < Math.atan2(q[1], q[0]) ? 0 : 1} ${p(q)}" fill="none" stroke="#15171c" stroke-width="1.4"/>`; };
    const pic = k => `<svg viewBox="0 0 330 300" role="img" aria-label="Question and two pages as arrows. Across: times library appears. Up: times lunch appears.">
<rect width="330" height="300" rx="8" fill="#fff"/>${[1, 2, 3].map(t => `<path d="M${X(t)} ${Y(0)}V${Y(3)}M${X(0)} ${Y(t)}H${X(3)}" stroke="#e3e5e9"/><text x="${X(t)}" y="288" font-size="13" text-anchor="middle" fill="#5d626d">${t}</text><text x="34" y="${Y(t) + 5}" font-size="13" text-anchor="middle" fill="#5d626d">${t}</text>`).join('')}
<path d="M${X(0)} ${Y(3)}V${Y(0)}H${X(3)}" fill="none" stroke="#8b909a"/><text x="${X(3) + 6}" y="${Y(0) - 8}" font-size="14" text-anchor="end" fill="#15171c">“library”</text><text x="${X(0) + 8}" y="20" font-size="14" fill="#15171c">“lunch”</text>
${k > 4 ? arc(a, 52) + arc(b, 34) + `<text x="${X(.78)}" y="${Y(.52)}" font-size="13" fill="#15171c">${deg(q, a).toFixed(0)}°</text><text x="${X(.14)}" y="${Y(.62)}" font-size="13" fill="#15171c">${deg(q, b).toFixed(0)}°</text>` : ''}${arrow(b, Kc, 'page B', 8, 18)}${arrow(a, Kc, 'page A', -10, -12)}${arrow(q, Qc, 'question', -30, -10)}</svg>`;
    const L = v => num(RAG.len(v), 2), root = v => R`\sqrt{${v[0]}^2+${v[1]}^2}`;
    return {
      html: () => split(`<div class="vec"><div class="arrows"></div><div class="txt"><p class="cap" style="color:${Qc}">Question ${badge('[1 × 2]')}</p><p>${RAG.HAND.Q}</p><p class="cap" style="color:#a85a04">Page A</p><p>${RAG.HAND.A}</p><p class="cap" style="color:#a85a04">Page B</p><p>${RAG.HAND.B}</p></div></div>`,
        `<p class="say">Count two words only. Each text becomes an arrow, and a small angle means the same topic.</p><div class="act"><button type="button" class="btn go" data-act="main">Next step</button>${resetLink}</div><div class="steps">
${[R`<b>Count</b> library, lunch: $\cQ{q}=(${q.join(', ')})$, $\cK{A}=(${a.join(', ')})$, $\cK{B}=(${b.join(', ')})$`,
          R`<b>Multiply and add:</b> $\cQ{q}\cdot\cK{A}=${q[0] * a[0]}+${q[1] * a[1]}=${RAG.dot(q, a)}$, $\;\cQ{q}\cdot\cK{B}=${q[0] * b[0]}+${q[1] * b[1]}=${RAG.dot(q, b)}$. A tie!`,
          R`<b>Lengths:</b> $${root(q)}=${L(q)}$, $\;${root(a)}=${L(a)}$, $\;${root(b)}=${+RAG.len(b)}$`,
          R`<b>Divide:</b> $\cK{A}:\tfrac{${RAG.dot(q, a)}}{${L(q)}\cdot${L(a)}}=${num(RAG.cosine(q, a), 2)}$, $\;\cK{B}:\tfrac{${RAG.dot(q, b)}}{${L(q)}\cdot${+RAG.len(b)}}=${num(RAG.cosine(q, b), 2)}$`,
          R`<b>Page A wins.</b> Its angle is ${deg(q, a).toFixed(0)}°, and page B's is ${deg(q, b).toFixed(0)}°.`].map(t => `<p class="stp">${t}</p>`).join('')}</div>`),
      init: (host, st, used) => stepper(host, st, 'step', used, k => { $('.arrows', host).innerHTML = pic(k); })
    };
  })();

  const code = codeScreen([{ name: 'RAG', parts: [
    ['Data', `pages = [
${RAG.PAGES.map(p => `    "${p.join(': ')}",`).join('\n')}
]
question = "${RAG.ASK[0]}"`, 'Real projects cut long files into short pieces like these.'],
    ['Train', `from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

search = TfidfVectorizer(stop_words="english")
page_vectors = search.fit_transform(pages)      # one row per page
question_vector = search.transform([question])  # one row

scores = cosine_similarity(question_vector, page_vectors)[0]
best_page = "(no page found)"
if scores.max() > 0:
    best_page = pages[scores.argmax()]
print(best_page)`, 'This is the only training: fit_transform learns how rare each word is. The language model is not trained again.'],
    ['Use', `from transformers import pipeline

model = pipeline("text-generation", model="Qwen/Qwen2.5-0.5B-Instruct")
prompt = f"""Answer in one sentence, using only this handbook page.

{best_page}

Question: {question}"""

chat = [{"role": "user", "content": prompt}]
reply = model(chat, max_new_tokens=40, do_sample=False)
print(reply[0]["generated_text"][-1]["content"])`, 'A small, free, open model: a 1 GB download, with no account or key. Check its answers, because a small model can still misread a page.']
  ] }]);

  /* ---------- the proofs ---------- */
  const mine = st => { const q = asked(st), h = RAG.search(q)[0]; return h.score > 0 ? { q, h, note: `Your question: “${safe(q)}”` } : { q: RAG.ASK[0], h: RAG.search(RAG.ASK[0])[0], note: `Your question matches no page, so this uses “${RAG.ASK[0]}”` }; };
  const word = w => R`\text{${w.replace(/_/g, R`\_`)}}`;
  const proofs = [
    { t: 'A rare word says more, so it gets a bigger weight', html(st) {
      const { q, note } = mine(st), m = RAG.model, n = RAG.PAGES.length, ws = [...new Set(RAG.words(q))].filter(w => m.words.includes(w)).slice(0, 3);
      return proof(M(R`<p>A word stands in $d$ of $n$ pages. A random page has it with chance $\frac dn$. Measure the surprise by $-\ln\frac dn$: it is 0 for a word in every page, and the surprises of two unrelated words add up.</p>$$${aligned([R`-\ln\tfrac dn&=\ln\tfrac nd`, R`\operatorname{idf}&=\ln\tfrac{1+n}{1+d}+1 \why{as scikit-learn does it}`, R`w&=\operatorname{tf}\times\operatorname{idf} \why{tf: times the word is in this text}`])}$$<p>The ones inside act like one extra page with every word, so nothing divides by 0. The last 1 keeps common words from vanishing.</p>`),
        M(R`<p>${note}<br>There are ${n} pages.</p>$$${aligned(ws.map(w => { const i = m.words.indexOf(w); return R`${word(w)},\,d=${m.df[i]}&:\;\ln\tfrac{${n + 1}}{${m.df[i] + 1}}+1=\boxed{${num(m.idf[i], 3)}}`; }))}$$`));
    } },
    { t: 'Multiply and add, divide by the lengths, and you have the angle', html(st) {
      const { h, note } = mine(st), c = h.score;
      return proof(M(R`<p>Let $\cQ{\b{a}}$ be the question and $\cK{\b{b}}$ a page, with angle $\theta$ between them. Work out the squared gap between their tips in two ways.</p>$$${aligned([R`\|\b{a}-\b{b}\|^2&=\sum_k(a_k-b_k)^2=\|\b{a}\|^2+\|\b{b}\|^2-2\,\b{a}\cdot\b{b}`, R`\|\b{a}-\b{b}\|^2&=\|\b{a}\|^2+\|\b{b}\|^2-2\|\b{a}\|\|\b{b}\|\cos\theta \why{law of cosines}`, R`\cos\theta&=\frac{\cQ{\b{a}}\cdot\cK{\b{b}}}{\|\cQ{\b{a}}\|\,\|\cK{\b{b}}\|}`])}$$<p>Two arrows always lie in one flat plane, so this holds for any number of words.</p>`) + needs('cosine-law', 'the law of cosines'),
        M(R`<p>${note}<br>Best page: ${RAG.PAGES[h.i][0]}.</p>$$${aligned([R`\cos\theta&=\boxed{${num(c, 3)}}`, R`\theta&=${num(Math.acos(Math.min(1, c)) * 180 / Math.PI, 1)}^\circ`])}$$<p>A page with no shared word has $\cos\theta=0$, a right angle.</p>`));
    } },
    { t: 'With every arrow cut to length 1, one multiplication scores all pages', html(st) {
      const { q, h, note } = mine(st), v = RAG.vector(q), row = 3, p = RAG.model.P[h.i], on = RAG.model.words.map((w, i) => [w, v[i], p[i]]).filter(t => t[1] * t[2]);
      return proof(M(R`<p>Divide each row by its own length. Lengths are then 1, and the bottom of the cosine disappears.</p>$$${aligned([R`\hat{\b{a}}&=\frac{\b{a}}{\|\b{a}\|}\;\Rightarrow\;\|\hat{\b{a}}\|=\frac{\|\b{a}\|}{\|\b{a}\|}=1`, R`\cos\theta&=\hat{\b{a}}\cdot\hat{\b{b}}`, R`\text{scores}&=\cQ{\hat{\b{q}}}\,\cK{\hat{\b{P}}}^{\top}`])}$$<p>${badge(`[1 × ${v.length}] · [${v.length} × 6] = [1 × 6]`)}: one question, ${v.length} words, 6 pages. The angle does not change, because only the length did.</p>`),
        M(R`<p>${note}<br>Shared words with ${RAG.PAGES[h.i][0]}:</p>$$${aligned([...on.slice(0, on.length > 4 ? row : 4).map(([w, x, y]) => R`${word(w)}&:\;\cQ{${num(x, 3)}}\times\cK{${num(y, 3)}}=${num(x * y, 3)}`), ...(on.length > 4 ? [R`\text{${on.length - row} more}&:\;=${num(on.slice(row).reduce((a, t) => a + t[1] * t[2], 0), 3)}`] : []), R`\text{score}&=\boxed{${num(h.score, 3)}}`])}$$`));
    } },
    { t: 'The page at the smallest angle is also the nearest page', html(st) {
      const { q, note } = mine(st), top = RAG.search(q).slice(0, 3);
      return proof(M(R`<p>Many search tools store arrows of length 1 and look for the nearest tip. It is the same search.</p>$$${aligned([R`\|\hat{\b{a}}-\hat{\b{b}}\|^2&=\|\hat{\b{a}}\|^2+\|\hat{\b{b}}\|^2-2\,\hat{\b{a}}\cdot\hat{\b{b}}`, R`&=1+1-2\cos\theta`, R`&=2(1-\cos\theta)`])}$$<p>When $\cos\theta$ goes up, the distance goes down. So sorting by angle and sorting by distance always give the same order.</p>`),
        M(R`<p>${note}</p><table class="t"><thead><tr><th>Page</th><th class="n">cos</th><th class="n">distance</th></tr></thead><tbody>${top.map(h => `<tr><td>${RAG.PAGES[h.i][0]}</td><td class="n">${f2(h.score)}</td><td class="n">${f2(Math.sqrt(RAG.vector(q).reduce((s, v, i) => s + (v - RAG.model.P[h.i][i]) ** 2, 0)))}</td></tr>`).join('')}</tbody></table>`));
    } }
  ];

  lesson({ id: 'rag', name: 'RAG', ch: 4, line: 'Look it up first, then answer',
    points: ['A language model has never read your handbook, so it can only guess.', 'Find the right page first, then hand it to the model with the question.', 'Texts become arrows, and the smallest angle is the best page.', 'Search with scikit-learn, then ask a free open model.'],
    screens: [problem, tryIt, byHand, code], proofs });
}
