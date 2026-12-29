{
  const VARS = {
    income: { k: 'num', n: 'yearly income (thousands)', py: 'income', s: 'x_1', max: 120 },
    missed: { k: 'bool', n: 'missed a payment', py: 'missed_payment', s: 'x_2' },
    guar: { k: 'bool', n: 'has a guarantor', py: 'has_guarantor', s: 'x_3' },
    debt: { k: 'num', n: 'existing debt (thousands)', py: 'debt', s: 'x_4', max: 120 }
  };
  const RES = { approve: ['Approve', 'var(--good)', 1], refuse: ['Refuse', 'var(--bad)', 0], review: ['Ask a human', 'var(--soft)', 2] };
  const RULES0 = () => [
    { c: [{ v: 'missed', op: 'is', x: 1 }, { v: 'guar', op: 'is', x: 0 }], j: 'and', r: 'refuse' },
    { c: [{ v: 'income', op: '>', x: 50 }], j: 'and', r: 'approve' }
  ];
  const APP0 = () => ({ income: 80, missed: 1, guar: 0, debt: 20 });
  let rules = RULES0(), other = 'refuse', app = APP0();
  const holds = (c, a) => (c.op === '>' ? a[c.v] > c.x : c.op === '<=' ? a[c.v] <= c.x : a[c.v] === c.x);
  const fires = (r, a) => (r.j === 'and' ? r.c.every(c => holds(c, a)) : r.c.some(c => holds(c, a)));
  const decide = a => { const i = rules.findIndex(r => fires(r, a)); return { i, r: i < 0 ? other : rules[i].r }; };
  const cTex = c => (VARS[c.v].k === 'num' ? `${VARS[c.v].s} ${c.op === '>' ? '>' : R`\le`} ${c.x}` : (c.x ? VARS[c.v].s : R`\neg ${VARS[c.v].s}`));
  const rTex = r => (r.c.length === 1 ? `(${cTex(r.c[0])})` : r.c.map(c => `(${cTex(c)})`).join(r.j === 'and' ? R` \land ` : R` \lor `));
  const cWord = c => (VARS[c.v].k === 'num' ? `${VARS[c.v].py} ${c.op === '>' ? '>' : '≤'} ${c.x}` : (c.x ? '' : 'not ') + VARS[c.v].py.replace(/_/g, ' '));
  const rWord = r => r.c.map(cWord).join(` ${r.j} `);
  const tf = b => `<span class="${b ? 't1' : 't0'}">${b ? 'True (1)' : 'False (0)'}</span>`;

  /* live flowchart: one diamond per rule, the taken path glows */
  function flow() {
    const d = decide(app), H = 104, n = rules.length, h = 70 + n * H + 60, stop = d.i < 0 ? n : d.i;
    const g = (on, p) => `<path d="${p}" class="wire${on ? ' on' : ''}"/>`;
    let s = '';
    s += g(true, `M190 40V${62}`);
    rules.forEach((r, i) => {
      const y = 62 + i * H, seen = i <= stop, yes = i === stop, res = RES[r.r], w = rWord(r);
      s += g(yes, `M344 ${y + 34}H432`) + g(seen && !yes, `M190 ${y + 68}V${y + H}`);
      s += `<g id="flow-r${i}"><path d="M190 ${y}L344 ${y + 34}L190 ${y + 68}L36 ${y + 34}Z" class="dia${seen ? ' seen' : ''}"/>${w.length > 25 && r.c.length > 1
        ? `<text x="190" y="${y + 31}">${esc(cWord(r.c[0]))} ${r.j}</text><text x="190" y="${y + 48}">${esc(r.c.slice(1).map(cWord).join(` ${r.j} `))}</text>` : `<text x="190" y="${y + 39}">${esc(w)}</text>`}
        <rect x="432" y="${y + 12}" width="130" height="44" rx="8" fill="${yes ? `color-mix(in srgb,${res[1]} 14%,var(--paper))` : 'var(--paper)'}" stroke="${yes ? res[1] : 'var(--edge)'}" stroke-width="${yes ? 2 : 1.25}"/><text x="497" y="${y + 40}" style="fill:${res[1]};font-weight:600">${res[0]}</text>
        <text x="388" y="${y + 27}" class="yn">yes</text>${`<text x="206" y="${y + 85}" class="yn" style="text-anchor:start">no</text>`}</g>`;
    });
    const y = 62 + n * H, on = d.i < 0, res = RES[other];
    s += `<g id="flow-else"><rect x="115" y="${y}" width="150" height="44" rx="8" fill="${on ? `color-mix(in srgb,${res[1]} 14%,var(--paper))` : 'var(--paper)'}" stroke="${on ? res[1] : 'var(--edge)'}" stroke-width="${on ? 2 : 1.25}"/><text x="190" y="${y + 28}" style="fill:${res[1]};font-weight:600">${res[0]}</text></g>`;
    return `<svg viewBox="0 0 580 ${h}" class="flow" role="img" aria-label="Flowchart. Result for this applicant: ${res[0]}"><rect x="120" y="8" width="140" height="32" rx="16" fill="var(--paper)" stroke="var(--edge)" stroke-width="1.25"/><text x="190" y="30">Applicant</text>${s}</svg>`;
  }
  const sel = (cls, i, k, opts, cur, lab) => `<select class="${cls}" data-i="${i}" data-k="${k}" aria-label="${lab}">${opts.map(([v, l]) => `<option value="${v}"${String(v) === String(cur) ? ' selected' : ''}>${l}</option>`).join('')}</select>`;
  function builder() {
    return rules.map((r, i) => `<div class="rule" data-rule="${i}"><div class="rule-h"><b>Rule ${i + 1}</b><span>${btn('up', 'Move up', 'small quiet').replace('data-act', `data-i="${i}" ${i ? '' : 'disabled'} data-act`)}${btn('del', 'Delete', 'small quiet').replace('data-act', `data-i="${i}" data-act`)}</span></div>
      ${r.c.map((c, k) => `<div class="cl"><em>${k ? sel('j', i, k, [['and', 'AND'], ['or', 'OR']], r.j, 'join') : 'IF'}</em>${sel('v', i, k, Object.entries(VARS).map(([a, b]) => [a, b.n]), c.v, 'variable')}${VARS[c.v].k === 'num'
        ? sel('op', i, k, [['>', 'is more than'], ['<=', 'is at most']], c.op, 'comparison') + `<input type="number" class="x" data-i="${i}" data-k="${k}" value="${c.x}" min="0" max="500" aria-label="threshold">` : sel('b', i, k, [[1, 'is true'], [0, 'is false']], c.x, 'truth')}
        ${k ? `<button type="button" class="btn small quiet" data-act="delc" data-i="${i}">Remove</button>` : ''}</div>`).join('')}
      <div class="cl"><em>THEN</em>${sel('r', i, 0, Object.entries(RES).map(([a, b]) => [a, b[0]]), r.r, 'result')}${r.c.length < 2 ? `<button type="button" class="btn small quiet" data-act="addc" data-i="${i}">Add a condition</button>` : ''}</div></div>`).join('') +
      `<div class="rule"><div class="cl"><em>ELSE</em>${sel('else', 0, 0, Object.entries(RES).map(([a, b]) => [a, b[0]]), other, 'otherwise')}</div></div>`;
  }

  /* breaking point: a real keyword rule engine for product reviews */
  const SEEN = [['I love this phone', 1], ['Great battery and a great screen', 1], ['Arrived broken, I want a refund', 0], ['Bad speaker', 0], ['Not bad at all', 1], ['Great, it broke on day one. Just what I needed.', 0], ['I would love my money back', 0], ['Battery lasts forever', 1]];
  const NEW = [['Great. Another charger that melts.', 0], ['I was afraid it would be bad but it is brilliant', 1], ['Love waiting three weeks for delivery', 0], ['My old one was broken, this one is perfect', 1], ['The battery takes forever to charge', 0], ['Not great', 0], ['No refund needed, works well', 1], ['Would buy again', 1]];
  const KR0 = () => [{ w: 'broken', r: 0 }, { w: 'bad', r: 0 }, { w: 'great', r: 1 }, { w: 'love', r: 1 }];
  let kr = KR0(), showNew = false;
  const judge = t => { const k = kr.find(k => t.toLowerCase().includes(k.w)); return k ? { r: k.r, w: k.w } : { r: null, w: null }; };
  const lab = r => (r == null ? 'no rule fits' : r ? 'positive' : 'negative');


  lesson('rules', {
    lede: 'For thirty years, building an AI meant sitting next to an expert and writing down what they do. For some jobs, it is still the right way.',
    needs: ['what-is-ai'],
    why: { h: 'Ten thousand loan applications a day', html: `
<p>A bank has one very good loan clerk. She looks at an application, thinks for a minute, and is nearly always right. But there are ten thousand applications a day and one of her.</p>
<p>So the bank asks how she decides. “If the income is above fifty thousand, I usually say yes. Unless they have missed payments. Unless someone guarantees the loan.” An engineer writes that down as exact conditions, and a computer checks them ten thousand times before lunch.</p>
${note('Systems like this were called expert systems. In the 1970s one named MYCIN suggested treatments for blood infections with several hundred rules.')}
<p>This works, and you can point at the exact line that refused someone. The trouble starts with the word <em>unless</em>.</p>
${guessBox('Rule 1 refuses anyone with a missed payment and no guarantor. Rule 2 approves incomes above 50. An applicant earns 80, missed a payment, and has no guarantor. If you swap the two rules, what happens?', ['Still refused. The rules are the same.', 'Approved', 'The program reports a contradiction'], 1, 'Both rules fit this person, and the first one that fits wins. Order is part of the logic, even though nobody at the bank ever said so aloud. Use “Move up” in the lab to check.')}` },
    build: { h: 'A condition is a question with two answers', html: `
<p>Every rule has two halves. The <b>IF</b> half asks questions that can only be true or false: is the income above 50? Did they miss a payment? The <b>THEN</b> half gives an answer.</p>
<p>Questions can be joined in three ways. <b>AND</b> needs both to be true. <b>OR</b> needs at least one. <b>NOT</b> flips the answer. Those three are enough to write any decision that depends on yes-or-no facts, and that is a mathematical fact rather than a slogan (open the maths below to see why).</p>
<p>The program reads the rules from the top. As soon as one fits, it stops and answers. If none fits, it uses the <b>ELSE</b> line at the bottom.</p>
<h3>What it can and cannot do</h3>
<p>Inside its world, a rule system is perfect. It never gets tired, it never makes an arithmetic mistake, and it treats two identical applicants identically. Its world, though, is only as large as its author's imagination. It will not notice that something odd is going on. It has no “odd” in it.</p>
${remember('A rule-based system knows exactly what its author thought of, and nothing changes in it by itself.')}` },
    lab: { h: 'Build the loan checker', html: `
<p>Move the income slider and watch the path through the flowchart. Then change the rules themselves.</p>
<div class="lab" id="w1-lab"><div class="lab-g"><div class="lab-fig"><div id="w1-flow"></div></div>
<div><h3>The applicant</h3>${slider('w1-inc', 'Income $x_1$', 0, 120, 1, 80, 'Income in thousands')}${slider('w1-debt', 'Debt $x_4$', 0, 120, 1, 20, 'Debt in thousands')}
<label class="chk"><input type="checkbox" id="w1-missed" checked> ${M('missed a payment $x_2$')}</label><br><label class="chk"><input type="checkbox" id="w1-guar"> ${M('has a guarantor $x_3$')}</label>
<h3 style="margin-top:14px">The rules</h3><div id="w1-rules"></div><div class="bar">${btn('add', 'Add a rule')}${btn('reset', 'Reset', 'quiet')}</div></div></div></div>
<h3 id="w1-break">Now try rules on language</h3>
<p>These rules sort product reviews. Two of today's reviews are sarcastic. Add keyword rules until all eight are right (the newest rule goes on top). When you are happy, press <b>Tomorrow's reviews</b>.</p>
<div class="lab" id="w1-rev"><div class="lab-g"><div id="w1-revt"></div><div><h3>Keyword rules, first match wins</h3><ol id="w1-kr"></ol>
<form class="bar" id="w1-kf"><label for="w1-kw" class="small">IF the review contains</label><input type="text" id="w1-kw" size="14" maxlength="40" autocomplete="off" placeholder="not bad"><select id="w1-ks" aria-label="label"><option value="1">THEN positive</option><option value="0">THEN negative</option></select><button class="btn">Add on top</button></form>
<div class="bar">${btn('new', "Tomorrow's reviews")}${btn('kreset', 'Reset', 'quiet')}</div><div class="stat" id="w1-ks2"></div>
<div class="notice"><h4>What to notice</h4><ul><li>You can always reach 8 out of 8 today by adding exceptions.</li><li>Tomorrow's score hardly improves, because your exceptions were about today's sentences.</li><li>“Great” means praise until someone is annoyed. The word is the same. The meaning sits in the rest of the sentence, and a keyword cannot see it.</li></ul></div></div></div></div>` },
    hand: { h: 'Decide one applicant with 1s and 0s', html: `<p>Give “true” the number 1 and “false” the number 0. Then the bank's policy, “enough income, and either a clean record or a guarantor”, turns into arithmetic. These are the numbers of your applicant in the lab, so go and change them.</p>
${eq('1.1', R`y = 1 \iff (x_1 > 50) \land (\neg x_2 \lor x_3)`, [['y', 'the decision: 1 is approve, 0 is refuse'], ['x_1', 'yearly income in thousands'], [R`x_2,\, x_3 \in \{0, 1\}`, 'missed a payment, has a guarantor'], [R`\land,\; \lor,\; \neg`, 'AND, OR, NOT']])}
<div id="w1-calc"></div>` },
    maths: { parts: [
      ['AND, OR and NOT are ordinary formulas', `${eq('1.2', R`p \land q = p\,q, \qquad p \lor q = p + q - p\,q, \qquad \neg p = 1 - p`)}<p>Check them by putting in 1s and 0s. $p\\,q$ is 1 only if both are 1. In $p+q-p\\,q$, the last part stops “both true” from counting as 2.</p>`],
      ['The full truth table, all eight cases', `<p>Three yes-or-no facts have $2^3=8$ combinations, so this table is the <em>complete</em> behaviour of Eq.(1.1). The shaded row was your applicant when you opened this. A trained model never lets you list its behaviour like this.</p><div class="scroll" id="w1-tt"></div>`],
      ['Any yes-or-no decision can be written as rules', R`<p>Take any truth table you like. For every row whose answer is 1, write one AND-rule that is true for that row only. For the row $(1,0,1)$ that is $x_1\land\neg x_2\land x_3$. Join all of those with OR.</p><p>On a row whose answer is 1, exactly its own AND-rule fires. On a row whose answer is 0, none does. So the OR of them reproduces the table, whatever it was. $\square$</p><p>The catch is the number of rows, which the next part is about.</p>`],
      ['Your rule list as one function', `<p>Read from the top, first true line wins. This is rebuilt every time you edit a rule in the lab.</p><div id="w1-cases"></div><div class="scroll" id="w1-clauses"></div>`],
      ['Why the number of cases explodes', `<p>Every extra yes-or-no fact doubles the cases someone has to think about.</p>${eq('1.4', R`\text{number of cases} = 2^{n}`)}<div class="lab" id="w1-exp">${slider('w1-n', 'Facts $n$', 1, 60, 1, 10, 'number of facts')}<div id="w1-expo"></div></div>`]] },
    code: { html: '<p>This function is written from your own rules in the lab. Point at a line to see the logic it stands for.</p><div id="w1-code"></div><p class="py-note">There are no Data, Train and Use tabs here, because there is no training. The rules <em>are</em> the program. In a real project you would keep them in a table that the experts can edit, and test every one.</p>' },
    check: [
      { q: 'A rule system gets all of today\'s reviews right after you add ten exceptions. What should you expect tomorrow?', o: ['The same score, because the rules are exact', 'A lower score, because the exceptions fit today\'s sentences', 'A higher score, because more rules are better'], a: 1, why: 'You tuned the rules on sentences you had already seen. The same trap has a name in machine learning, overfitting, and lesson 4 is about how to catch it.', go: ['w1-break', 'See it happen'] },
      { q: 'Which job suits plain rules best?', o: ['Checking that a PIN matches', 'Spotting tumours in X-rays', 'Deciding whether a review is sarcastic'], a: 0, why: 'A PIN is right or wrong by definition, so an exact rule is the best possible answer. Nobody can write down an exact definition of a tumour in pixels.' },
      { q: 'The inputs are 20 yes-or-no facts. Why can you not simply check the whole truth table by hand?', o: ['Truth tables only work for 3 facts', 'It has over a million rows', 'Rules cannot use 20 facts'], a: 1, why: '$2^{20}=1{,}048{,}576$. At one row per second that is twelve days without sleep.', go: ['maths', 'Open the last part of the maths'] }],
    init(el) {
      /* the maths parts are drawn from the start, because the lab writes into them */
      $$('.s-maths .fold', el).forEach(d => { d.open = true; }); $$('.s-maths .fold', el).forEach((d, i) => { const p = L_['rules'].maths.parts[i]; $('.fold-b', d).innerHTML = M(p[1]); d.open = false; });

      let panel = null;
      const py = c => (VARS[c.v].k === 'num' ? `${VARS[c.v].py} ${c.op} ${c.x}` : (c.x ? '' : 'not ') + VARS[c.v].py);
      function code() {
        const blocks = [['def', 'def loan_check(income, missed_payment, has_guarantor, debt):']], map = { def: { label: 'The inputs', tex: R`x_1,\; x_2,\; x_3,\; x_4`, note: 'One applicant, four facts.', go: [['w1-flow', 'Show the applicant']] } };
        rules.forEach((r, i) => {
          blocks.push([`r${i}`, `    ${i ? 'elif' : 'if'} ${r.c.map(py).join(` ${r.j} `)}:\n        return "${r.r}"`]);
          map[`r${i}`] = { label: `Rule ${i + 1}`, tex: rTex(r) + R`\;\Rightarrow\; \text{${r.r}}`, note: fires(r, app) ? 'True for your applicant.' : 'False for your applicant.', go: [['flow-r' + i, 'Show it in the flowchart'], ['eq-1-3', 'Show it in Eq. (1.3)']] };
        });
        blocks.push(['else', rules.length ? `    else:\n        return "${other}"` : `    return "${other}"`]);
        map.else = { label: 'Otherwise', tex: R`\text{${other}} \quad \text{otherwise}`, go: [['flow-else', 'Show it in the flowchart'], ['eq-1-3', 'Show it in Eq. (1.3)']] };
        const res = decide(app).r;
        blocks.push(['', ''], ['call', `print(loan_check(income=${app.income}, missed_payment=${app.missed ? 'True' : 'False'},\n                 has_guarantor=${app.guar ? 'True' : 'False'}, debt=${app.debt}))   # ${res}`]);
        map.call = { label: 'Inference', tex: `y = \\text{${res}}`, note: 'Your applicant from the lab.', go: [['w1-flow', 'Show the path']] };
        const h = $('#w1-code'), fresh = h.cloneNode(false); h.replaceWith(fresh); /* drops old listeners */
        panel = codePanel(fresh, { blocks, map });
        $$('.code-hit').forEach(x => x.classList.remove('code-hit'));
      }
      function out() {
        const d = decide(app), a = app, p1 = +(a.income > 50), nx2 = 1 - a.missed, orv = nx2 + a.guar - nx2 * a.guar;
        ['inc', 'debt'].forEach(k => setOut('w1-' + k, a[k === 'inc' ? 'income' : 'debt']));
        $('#w1-flow').innerHTML = flow();
        $('#w1-calc').innerHTML = MathTex({ block: true, tex: aligned([
          R`y &= (x_1 > 50) \land (\neg x_2 \lor x_3)`,
          R`&= (${a.income} > 50) \land (\neg ${a.missed} \lor ${a.guar})`,
          R`&= ${p1} \land \bigl((1 - ${a.missed}) \lor ${a.guar}\bigr) \why{comparison becomes 0 or 1}`,
          R`&= ${p1} \land (${nx2} + ${a.guar} - ${nx2}\cdot ${a.guar}) \why{OR as arithmetic}`,
          R`&= ${p1} \cdot ${orv} = \boxed{${p1 * orv}} \why{${p1 * orv ? 'approve' : 'refuse'}}`]) });
        const rows = []; for (let k = 7; k >= 0; k--) { const [p, q, r] = [k >> 2 & 1, k >> 1 & 1, k & 1]; rows.push([p, q, r, 1 - q, Math.max(1 - q, r), p * Math.max(1 - q, r)]); }
        $('#w1-tt').innerHTML = `<table class="t tt"><thead><tr>${['x_1 > 50', 'x_2', 'x_3', R`\neg x_2`, R`\neg x_2 \lor x_3`, 'y'].map(h => `<th>${tex(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr class="${r[0] === p1 && r[1] === a.missed && r[2] === a.guar ? 'on' : ''}">${r.map(x => `<td>${tf(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
        const cases = rules.map(r => R`\text{${r.r}} & \text{if } ${rTex(r)}`).concat(R`\text{${other}} & \text{otherwise}`);
        $('#w1-cases').innerHTML = eq('1.3', R`y(\b{x}) = \begin{cases} ${cases.join(R` \\[4pt] `)} \end{cases}`, [[R`\b{x}`, 'the facts about one applicant'], [R`\text{cases}`, 'checked from the top, and the first true line decides']]);
        $('#w1-clauses').innerHTML = `<table class="t"><thead><tr><th>Rule</th><th>Clauses for this applicant</th><th>Whole condition</th><th>Checked?</th></tr></thead><tbody>${rules.map((r, i) => `<tr class="${i === d.i ? 'on' : ''}"><td>${i + 1}</td><td>${r.c.map(c => `${tex(cTex(c))} is ${tf(holds(c, a))}`).join(r.j === 'and' ? ' AND ' : ' OR ')}</td><td>${tf(fires(r, a))}</td><td>${d.i < 0 || i <= d.i ? (i === d.i ? `Fires: ${RES[r.r][0]}` : 'Checked, moves on') : 'Never reached'}</td></tr>`).join('')}</tbody></table>`;
        code();
      }
      const draw = () => { $('#w1-rules').innerHTML = builder(); out(); };
      const L = $('#w1-lab');
      L.addEventListener('change', e => {
        const t = e.target, i = +t.dataset.i, k = +t.dataset.k; if (!t.closest('.rule')) return;
        const c = rules[i] && rules[i].c[k];
        if (t.matches('.v')) { c.v = t.value; if (VARS[c.v].k === 'num') { c.op = '>'; c.x = 50; } else { c.op = 'is'; c.x = 1; } }
        else if (t.matches('.op')) c.op = t.value; else if (t.matches('.x')) c.x = clamp(+t.value || 0, 0, 500); else if (t.matches('.b')) c.x = +t.value;
        else if (t.matches('.j')) rules[i].j = t.value; else if (t.matches('.r')) rules[i].r = t.value; else if (t.matches('.else')) other = t.value;
        draw();
      });
      L.addEventListener('input', e => {
        const id = e.target.id; if (!/^w1-(inc|debt|missed|guar)$/.test(id)) return;
        app = { income: +$('#w1-inc').value, debt: +$('#w1-debt').value, missed: +$('#w1-missed').checked, guar: +$('#w1-guar').checked }; out();
      });
      const setApp = () => { $('#w1-inc').value = app.income; $('#w1-debt').value = app.debt; $('#w1-missed').checked = !!app.missed; $('#w1-guar').checked = !!app.guar; };
      onAct(L, {
        add: () => { if (rules.length < 6) { rules.push({ c: [{ v: 'debt', op: '>', x: 60 }], j: 'and', r: 'review' }); draw(); } },
        del: b => { rules.splice(+b.dataset.i, 1); draw(); }, up: b => { const i = +b.dataset.i; [rules[i - 1], rules[i]] = [rules[i], rules[i - 1]]; draw(); },
        addc: b => { rules[+b.dataset.i].c.push({ v: 'guar', op: 'is', x: 1 }); draw(); }, delc: b => { rules[+b.dataset.i].c.pop(); draw(); },
        reset: () => { rules = RULES0(); other = 'refuse'; app = APP0(); setApp(); draw(); }
      });
      function rev() {
        const row = ([t, y]) => { const j = judge(t), ok = j.r === y; return `<tr><td>${esc(t)}</td><td>${lab(y)}</td><td class="${ok ? 't1' : 't0'}">${lab(j.r)}${j.w ? ` <span class="small">("${esc(j.w)}")</span>` : ''}</td></tr>`; };
        const table = (cap, set) => `<h3>${cap}</h3><div class="scroll"><table class="t"><thead><tr><th>Review</th><th>Truth</th><th>Rules say</th></tr></thead><tbody>${set.map(row).join('')}</tbody></table></div>`;
        $('#w1-revt').innerHTML = table("Today's reviews", SEEN) + (showNew ? table("Tomorrow's reviews", NEW) : '');
        $('#w1-kr').innerHTML = kr.map((k, i) => `<li>contains "<b>${esc(k.w)}</b>": ${lab(k.r)} <button type="button" class="btn small quiet" data-act="kdel" data-i="${i}">Delete</button></li>`).join('');
        const sc = s => s.filter(([t, y]) => judge(t).r === y).length;
        $('#w1-ks2').innerHTML = `<div><b>${kr.length}</b>rules</div><div><b>${sc(SEEN)} / 8</b>today</div>${showNew ? `<div><b>${sc(NEW)} / 8</b>tomorrow, never seen</div>` : ''}`;
      }
      onAct($('#w1-rev'), { new: () => { showNew = true; rev(); }, kreset: () => { kr = KR0(); showNew = false; rev(); }, kdel: b => { kr.splice(+b.dataset.i, 1); rev(); } });
      $('#w1-kf').addEventListener('submit', e => { e.preventDefault(); const w = $('#w1-kw').value.trim().toLowerCase(); if (w) { kr.unshift({ w, r: +$('#w1-ks').value }); $('#w1-kw').value = ''; rev(); } });
      const ex = () => { const n = +$('#w1-n').value; setOut('w1-n', n); const c = 2 ** n; $('#w1-expo').innerHTML = MathTex({ block: true, tex: R`2^{${n}} = \boxed{${c.toLocaleString('en-US').replace(/,/g, '{,}')}}` }) + `<p>${c <= 64 ? 'A person could check these by hand.' : `At one case per second, checking all of them takes ${(s => (s < 3600 ? (s / 60).toFixed(0) + ' minutes' : s < 86400 ? (s / 3600).toFixed(1) + ' hours' : s < 31557600 ? (s / 86400).toFixed(0) + ' days' : Math.round(s / 31557600).toLocaleString('en-US') + ' years'))(c)}.`} A tiny 28 × 28 black and white image has 784 such facts.</p>`; };
      $('#w1-n').addEventListener('input', ex);
      draw(); rev(); ex();
    }
  });
}
