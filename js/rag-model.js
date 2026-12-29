/* The search half of RAG, done the way scikit-learn's TfidfVectorizer(stop_words="english") does it. No page code here. */
const RAG = (() => {
  /* a short made-up school handbook */
  const PAGES = [
    ['Library', 'Open from 8 am to 4 pm. No food in the library.'],
    ['Lunch', 'Served from 12:00 to 12:45 in the main hall.'],
    ['Devices', 'Mobile devices stay switched off in class.'],
    ['Sickness', 'A parent emails the office before 8:30.'],
    ['Homework', 'Late homework loses one mark for each day.'],
    ['Bikes', 'Lock bikes in the racks behind the gym.']
  ];
  const ASK = ['When does the library open?', 'What happens to late homework?', 'Can I use my phone?'];
  /* scikit-learn's list of English words that carry no topic (BSD licence) */
  const STOP = new Set('a about above across after afterwards again against all almost alone along already also although always am among amongst amoungst amount an and another any anyhow anyone anything anyway anywhere are around as at back be became because become becomes becoming been before beforehand behind being below beside besides between beyond bill both bottom but by call can cannot cant co con could couldnt cry de describe detail do done down due during each eg eight either eleven else elsewhere empty enough etc even ever every everyone everything everywhere except few fifteen fifty fill find fire first five for former formerly forty found four from front full further get give go had has hasnt have he hence her here hereafter hereby herein hereupon hers herself him himself his how however hundred i ie if in inc indeed interest into is it its itself keep last latter latterly least less ltd made many may me meanwhile might mill mine more moreover most mostly move much must my myself name namely neither never nevertheless next nine no nobody none noone nor not nothing now nowhere of off often on once one only onto or other others otherwise our ours ourselves out over own part per perhaps please put rather re same see seem seemed seeming seems serious several she should show side since sincere six sixty so some somehow someone something sometime sometimes somewhere still such system take ten than that the their them themselves then thence there thereafter thereby therefore therein thereupon these they thick thin third this those though three through throughout thru thus to together too top toward towards twelve twenty two un under until up upon us very via was we well were what whatever when whence whenever where whereafter whereas whereby wherein whereupon wherever whether which while whither who whoever whole whom whose why will with within without would yet you your yours yourself yourselves'.split(' '));
  const words = t => (t.toLowerCase().match(/[\p{L}\p{N}_]{2,}/gu) || []).filter(w => !STOP.has(w));
  const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0), len = a => Math.sqrt(dot(a, a));
  const cosine = (a, b) => { const l = len(a) * len(b); return l ? dot(a, b) / l : 0; };
  const unit = a => { const l = len(a); return l ? a.map(v => v / l) : a; };
  const texts = PAGES.map(p => p.join(': '));
  const model = (() => {
    const all = texts.map(words), list = [...new Set(all.flat())].sort(), df = list.map(w => all.filter(p => p.includes(w)).length);
    const idf = df.map(d => Math.log((1 + PAGES.length) / (1 + d)) + 1), count = ws => list.map(w => ws.filter(x => x === w).length);
    return { words: list, df, idf, count, P: all.map(ws => unit(count(ws).map((c, i) => c * idf[i]))) };
  })();
  /* the same thing for any list of texts: returns q => one score per text */
  function searcher(list) {
    const all = list.map(words), vocab = [...new Set(all.flat())], idf = vocab.map(w => Math.log((1 + list.length) / (1 + all.filter(p => p.includes(w)).length)) + 1), vec = ws => unit(vocab.map((w, i) => ws.filter(x => x === w).length * idf[i])), rows = all.map(vec);
    return q => { const v = vec(words(q)); return rows.map(r => dot(v, r)); };
  }
  const vector = q => unit(model.count(words(q)).map((c, i) => c * model.idf[i]));
  const search = q => { const v = vector(q); return model.P.map((p, i) => ({ i, score: dot(v, p) })).sort((a, b) => b.score - a.score || a.i - b.i); };
  function prompt(q, withPages) {
    if (!withPages) return `Answer the question.\n\nQuestion: ${q}`;
    const hits = search(q).slice(0, 2).filter(h => h.score > 0);
    return `Answer from these handbook pages only. If they do not say, reply “I don't know”.\n\n${hits.length ? hits.map(h => texts[h.i]).join('\n') : '(no page found)'}\n\nQuestion: ${q}`;
  }
  /* worked by hand: how often the words "library" and "lunch" appear */
  const HAND = { q: [1, 1], a: [2, 1], b: [0, 3], Q: 'Can I eat lunch in the library?', A: 'Library rules: no lunch in the library.', B: 'Lunch today: rice. Lunch tomorrow: soup. Lunch ends at 1.' };
  return { PAGES, ASK, words, dot, len, cosine, unit, model, vector, search, searcher, prompt, HAND };
})();
