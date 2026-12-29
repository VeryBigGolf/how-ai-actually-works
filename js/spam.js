/* The smallest possible AI: give every word a number, add them up, answer.
   Lesson "What is AI?" uses it twice: once with a person's numbers, once with numbers counted from examples. */
const SPAM = (() => {
  const PERSON = { free: 2, win: 2, prize: 2, money: 2, click: 1 };
  const MSG = ['Click to win a free prize', 'Free lunch with the team', 'Cheap crypto deal today', 'See you at the meeting'];
  const EX = () => [['Win a free prize', 1], ['Crypto deal, click now', 1], ['Cheap pills, free money', 1], ['Crypto prize today', 1], ['Team lunch at noon', 0], ['See you at the meeting', 0], ['Are you free for lunch', 0], ['The team says thanks', 0]];
  const split = t => t.split(/\s+/).filter(Boolean), key = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  /* log of (times in spam + 1) over (times in normal mail + 1): plus means spam, minus means normal, 0 means never seen or equal */
  function learn(ex) {
    const c = {}; ex.forEach(([t, s]) => new Set(split(t).map(key)).forEach(w => { (c[w] = c[w] || [0, 0])[s]++; }));
    return Object.fromEntries(Object.entries(c).map(([w, [n, p]]) => [w, Math.log2((p + 1) / (n + 1))]));
  }
  const score = (t, W) => split(t).map(w => [w, Object.hasOwn(W, key(w)) ? W[key(w)] : 0]);
  const f = x => (Math.abs(x) < .05 ? '0' : (x > 0 ? '+' : '−') + (Number.isInteger(x) ? Math.abs(x) : Math.abs(x).toFixed(1)));
  const draw = (t, W) => {
    const s = score(t, W), sum = s.reduce((a, b) => a + b[1], 0);
    return `<div class="sp-w">${s.map(([w, x]) => `<span class="${x > .05 ? 'p' : x < -.05 ? 'm' : ''}">${esc(w)}<b>${f(x)}</b></span>`).join('')}</div><div class="sp-a"><span>Total <b>${f(sum)}</b></span><strong class="${sum > .05 ? 'p' : ''}">${sum > .05 ? 'Spam' : 'Not spam'}</strong></div>`;
  };
  return { PERSON, MSG, EX, learn, draw, picture: () => draw(MSG[0], PERSON) };
})();
