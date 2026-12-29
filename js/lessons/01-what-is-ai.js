{
  const RINGS = {
    ai: { t: 'Artificial intelligence', c: 'var(--c)', h: 'The big word for all of it. A chess program, a spam filter and a chatbot all count.', w: 'It depends which kind it is.' },
    rule: { t: 'Rules', c: 'var(--c)', h: 'The oldest kind, and it never learns. It still checks tax forms and PIN codes.', w: 'A person, one by one.', ch: 'rules' },
    ml: { t: 'Machine learning', c: 'var(--c)', h: 'It learns from examples. A person still decides what to measure.', w: 'The computer, from examples. Often just a handful of numbers.', ch: 'linear-regression' },
    nn: { t: 'Neural networks', c: 'var(--c)', h: 'Machine learning with many small parts. It also works out what to look at, so it can handle photos and sound.', w: 'The computer. Thousands to millions of numbers.', ch: 'perceptron' },
    llm: { t: 'Transformers and LLMs', c: 'var(--c)', h: 'A neural network built for language. ChatGPT and Claude are this kind.', w: 'The computer. Billions of numbers, learned from huge amounts of text.', ch: 'transformer' }
  };
  const ringMap = () => `<svg viewBox="0 0 600 560" class="rings" role="group" aria-label="Map of AI: nested regions">
    <g data-r="ai" style="--e:${RINGS.ai.c}" tabindex="0" role="button" aria-label="Artificial intelligence"><rect x="6" y="6" width="588" height="548" rx="40"/><text x="300" y="48" class="rl">Artificial intelligence</text></g>
    <g data-r="rule" style="--e:${RINGS.rule.c}" tabindex="0" role="button" aria-label="Rules"><circle cx="112" cy="308" r="80"/><text x="112" y="314" class="rl">Rules</text></g>
    <g data-r="ml" style="--e:${RINGS.ml.c}" tabindex="0" role="button" aria-label="Machine learning"><circle cx="400" cy="308" r="186"/><text x="400" y="160" class="rl">Machine learning</text></g>
    <g data-r="nn" style="--e:${RINGS.nn.c}" tabindex="0" role="button" aria-label="Neural networks"><circle cx="400" cy="344" r="142"/><text x="400" y="240" class="rl">Neural networks</text></g>
    <g data-r="llm" style="--e:${RINGS.llm.c}" tabindex="0" role="button" aria-label="Transformers and LLMs"><circle cx="400" cy="386" r="92"/><text x="400" y="380" class="rl">Transformers</text><text x="400" y="405" class="rl">and LLMs</text></g></svg>`;
  const ERAS = [
    { y: '1950s', from: 1950, to: 1960, t: 'Can a machine think?', c: 'var(--c)', w: 'In 1950 Alan Turing proposed the imitation game, a test based on behaviour. In 1956 the Dartmouth workshop gave the field its name.', u: 'Programmable digital computers. For the first time, a procedure for reasoning could actually be run.', k: 'There were ideas and hardly any memory. Programs solved puzzles, never open problems.', ch: null },
    { y: '1960s–80s', from: 1960, to: 1990, t: 'Logic, expert systems and two winters', c: 'var(--c)', w: 'Researchers wrote knowledge down as IF–THEN rules. MYCIN (1970s) used several hundred rules to suggest treatments for blood infections.', u: 'The view that intelligence is symbol manipulation, and companies willing to pay for expert knowledge in software.', k: 'Every exception needed another handwritten rule. Funding collapsed twice, in the mid 1970s and again from the late 1980s: the AI winters.', ch: ['rules'] },
    { y: '1990s–2000s', from: 1990, to: 2012, t: 'Let the data decide', c: 'var(--c)', w: 'Statistical learning replaced hand-written rules: regression, decision trees, support vector machines, spam filters.', u: 'Digitised data, the web, and cheaper computing.', k: 'Humans still had to invent the input features. Nobody could write down good features for a photograph.', ch: ['linear-regression'] },
    { y: '2012', from: 2012, to: 2017, t: 'Deep learning takes over vision', c: 'var(--c)', w: 'AlexNet, a deep neural network trained on two GPUs, won the ImageNet contest with a top-5 error of about 15%, against about 26% for the runner-up.', u: 'Over a million labelled images, GPUs that multiply matrices quickly, and backpropagation, an idea already decades old.', k: 'Text was read one word after another by recurrent networks. That was slow, and distant words faded.', ch: ['perceptron'] },
    { y: '2017', from: 2017, to: 2020, t: 'Attention Is All You Need', c: 'var(--c)', w: 'Vaswani and colleagues dropped recurrence. In the Transformer, every token looks at every other token directly.', u: 'Attention is matrix multiplication, so a whole sentence is processed in parallel on a GPU.', k: 'A translation model does one job. Would the same design learn language in general if it was made much larger?', ch: ['transformer'] },
    { y: '2020s', from: 2020, to: 2027, t: 'Large language models', c: 'var(--c)', w: 'GPT-3 (2020) had 175 billion parameters. ChatGPT (2022) put the idea in front of the public, and many model families followed.', u: 'Scale (data, parameters, compute) together with training on human feedback, which turned a text predictor into an assistant.', k: 'Models still state false things fluently, are hard to interpret and are costly to train. These are the open problems of today.', ch: ['transformer'] }
  ];

  const HX = SPAM.EX(), HW = SPAM.learn(HX), cnt = w => [1, 0].map(k => HX.filter(([t, l]) => l === k && t.toLowerCase().split(/[^a-z']+/).includes(w)).length);
  const show = (w, n) => { const [a, b] = cnt(w); return al(R`\text{${w}}:\quad \log_2\frac{\cM{${a}}+1}{${b}+1}&=\log_2 ${num((a + 1) / (b + 1), 2)}=\boxed{${num(HW[w], 2)}}`); };
  lesson('what-is-ai', {
    lede: 'AI is a program that makes a guess we would normally ask a person to make. It turns the question into numbers, does arithmetic, and answers.',
    why: { h: 'Is this message spam?', html: `
<p>“Click to win a free prize.” You knew the answer before you finished reading. Now try to explain <em>how</em> you knew, precisely enough that a machine with no idea what a prize is could copy you.</p>
<p>One honest answer is that some words made you suspicious and others did not. So let us give every word a number: plus if it smells of spam, zero if it means nothing. Add the numbers up. If the total is above zero, call it spam.</p>
${note('There is no mind in here. Keep that thought. It stays true all the way to lesson 36.')}
<p>That is a complete, working AI. It has an input (the message), numbers inside it (one for each word), and an output (a guess). Type into it below and see how far it gets.</p>
<div class="lab" id="w0-spam"><div class="sp-top"><div><p>Pick a message</p><div class="bar">${SPAM.MSG.slice(0, 2).concat(SPAM.MSG[3]).map(m => `<button type="button" class="btn small" data-m="${esc(m)}">${m}</button>`).join('')}</div></div>
<label class="sp-in">Or write your own<input type="text" maxlength="60" autocomplete="off" spellcheck="false"></label></div><div class="sp" aria-live="polite"></div><p class="small">Above zero means spam.</p></div>
${guessBox('The message “Free lunch with the team” is perfectly normal. What will this program say?', ['Not spam, because of “lunch” and “team”', 'Spam, because of “free”', 'It will refuse to answer'], 1, 'The person who wrote the numbers gave “free” a 2 and never thought about “lunch” or “team”, so they count for nothing. Try it above. The program only knows what its numbers say.')}` },
    build: { h: 'Four kinds of AI, one inside another', html: `
<p>People use “AI” for a chess program, a spam filter and a chatbot, and all three uses are right. What separates them is the question you met above: <b>who picks the numbers?</b></p>
<p>In the oldest kind, a person writes every rule. In <b>machine learning</b>, a person picks the shape of the calculation, and the computer finds the numbers from examples. <b>Neural networks</b> are machine learning with many small parts stacked up, so the computer also works out what to look at. <b>Transformers</b> are neural networks with a design that suits language, and today's chatbots are Transformers trained on a huge amount of text.</p>
<p>Each kind sits inside the one before it. Click a region to see what a person does there, and what the computer does.</p>
<div class="duo map"><div>${ringMap()}</div><div class="ringcard" aria-live="polite"></div></div>
<h3>How we got here</h3>
<p>The story runs through seventy years, and it follows a pattern. Each era solved something, met a problem it could not solve, and stopped. The next one began at that exact spot. This course follows the same path, so you will always know what a new idea was <em>for</em>.</p>
<div class="tl"><div class="tl-bar">${ERAS.map((e, i) => `<button type="button" data-e="${i}" style="--w:${e.to - e.from};--e:${e.c}"><b>${e.y}</b></button>`).join('')}</div><div class="tl-card" aria-live="polite"></div></div>` },
    lab: { h: 'Let the computer pick the numbers', html: `
<p>Same program, same messages, two ways of filling in the numbers. Start with the person's version, then switch. The computer's numbers come from eight labelled messages, and you can change what it learns from.</p>
<div class="lab" id="w0-who"><div class="bar">${seg('w0who', [['me', 'A person chooses'], ['ex', 'The computer learns them']], 'me', 'who chooses the numbers')}${btn('msg', 'Try another message')}${btn('reset', 'Reset', 'quiet')}</div>
<div class="sp" aria-live="polite"></div><p class="sp-n"></p>
<div class="sp-ex"><p class="small">It counted words in these eight messages. Click one to flip its label, and watch the numbers move.</p><ul></ul></div>
<div class="notice"><h4>What to notice</h4><ul><li>With learned numbers, “lunch” and “team” go <b>negative</b>. Nobody told the computer that. It saw them in normal messages.</li><li>A word it has never seen gets zero. It has no opinion, and it does not know that it has none.</li><li>Flip one label to the wrong answer. The numbers bend to fit your mistake, because the examples are all it knows.</li></ul></div></div>` },
    hand: { h: 'Work out one word, then one message', html: `<p>The computer's numbers look clever, but you can make them with a pencil. We will use the eight messages above, with their original labels.</p>${hand('h1', [
      ['Count a word', `<p>“Free” appears in ${cnt('free')[0]} of the spam messages and ${cnt('free')[1]} of the normal ones.</p>`],
      ['Compare the counts', `<p>Add 1 to both, so nothing is ever zero, and divide: $(${cnt('free')[0]}+1)/(${cnt('free')[1]}+1)=${num((cnt('free')[0] + 1) / (cnt('free')[1] + 1), 2)}$. It is ${num((cnt('free')[0] + 1) / (cnt('free')[1] + 1), 1)} times as common in spam.</p>`],
      ['Turn “times as common” into plus or minus', `<p>A logarithm to base 2 asks: how many doublings is that? One doubling is $+1$, no difference is 0, half as common is $-1$.</p>${show('free')}`],
      ['Do the same for two more words', `${show('lunch')}${show('team')}`],
      ['Add up the message “Free lunch with the team”', `<p>“With” never appeared, so it counts 0. “The” counts ${plain(HW.the, 1)}.</p>${al(R`${num(HW.free, 2)}${signed(HW.lunch, 2)}+0${signed(HW.the, 2)}${signed(HW.team, 2)}&=\boxed{${num(HW.free + HW.lunch + HW.the + HW.team, 2)}}`)}<p>Below zero, so: not spam. The person's version got this one wrong.</p>`]])}` },
    maths: { parts: [
      ['Why use a logarithm at all?', R`<p>Evidence multiplies. If one word makes spam twice as likely and another makes it three times as likely, together they make it six times as likely (as long as the words do not influence each other). Adding is easier than multiplying, and logarithms turn one into the other:</p>$$\log_2(2\times3)=\log_2 2+\log_2 3$$<p>So the total score is the logarithm of all the evidence multiplied together. Above zero means the evidence favours spam. You will meet this idea again as Naive Bayes in lesson 10, with the missing pieces filled in.</p>${needs('logs', 'logarithms')}`],
      ['Why add 1 to the counts?', R`<p>Suppose “crypto” appeared in 3 spam messages and in 0 normal ones. Without the extra 1 we would divide by zero, and a single unlucky word would decide every message on its own.</p>$$\log_2\frac{3}{0}\;\text{ is undefined}\qquad\log_2\frac{3+1}{0+1}=2$$<p>Adding 1 says: “I have seen little, so I will not be completely certain.” With thousands of messages, the 1 stops mattering.</p>`]] },
    code: { html: '<p>No libraries. This is the whole program, and it gives the same numbers as the lab.</p>', programs: [{ name: 'Spam', tabs: [
      ['Data', `examples = [
${SPAM.EX().map(([t, s]) => `    ("${t.toLowerCase().replace(',', '')}", ${s}),`).join('\n')}
]   # 1 = spam, 0 = normal`, 'Each example is a message and the right answer. Someone had to read and label them.'],
      ['Train', `from math import log2

def count(word, label):
    return sum(word in text.split() for text, y in examples if y == label)

words = {w for text, _ in examples for w in text.split()}
number = {w: log2((count(w, 1) + 1) / (count(w, 0) + 1)) for w in words}`, 'Training here is counting. In most of the course it will be a slower, cleverer search, but the result is the same kind of thing: a list of numbers.'],
      ['Use', `def score(message):
    return sum(number.get(w, 0) for w in message.lower().split())

total = score("Free lunch with the team")
print(round(total, 2), "spam" if total > 0 else "not spam")`, 'Using the model is quick. It looks the numbers up and adds.']] }] },
    check: [
      { q: 'What is the main difference between a rule-based program and machine learning?', o: ['Machine learning uses numbers and rules do not', 'In machine learning, examples set the numbers instead of a person', 'Machine learning understands the message', 'Rules are always less accurate'], a: 1, why: 'Both turn the input into numbers and calculate. What changes is where the numbers inside come from.', go: ['w0-who', 'Switch between the two'] },
      { q: 'The filter has learned from its eight messages. A new spam message uses only words it has never seen. What happens?', o: ['It says spam, because the words are suspicious', 'The total is 0, so it says not spam', 'It asks for more examples', 'It learns the new words by itself'], a: 1, why: 'Every unknown word adds 0. The model cannot tell you “I do not know”. You have to notice that yourself, and it is a weakness of much bigger models too.', go: ['w0-who', 'Try the messages again'] },
      { q: 'Someone labels ten normal messages from your boss as spam by mistake. What does the filter do?', o: ['It ignores labels that look wrong', 'It works as before', 'It learns that your boss\'s usual words mean spam'], a: 2, why: 'The labels are the only truth it has. Bad examples do not cause an error message. They cause a model that is confidently wrong.', go: ['w0-who', 'Flip a label and look'] }],
    init(el) {
      initHand('h1');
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
    }
  });
}
