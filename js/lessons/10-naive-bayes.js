{
  const MAIL = [['win a free prize now', 1], ['free money click now', 1], ['claim your free gift', 1], ['cheap pills free delivery', 1], ['win money today', 1], ['lunch at noon today', 0], ['the report is ready', 0], ['can we move the meeting', 0], ['your invoice is attached', 0], ['free for lunch today', 0], ['meeting notes attached', 0], ['see you at the meeting', 0]];
  const docs = MAIL.map(m => m[0]), lab_ = MAIL.map(m => m[1]), AL = v => v, W = 520, H = 330;
  const post = (p, a, b) => (p * a + (1 - p) * b ? p * a / (p * a + (1 - p) * b) : NaN), pc = v => `${(v * 100).toFixed(v < .1 || v > .99 ? 1 : 0)}%`;
  lesson('naive-bayes', {
    lede: 'A clue is worth more when it is common among the guilty and rare among everyone else. Bayes turned that thought into arithmetic.', needs: ['evaluation'],
    why: { h: 'The message says “free”. Is it spam?', html: `
<p>In lesson 1 we gave words points by hand: 3 for “free”, 2 for “prize”. Who says 3 is right? Let us count instead. Take the mail you already sorted, and ask: how often does “free” appear in spam, and how often in real mail?</p>
<p>One trap comes up everywhere, from spam to medicine. Suppose “free” appears in 80% of spam. That does <em>not</em> mean that a message with “free” is 80% likely to be spam. It also depends on how much real mail contains the word, and on how much spam you get at all.</p>
${guessBox('A disease affects 1 person in 100. A test finds 90% of the sick, and wrongly alarms 9% of the healthy. Your test is positive. How likely is it that you are ill?', ['About 90%', 'About 50%', 'About 9%'], 2, `Out of 1,000 people, 10 are ill and 9 of them test positive. Of the 990 healthy, about 89 also test positive. So 9 of about 98 alarms are real: ${pc(post(.01, .9, .09))}. Set these numbers in the lab and look at the areas.`)}` },
    build: { h: 'Bayes as two areas', html: R`
<p>Draw all your mail as a square. Cut it from top to bottom: spam on the left, real mail on the right. The width of the left part is how common spam is before you read anything. That is the <b>prior</b>.</p>
<p>Now shade, in each part, the share of messages that contain “free”. These shares are the <b>likelihoods</b>. You open a message and it does contain “free”. So you are somewhere in the shaded area. The only question left is: <em>what share of the shaded area lies on the spam side?</em></p>
$$P(\text{spam}\mid\text{free})=\frac{\text{shaded spam}}{\text{all shaded}}=\frac{P(\text{free}\mid\text{spam})\,P(\text{spam})}{P(\text{free})}$$
<p>That is <b>Bayes’ theorem</b>. The answer is called the <b>posterior</b>, your belief after the clue.</p>
<h3>Many words, one bold shortcut</h3>
<p>For a whole message we would need the share of spam containing exactly <em>these</em> words together. We have never seen most combinations. So we pretend that, within spam, words turn up independently of each other, and multiply their shares. That is false, since “click” and “now” clearly go together. It is why the method is called <b>naive</b>. It works anyway, because we only need the right side to win and not the exact chance.</p>
<h3>A word we have never seen</h3>
<p>If “pizza” never appeared in real mail, its share there is 0, and one multiplication by 0 wipes out all other evidence. The fix is to pretend we saw every word a little: add $\alpha$ to each count. This is <b>Laplace smoothing</b>.</p>` },
    lab: { h: 'Weigh one clue, then a whole message', html: `${lab('l10', svgBox('l10-svg', 'All mail as a square, split by spam and by the clue', W, H), `${slider('l10-p', 'Spam in all mail', .01, .99, .01, .4, 'prior')}${slider('l10-a', '“free” in spam', 0, 1, .01, .8, 'share of spam with the word')}${slider('l10-b', '“free” in real mail', 0, 1, .01, .1, 'share of real mail with the word')}${statBox('l10-st')}${bar(btn('ill', 'Medical test example'), btn('reset', 'Reset', 'quiet'))}${legend([[COL.zero, 'spam with “free”', 'sq'], [COL.one, 'real mail with “free”', 'sq']])}`, ['Make the two word shares equal. The word then tells you nothing, and the answer is just the prior.', 'With a rare cause, even a good test gives mostly false alarms.'])}
<h3>A spam filter that counts</h3><p>It learned from ${MAIL.length} messages: ${lab_.filter(v => v).length} spam and ${lab_.filter(v => !v).length} real. Write your own. Every word pushes the scale one way or the other.</p>
${lab('l10b', `<div id="l10-w"></div>`, `<label class="ta" for="l10-t">Your message<textarea id="l10-t" rows="2" spellcheck="false">free lunch at the meeting today</textarea></label>${bar(...['win free money now', 'free lunch at the meeting today', 'click the invoice'].map((t, i) => btn('ex' + i, `“${t}”`, 'small')))}${slider('l10-s', 'Smoothing $\\alpha$', 0, 3, .1, 1, 'smoothing')}${statBox('l10-s2')}`, ['Set the smoothing to 0 and try “click the invoice”. “click” was never in real mail and “invoice” never in spam, so both sides multiply by zero and there is no answer.', '“free” counts for less than you might think: one colleague also used it.'])}<details class="full"><summary>See the ${MAIL.length} messages it learned from</summary><div class="full-b">${table(['Message', 'Label'], MAIL.map(m => [m[0], m[1] ? 'spam' : 'real']))}</div></details>` },
    hand: { h: 'Two words, by hand', html: hand('h10', [
      ['Count', R`<p>Of 10 messages, 4 are spam. “free” is in 3 of the 4 spam messages and in 1 of the 6 real ones. “now” is in 2 of the 4 and in 1 of the 6.</p>`],
      ['The spam side', R`$$\frac{4}{10}\times\frac34\times\frac24=\boxed{0.15}$$<p>The prior, times one share for each word.</p>`],
      ['The real side', R`$$\frac{6}{10}\times\frac16\times\frac16=\boxed{${num(.6 / 36, 4)}}$$`],
      ['Compare', R`$$P(\text{spam}\mid\text{free, now})=\frac{0.15}{0.15+${num(.6 / 36, 4)}}=\boxed{${num(.15 / (.15 + .6 / 36), 2)}}$$<p>Notice we never needed the chance of the message itself. It is the same on both sides and drops out.</p>`]]) },
    maths: { parts: [
      ['Bayes’ theorem in two lines', R`<p>“Spam and free” is the same event as “free and spam”. Write its chance in both orders:</p>$$P(\text{free}\mid\text{spam})\,P(\text{spam})=P(\text{spam}\mid\text{free})\,P(\text{free})$$<p>Divide by $P(\text{free})$. That is all there is to it. $\square$</p>${needs('probability', 'probability')}`],
      ['Why the computer adds logarithms', () => { const m = ML.bayes(docs, lab_, 1), s = m.score('win free money now'); return proof(R`<p>A message of 200 words multiplies 200 small numbers, and the result is smaller than a computer can hold. The logarithm turns the product into a sum and keeps the order:</p>$$\ln P(c)+\sum_{w}\ln P(w\mid c)$$<p>Take the difference between the two classes and each word gets its own score, $\ln\frac{P(w\mid\text{spam})}{P(w\mid\text{real})}$. So naive Bayes is a points system like the one in lesson 1, with points that came from counting. The posterior is the sigmoid of the total, exactly as in logistic regression. $\square$</p>${needs('logs', 'logarithms')}`, R`<p>“win free money now”, with $\alpha=1$:</p>$$${aligned([R`\text{prior}:&\;\ln\tfrac{${lab_.filter(v => v).length}}{${lab_.filter(v => !v).length}}=${num(Math.log(m.prior[1] / m.prior[0]), 2)}`, ...s.ws.map(w => R`\text{${w}}:&\;${num(Math.log(m.p(w, 1) / m.p(w, 0)), 2)}`), R`\text{total}:&\;${num(s.L[1] - s.L[0], 2)}\;\Rightarrow\;\sigma=\boxed{${num(s.spam, 3)}}`])}$$`, 'With live counts'); }],
      ['Smoothing, and why the shares still add to 1', R`$$P(w\mid c)=\frac{\text{count}(w,c)+\alpha}{\text{all words in }c+\alpha V}$$<p>$V$ is the number of different words. Sum over all of them: the counts add up to all words in $c$, the $\alpha$’s to $\alpha V$, which is exactly the denominator. So the shares add to 1. $\square$ It is the same as having seen every word $\alpha$ times before you started.</p>`],
      ['Numbers instead of words', R`<p>For measurements such as height, counting exact values makes no sense. Gaussian naive Bayes describes each column in each class by its average $\mu$ and variance $\sigma^2$, and uses the height of the bell curve as the likelihood:</p>$$p(x\mid c)=\frac{1}{\sqrt{2\pi\sigma_c^2}}\exp\!\left(-\frac{(x-\mu_c)^2}{2\sigma_c^2}\right)$$<p>The rest stays the same.</p>`]] },
    code: { programs: [{ name: 'scikit-learn', tabs: [
      ['Data', `spam = ["win a free prize now", "free money click now", "claim your free gift",
        "cheap pills free delivery", "win money today"]
real = ["lunch at noon today", "the report is ready", "can we move the meeting",
        "your invoice is attached", "free for lunch today",
        "meeting notes attached", "see you at the meeting"]
texts = spam + real
labels = ["spam"] * len(spam) + ["real"] * len(real)`, 'The same messages as in the lab.'],
      ['Train', `from sklearn.feature_extraction.text import CountVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import make_pipeline

# the pattern keeps one-letter words such as "a", like the lab does
model = make_pipeline(CountVectorizer(token_pattern=r"[a-z']+"), MultinomialNB(alpha=1.0))
model.fit(texts, labels)`, 'CountVectorizer turns each message into a row of word counts. MultinomialNB does the counting per class.'],
      ['Use', `for message in ["win free money now", "free lunch at the meeting today"]:
    chance = model.predict_proba([message])[0][list(model.classes_).index("spam")]
    print(f"{chance:.3f}  {message}")`, 'The chances should match the lab with smoothing at 1.']] }] },
    check: [
      { q: '“free” appears in 80% of spam and in 80% of your real mail. What does it tell you?', o: ['The message is 80% likely to be spam', 'Nothing. Your belief stays at the prior', 'It is probably real mail'], a: 1, why: 'A clue only matters if the two sides differ. The ratio is 1, so its score is $\\ln 1=0$.', go: ['l10', 'Set both shares to 80%'] },
      { q: 'Why does an unseen word break the model without smoothing?', o: ['It multiplies everything by zero', 'It makes the message too long', 'It changes the prior'], a: 0, why: 'One missing word would overrule a hundred words of evidence. Adding a small count to everything keeps it finite.', go: ['l10b', 'Set smoothing to 0'] },
      { q: 'Naive Bayes says 99.99% spam. Should you believe that number?', o: ['Yes, it is computed exactly', 'The side is probably right, but the number is overconfident'], a: 1, why: 'Words that go together, such as “click” and “now”, are counted as separate evidence. The same clue is used twice, so the numbers go to extremes.' }],
    init() {
      const draw = () => {
        const p = val('l10-p'), a = val('l10-a'), b = val('l10-b'), L = 20, T = 34, w = W - 40, h = H - 70, x = w * p, q = post(p, a, b), lbl = (cx, t, wd) => (wd > 74 ? `<text x="${cx}" y="22" text-anchor="middle">${t}</text>` : '');
        $('#l10-svg').innerHTML = `<rect x="${L}" y="${T}" width="${x}" height="${h}" fill="${COL.zeroBg}"/><rect x="${L + x}" y="${T}" width="${w - x}" height="${h}" fill="${COL.oneBg}"/><rect x="${L}" y="${T + h * (1 - a)}" width="${x}" height="${h * a}" fill="${COL.zero}"/><rect x="${L + x}" y="${T + h * (1 - b)}" width="${w - x}" height="${h * b}" fill="${COL.one}"/><path d="M${L + x} ${T - 6}V${T + h + 6}" stroke="${COL.ink}" stroke-width="2"/>${lbl(L + x / 2, `spam ${pc(p)}`, x)}${lbl(L + x + (w - x) / 2, `real ${pc(1 - p)}`, w - x)}<text x="${W / 2}" y="${H - 10}" text-anchor="middle">all your mail</text>`;
        $('#l10-st').innerHTML = stats([[pc(p), 'spam, before reading'], [Number.isNaN(q) ? 'no case' : pc(q), 'spam, given “free”', 'hot']]);
      };
      const F = { 'l10-p': pc, 'l10-a': pc, 'l10-b': pc }, go = onSlide(['l10-p', 'l10-a', 'l10-b'], draw, F), set = v => { ['p', 'a', 'b'].forEach((k, i) => { $('#l10-' + k).value = v[i]; }); go(); };
      onAct($('#l10'), { ill: () => set([.01, .9, .09]), reset: () => set([.4, .8, .1]) });
      const mail = () => {
        const m = ML.bayes(docs, lab_, val('l10-s')), t = $('#l10-t').value, s = m.score(t), all = ML.tokens(t), pr = Math.log(m.prior[1] / m.prior[0]), rows = [['before reading', pr], ...all.map(w => [w, m.vocab.includes(w) ? Math.log(m.p(w, 1) / m.p(w, 0)) : null])];
        $('#l10-w').innerHTML = `<div class="wbars">${rows.slice(0, 12).map(([n, v]) => { const inf = v !== null && !Number.isFinite(v), q = v === null ? 0 : Math.min(50, Math.abs(v) / 3 * 50); return `<div class="wb${v === null ? ' off' : ''}"><span>${esc(n)}</span><i>${v ? `<u style="${v < 0 ? 'right' : 'left'}:50%;width:${q}%;background:${v < 0 ? COL.one : COL.zero}"></u>` : ''}</i><b>${v === null ? 'new' : inf ? (v < 0 ? '−∞' : '+∞') : plain(v, 2)}</b></div>`; }).join('')}</div><p class="small">Left: speaks for real mail. Right: speaks for spam.${rows.length > 12 ? ' Only the first words are drawn; all of them count.' : ''}</p>`;
        $('#l10-s2').innerHTML = stats([[Number.isNaN(s.spam) ? 'undefined' : pc(s.spam), 'chance of spam', 'hot'], [Number.isNaN(s.spam) ? '0 ÷ 0' : s.spam > .5 ? 'spam' : 'real mail', 'verdict']]);
      };
      onSlide(['l10-s'], mail, { 'l10-s': AL }); $('#l10-t').addEventListener('input', mail); onAct($('#l10b'), Object.fromEntries(['win free money now', 'free lunch at the meeting today', 'click the invoice'].map((t, i) => ['ex' + i, () => { $('#l10-t').value = t; mail(); }]))); initHand('h10');
    }
  });
}
