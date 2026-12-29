{
  const RINGS = {
    ai: { t: 'Artificial intelligence', c: '#15171c', h: 'The big word for all of it. A chess program, a spam filter and a chatbot all count.', w: 'It depends which kind it is.' },
    rule: { t: 'Rules', c: '#a8620c', h: 'The oldest kind, and it never learns. It still checks tax forms and PIN codes.', w: 'A person, one by one.', ch: 'rule-based' },
    ml: { t: 'Machine learning', c: '#1c776b', h: 'It learns from examples. A person still decides what to measure.', w: 'The computer, from examples. Often just a handful of numbers.', ch: 'machine-learning' },
    nn: { t: 'Neural networks', c: '#4d4fc0', h: 'Machine learning with many small parts. It also works out what to look at, so it can handle photos and sound.', w: 'The computer. Thousands to millions of numbers.', ch: 'neural-networks' },
    llm: { t: 'Transformers and LLMs', c: '#c93a58', h: 'A neural network built for language. ChatGPT and Claude are this kind.', w: 'The computer. Billions of numbers, learned from huge amounts of text.', ch: 'transformer' }
  };
  const ringMap = () => `<svg viewBox="0 0 600 560" class="rings" role="group" aria-label="Map of AI: nested regions">
    <g data-r="ai" style="--e:${RINGS.ai.c}" tabindex="0" role="button" aria-label="Artificial intelligence"><rect x="6" y="6" width="588" height="548" rx="40"/><text x="300" y="48" class="rl">Artificial intelligence</text></g>
    <g data-r="rule" style="--e:${RINGS.rule.c}" tabindex="0" role="button" aria-label="Rules"><circle cx="112" cy="308" r="80"/><text x="112" y="314" class="rl">Rules</text></g>
    <g data-r="ml" style="--e:${RINGS.ml.c}" tabindex="0" role="button" aria-label="Machine learning"><circle cx="400" cy="308" r="186"/><text x="400" y="160" class="rl">Machine learning</text></g>
    <g data-r="nn" style="--e:${RINGS.nn.c}" tabindex="0" role="button" aria-label="Neural networks"><circle cx="400" cy="344" r="142"/><text x="400" y="240" class="rl">Neural networks</text></g>
    <g data-r="llm" style="--e:${RINGS.llm.c}" tabindex="0" role="button" aria-label="Transformers and LLMs"><circle cx="400" cy="386" r="92"/><text x="400" y="380" class="rl">Transformers</text><text x="400" y="405" class="rl">and LLMs</text></g></svg>`;
  const ERAS = [
    { y: '1950s', from: 1950, to: 1960, t: 'Can a machine think?', c: '#15171c', w: 'In 1950 Alan Turing proposed the imitation game, a test based on behaviour. In 1956 the Dartmouth workshop gave the field its name.', u: 'Programmable digital computers. For the first time, a procedure for reasoning could actually be run.', k: 'There were ideas and hardly any memory. Programs solved puzzles, never open problems.', ch: null },
    { y: '1960s–80s', from: 1960, to: 1990, t: 'Logic, expert systems and two winters', c: '#a8620c', w: 'Researchers wrote knowledge down as IF–THEN rules. MYCIN (1970s) used several hundred rules to suggest treatments for blood infections.', u: 'The view that intelligence is symbol manipulation, and companies willing to pay for expert knowledge in software.', k: 'Every exception needed another handwritten rule. Funding collapsed twice, in the mid 1970s and again from the late 1980s: the AI winters.', ch: ['rule-based', 'Chapter 1'] },
    { y: '1990s–2000s', from: 1990, to: 2012, t: 'Let the data decide', c: '#1c776b', w: 'Statistical learning replaced hand-written rules: regression, decision trees, support vector machines, spam filters.', u: 'Digitised data, the web, and cheaper computing.', k: 'Humans still had to invent the input features. Nobody could write down good features for a photograph.', ch: ['machine-learning', 'Chapter 2'] },
    { y: '2012', from: 2012, to: 2017, t: 'Deep learning takes over vision', c: '#4d4fc0', w: 'AlexNet, a deep neural network trained on two GPUs, won the ImageNet contest with a top-5 error of about 15%, against about 26% for the runner-up.', u: 'Over a million labelled images, GPUs that multiply matrices quickly, and backpropagation, an idea already decades old.', k: 'Text was read one word after another by recurrent networks. That was slow, and distant words faded.', ch: ['neural-networks', 'Chapter 3'] },
    { y: '2017', from: 2017, to: 2020, t: 'Attention Is All You Need', c: '#c93a58', w: 'Vaswani and colleagues dropped recurrence. In the Transformer, every token looks at every other token directly.', u: 'Attention is matrix multiplication, so a whole sentence is processed in parallel on a GPU.', k: 'A translation model does one job. Would the same design learn language in general if it was made much larger?', ch: ['transformer', 'Chapter 4'] },
    { y: '2020s', from: 2020, to: 2027, t: 'Large language models', c: '#a3213f', w: 'GPT-3 (2020) had 175 billion parameters. ChatGPT (2022) put the idea in front of the public, and many model families followed.', u: 'Scale (data, parameters, compute) together with training on human feedback, which turned a text predictor into an assistant.', k: 'Models still state false things fluently, are hard to interpret and are costly to train. These are the open problems of today.', ch: ['transformer', 'Chapter 4'] }
  ];
  CHAPTERS.push({
    n: 0, id: 'big-picture', nav: 'What is AI?',
    html: () => `
<div class="wrap">
<h2 class="plain">AI is a program that makes a guess</h2>
<p>It guesses something we would normally ask a person: is this message spam? There is no mind inside. It turns the message into numbers, adds them up, and answers.</p>
<div class="lab" id="w0-spam"><div class="sp-top"><div><p>Pick a message</p><div class="bar">${SPAM.MSG.slice(0, 2).concat(SPAM.MSG[3]).map(m => `<button type="button" class="btn small" data-m="${esc(m)}">${m}</button>`).join('')}</div></div>
<label class="sp-in">Or write your own message<input type="text" maxlength="60" autocomplete="off" spellcheck="false"></label></div><div class="sp" aria-live="polite"></div><p class="small">Above zero means spam.</p></div>

<h2 class="plain">So who chooses the numbers?</h2>
<p>That one question separates every kind of AI. Try both answers on the same message.</p>
<div class="lab" id="w0-who"><div class="bar">${seg('w0who', [['me', 'A person chooses'], ['ex', 'The computer learns them']], 'me', 'who chooses the numbers')}</div>
<div class="sp" aria-live="polite"></div><p class="sp-n"></p>
<div class="sp-ex"><p class="small">It learned by counting words in these eight messages. Click one to change its label, and watch the numbers move.</p><ul></ul></div>
<div class="bar">${btn('msg', 'Try another message')}${btn('reset', 'Reset', 'quiet')}</div></div>
${full('How does counting become a number?', '<p>Count the word in spam and in normal messages, add 1 to both so nothing is ever zero, and compare them:</p>$$\\text{number} = \\log_2 \\frac{\\text{times in spam} + 1}{\\text{times in normal} + 1}$$<p>Equal counts give 0. More spam gives plus, more normal mail gives minus. A word it has never seen also gets 0.</p>')}

<h2 class="plain">Four kinds, one inside another</h2>
<p>Click a circle.</p>
<div class="duo map"><div>${ringMap()}</div><div class="ringcard" aria-live="polite"></div></div>

<h2 class="plain">Seventy years, six turns</h2>
<p>Each era ended at a problem it could not solve. The next one began there.</p>
<div class="tl"><div class="tl-bar">${ERAS.map((e, i) => `<button type="button" data-e="${i}" style="--w:${e.to - e.from};--e:${e.c}"><b>${e.y}</b></button>`).join('')}</div><div class="tl-card" aria-live="polite"></div></div>

<h2 class="plain">The one bit of maths you need</h2>
<p>Each row is a student, each column of $\\b{W}$ is a way of scoring them. Multiply matching pairs, then add. <b>Click any result</b> to see how it was made.</p>
<div class="lab" id="w0-mul"><div class="bar">${btn('rand', 'New numbers')}${btn('reset', 'Reset', 'quiet')}</div><div id="w0-ex"></div></div>
${eq('0.1', R`c_{i,j} = \sum_{k=1}^{m} a_{i,k}\, w_{k,j}`, [[R`\b{A} \in \mathbb{R}^{n \times m}`, 'the inputs, one row per sample'], [R`\b{W} \in \mathbb{R}^{m \times p}`, 'the weights, one column per output'], [R`c_{i,j}`, 'row $i$ of $\\b{A}$ dotted with column $j$ of $\\b{W}$']])}
${callout('dim', '', `<p>The inner sizes must match and then disappear: ${badge('[n × m] · [m × p] = [n × p]')}. If you can check shapes, you can read any equation in this book.</p>`)}

</div>`,
    init(el) {
      const sp = $('#w0-spam'), who = $('#w0-who'), inp = $('input', sp); let ex = SPAM.EX(), mode = 'me', mi = 1;
      const say = () => { $('.sp', sp).innerHTML = SPAM.draw(inp.value, SPAM.PERSON); $$('[data-m]', sp).forEach(b => b.setAttribute('aria-pressed', b.dataset.m === inp.value)); };
      const NOTE = { me: ['', 'Wrong. This person only thought about the word "free".', 'Wrong. Nobody thought of the word "crypto", so it counts for nothing.', ''], ex: ['', 'Right. "Lunch" and "team" appear in normal messages, so they pull it down.', 'Right. It saw "crypto" in spam, without anyone writing a rule.', ''] };
      const whoDraw = () => {
        const fresh = JSON.stringify(ex) === JSON.stringify(SPAM.EX());
        $('.sp', who).innerHTML = SPAM.draw(SPAM.MSG[mi], mode === 'me' ? SPAM.PERSON : SPAM.learn(ex));
        $('.sp-n', who).textContent = mode === 'me' || fresh ? NOTE[mode][mi] : ''; $('.sp-ex', who).hidden = mode === 'me';
        $('.sp-ex ul', who).innerHTML = ex.map(([t, s], i) => `<li><button type="button" data-x="${i}" class="${s ? 'p' : ''}">${t}<b>${s ? 'Spam' : 'Normal'}</b></button></li>`).join('');
      };
      inp.addEventListener('input', say); sp.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b) { inp.value = b.dataset.m; say(); } });
      onSeg(who, 'w0who', v => { mode = v; whoDraw(); });
      who.addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (!b) return; const i = +b.dataset.x; ex[i][1] = 1 - ex[i][1]; whoDraw(); $(`[data-x="${i}"]`, who).focus(); });
      onAct(who, { msg: () => { mi = mi === 1 ? 2 : 1; whoDraw(); }, reset: () => { ex = SPAM.EX(); mi = 1; mode = 'me'; setSeg(who, 'w0who', 'me'); whoDraw(); } });
      inp.value = SPAM.MSG[0]; say(); whoDraw();
      const card = $('.ringcard', el);
      const pick = k => {
        const r = RINGS[k]; $$('[data-r]', el).forEach(g => g.classList.toggle('on', g.dataset.r === k));
        card.style.setProperty('--e', r.c);
        card.innerHTML = `<h3>${r.t}</h3><p>${r.h}</p><h4>Who chooses the numbers?</h4><p>${r.w}</p>${r.ch ? `<a href="#${r.ch}">Open the lesson</a>` : ''}`;
      };
      $('.rings', el).addEventListener('click', e => { const g = e.target.closest('[data-r]'); if (g) pick(g.dataset.r); });
      $('.rings', el).addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); const g = e.target.closest('[data-r]'); if (g) pick(g.dataset.r); } });
      pick('rule');
      const era = i => {
        const e = ERAS[i]; $$('.tl-bar button', el).forEach((b, k) => b.setAttribute('aria-pressed', k === i));
        $('.tl-card', el).style.setProperty('--e', e.c);
        $('.tl-card', el).innerHTML = `<div class="tl-h"><h3>${e.t}</h3><p>${e.w}</p>${e.ch ? `<a href="#${e.ch[0]}">See how it works</a>` : ''}</div><div><h4>What made it possible</h4><p>${e.u}</p></div><div><h4>${i === 5 ? 'What is hard now' : 'What stopped it'}</h4><p>${e.k}</p></div>`;
      };
      $('.tl-bar', el).addEventListener('click', e => { const b = e.target.closest('[data-e]'); if (b) era(+b.dataset.e); });
      era(1);
      const A0 = [[4, 7], [6, 5], [2, 9]], W0 = [[1.5, 0.5], [-0.5, 2]];
      const draw = (A, W) => mulExplorer($('#w0-ex'), { L: A, Rm: W, C: Toy.raw.matmul(A, W), nL: R`\b{A}`, nR: R`\b{W}`, nC: R`\b{C}`, rows: ['Ana', 'Ben', 'Chai'], midCols: null, outCols: ['focus', 'rest'], rRows: ['studied', 'slept'], sym: ['a', 'w', 'c', 'b'] });
      draw(A0, W0);
      const ri = (a, b, s) => Math.round((a + Math.random() * (b - a)) / s) * s;
      onAct($('#w0-mul'), { reset: () => draw(A0, W0), rand: () => draw(A0.map(r => r.map(() => ri(0, 10, 1))), W0.map(r => r.map(() => ri(-2, 2, 0.5)))) });
    }
  });
}
